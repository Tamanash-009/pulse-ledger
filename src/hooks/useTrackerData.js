import { getQueueForUser, mergeQueuedOperations, replay } from "./syncQueue";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { subscribeToUserData, applyCloudOperation, fetchCloudSnapshot } from "../utils/supabaseData";
import {
  createEmptyTrackerStore,
  createOperationId,
  createRecurringOccurrenceId,
  getNextOccurrence,
  normalizeRecurringRule,
  normalizeTransaction,
  sanitizeTrackerStore,
  syncRecurringTransactions,
} from "../utils/transactions";

const GUEST_STORE_KEY = "pulse-ledger-guest-store-v2";
const CLOUD_CACHE_KEY = "pulse-ledger-cloud-cache-v2";
const SYNC_QUEUE_KEY = "pulse-ledger-sync-queue-v2";

export function useTrackerData({ user, cloudEnabled, online }) {
  const [guestStore, setGuestStore] = useLocalStorage(GUEST_STORE_KEY, createEmptyTrackerStore());
  const [cloudCache, setCloudCache] = useLocalStorage(CLOUD_CACHE_KEY, {});
  const [syncQueue, setSyncQueue] = useLocalStorage(SYNC_QUEUE_KEY, []);
  const [syncStatus, setSyncStatus] = useState(cloudEnabled && user ? "syncing" : "local");
  const [syncError, setSyncError] = useState("");
  const syncingRef = useRef(false);
  const queueRef = useRef(syncQueue);

  useEffect(() => {
    queueRef.current = syncQueue;
  }, [syncQueue]);

  const userId = user?.id || null;
  const mode = cloudEnabled && userId ? "cloud" : "local";

  const store = useMemo(() => {
    if (!userId) {
      return sanitizeTrackerStore(guestStore);
    }

    return sanitizeTrackerStore(cloudCache[userId] || createEmptyTrackerStore());
  }, [cloudCache, guestStore, userId]);

  const pendingCount = userId ? getQueueForUser(syncQueue, userId).length : 0;

  const updateStore = useCallback(
    (updater) => {
      if (!userId) {
        setGuestStore((currentStore) =>
          sanitizeTrackerStore(typeof updater === "function" ? updater(currentStore) : updater),
        );
        return;
      }

      setCloudCache((currentCache) => {
        const currentStore = sanitizeTrackerStore(currentCache[userId] || createEmptyTrackerStore());
        const nextStore = sanitizeTrackerStore(
          typeof updater === "function" ? updater(currentStore) : updater,
        );

        return {
          ...currentCache,
          [userId]: nextStore,
        };
      });
    },
    [setCloudCache, setGuestStore, userId],
  );

  const enqueueOperations = useCallback(
    (operations) => {
      if (!cloudEnabled || !userId || operations.length === 0) {
        return;
      }

      setSyncQueue((currentQueue) => [
        ...mergeQueuedOperations(
          currentQueue,
          operations.map((operation) => ({
            id: createOperationId(),
            userId,
            createdAt: new Date().toISOString(),
            ...operation,
          })),
        ),
      ]);

      setSyncStatus(online ? "syncing" : "offline-pending");
    },
    [cloudEnabled, online, setSyncQueue, userId],
  );

  const refreshFromCloud = useCallback(async () => {
    if (!cloudEnabled || !userId || !online) {
      return;
    }

    const snapshot = await fetchCloudSnapshot(userId);
    if (getQueueForUser(queueRef.current, userId).length) return;
    updateStore(snapshot);
    setSyncError("");
    setSyncStatus("synced");
  }, [cloudEnabled, online, updateStore, userId]);

  const flushQueue = useCallback(async () => {
    if (!cloudEnabled || !userId || !online || syncingRef.current) {
      return;
    }

    const userQueue = getQueueForUser(queueRef.current, userId);
    if (userQueue.length === 0) {
      return;
    }

    syncingRef.current = true;
    setSyncStatus("syncing");
    setSyncError("");

    try {
      await replay(userQueue, userId, applyCloudOperation, (done) => {
        const remove = (items) => items.filter(item => item.userId !== userId || item.id !== done.id);
        queueRef.current = remove(queueRef.current);
        setSyncQueue(remove);
      });
      if (!getQueueForUser(queueRef.current, userId).length) await refreshFromCloud();
    } catch {
      setSyncError("Could not sync. Keep this tab open and retry when you’re online.");
      setSyncStatus("error");
    } finally {
      syncingRef.current = false;
    }
  }, [cloudEnabled, online, refreshFromCloud, setSyncQueue, userId]);

  useEffect(() => {
    if (!cloudEnabled) {
      setSyncStatus("local");
      setSyncError("");
      return undefined;
    }

    if (!userId) {
      setSyncStatus("signed-out");
      setSyncError("");
      return undefined;
    }

    if (!online) {
      setSyncStatus(pendingCount > 0 ? "offline-pending" : "offline-cache");
      return undefined;
    }

    if (pendingCount > 0) {
      flushQueue();
    } else {
      refreshFromCloud().catch((error) => {
        setSyncError(error.message || "Could not load synced data.");
        setSyncStatus("error");
      });
    }

    const unsubscribe = subscribeToUserData(userId, () => {
      if (syncingRef.current || getQueueForUser(queueRef.current, userId).length > 0) {
        return;
      }

      refreshFromCloud().catch(() => {
        setSyncStatus("error");
      });
    });

    return unsubscribe;
  }, [cloudEnabled, flushQueue, online, pendingCount, refreshFromCloud, userId]);

  useEffect(() => {
    const { transactions, generatedTransactions } = syncRecurringTransactions(
      store.recurringRules,
      store.transactions,
    );

    if (generatedTransactions.length === 0) {
      return;
    }

    updateStore((currentStore) => ({
      ...currentStore,
      transactions,
    }));

    enqueueOperations(
      generatedTransactions.map((transaction) => ({
        table: "transactions",
        action: "upsert",
        payload: transaction,
      })),
    );
  }, [enqueueOperations, store.recurringRules, store.transactions, updateStore]);

  const saveTransaction = useCallback(
    (formData, editingTransaction = null) => {
      if (editingTransaction) {
        const operations = [];
        let nextRules = store.recurringRules;

        if (editingTransaction.recurringRuleId && editingTransaction.occurrenceKey) {
          nextRules = store.recurringRules.map((rule) =>
            rule.id === editingTransaction.recurringRuleId
              ? {
                  ...rule,
                  excludedOccurrences: Array.from(
                    new Set([...(rule.excludedOccurrences || []), editingTransaction.occurrenceKey]),
                  ),
                }
              : rule,
          );

          const updatedRule = nextRules.find((rule) => rule.id === editingTransaction.recurringRuleId);
          if (updatedRule) {
            operations.push({
              table: "recurring_rules",
              action: "upsert",
              payload: updatedRule,
            });
          }
        }

        const transaction = normalizeTransaction(
          { ...formData, id: editingTransaction.id },
          {
            id: editingTransaction.id,
            createdAt: editingTransaction.createdAt,
          },
        );

        updateStore((currentStore) => ({
          ...currentStore,
          recurringRules: nextRules,
          transactions: currentStore.transactions.map((item) =>
            item.id === editingTransaction.id ? transaction : item,
          ),
        }));

        enqueueOperations([
          ...operations,
          {
            table: "transactions",
            action: "upsert",
            payload: transaction,
          },
        ]);

        return;
      }

      if (formData.isRecurring && formData.type === "expense") {
        const recurringRule = normalizeRecurringRule(formData);
        const transaction = normalizeTransaction(formData, {
          id: createRecurringOccurrenceId(recurringRule.id, formData.date),
          recurringRuleId: recurringRule.id,
          occurrenceKey: formData.date,
        });

        updateStore((currentStore) => ({
          ...currentStore,
          recurringRules: [recurringRule, ...currentStore.recurringRules],
          transactions: [transaction, ...currentStore.transactions],
        }));

        enqueueOperations([
          {
            table: "recurring_rules",
            action: "upsert",
            payload: recurringRule,
          },
          {
            table: "transactions",
            action: "upsert",
            payload: transaction,
          },
        ]);

        return;
      }

      const transaction = normalizeTransaction(formData);
      updateStore((currentStore) => ({
        ...currentStore,
        transactions: [transaction, ...currentStore.transactions],
      }));

      enqueueOperations([
        {
          table: "transactions",
          action: "upsert",
          payload: transaction,
        },
      ]);
    },
    [enqueueOperations, store.recurringRules, updateStore],
  );

  const deleteTransaction = useCallback(
    (transaction) => {
      const operations = [];
      let nextRules = store.recurringRules;

      if (transaction.recurringRuleId && transaction.occurrenceKey) {
        nextRules = store.recurringRules.map((rule) =>
          rule.id === transaction.recurringRuleId
            ? {
                ...rule,
                excludedOccurrences: Array.from(
                  new Set([...(rule.excludedOccurrences || []), transaction.occurrenceKey]),
                ),
              }
            : rule,
        );

        const updatedRule = nextRules.find((rule) => rule.id === transaction.recurringRuleId);
        if (updatedRule) {
          operations.push({
            table: "recurring_rules",
            action: "upsert",
            payload: updatedRule,
          });
        }
      }

      updateStore((currentStore) => ({
        ...currentStore,
        recurringRules: nextRules,
        transactions: currentStore.transactions.filter((entry) => entry.id !== transaction.id),
      }));

      enqueueOperations([
        ...operations,
        {
          table: "transactions",
          action: "delete",
          recordId: transaction.id,
        },
      ]);
    },
    [enqueueOperations, store.recurringRules, updateStore],
  );

  const toggleRecurringRule = useCallback(
    (ruleId) => {
      const currentRule = store.recurringRules.find((rule) => rule.id === ruleId);
      if (!currentRule) {
        return;
      }

      const updatedRule = {
        ...currentRule,
        active: !currentRule.active,
        startDate: currentRule.active ? currentRule.startDate : getNextOccurrence(currentRule),
      };

      updateStore((currentStore) => ({
        ...currentStore,
        recurringRules: currentStore.recurringRules.map((rule) =>
          rule.id === ruleId ? updatedRule : rule,
        ),
      }));

      enqueueOperations([
        {
          table: "recurring_rules",
          action: "upsert",
          payload: updatedRule,
        },
      ]);
    },
    [enqueueOperations, store.recurringRules, updateStore],
  );

  const deleteRecurringRule = useCallback(
    (ruleId) => {
      updateStore((currentStore) => ({
        ...currentStore,
        recurringRules: currentStore.recurringRules.filter((rule) => rule.id !== ruleId),
      }));

      enqueueOperations([
        {
          table: "recurring_rules",
          action: "delete",
          recordId: ruleId,
        },
      ]);
    },
    [enqueueOperations, updateStore],
  );

  const setMonthlyBudget = useCallback(
    (nextValue) => {
      updateStore((currentStore) => ({
        ...currentStore,
        monthlyBudget: nextValue,
      }));

      enqueueOperations([
        {
          table: "user_settings",
          action: "upsert",
          payload: {
            monthlyBudget: nextValue,
          },
        },
      ]);
    },
    [enqueueOperations, updateStore],
  );

  return {
    ...store,
    syncMeta: {
      mode,
      status: syncStatus,
      error: syncError,
      pendingCount,
      retry: () => pendingCount ? flushQueue() : refreshFromCloud().catch(() => setSyncStatus("error")),
      online,
      cloudEnabled,
      lastSyncedAt: store.lastSyncedAt,
    },
    saveTransaction,
    deleteTransaction,
    toggleRecurringRule,
    deleteRecurringRule,
    setMonthlyBudget,
  };
}
