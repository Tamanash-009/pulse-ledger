import { supabase } from "../lib/supabase";
import { sanitizeTrackerStore } from "./transactions";

function fromRemoteTransaction(row) {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category,
    date: row.date,
    note: row.note || "",
    type: row.type,
    createdAt: row.created_at,
    recurringRuleId: row.recurring_rule_id,
    occurrenceKey: row.occurrence_key,
    isGenerated: row.is_generated,
  };
}

function toRemoteTransaction(transaction, userId) {
  return {
    id: transaction.id,
    user_id: userId,
    title: transaction.title,
    amount: Number(transaction.amount),
    category: transaction.category,
    date: transaction.date,
    note: transaction.note || "",
    type: transaction.type,
    created_at: transaction.createdAt,
    recurring_rule_id: transaction.recurringRuleId,
    occurrence_key: transaction.occurrenceKey,
    is_generated: Boolean(transaction.isGenerated),
  };
}

function fromRemoteRecurringRule(row) {
  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category,
    note: row.note || "",
    startDate: row.start_date,
    frequency: row.frequency,
    active: row.active,
    excludedOccurrences: row.excluded_occurrences || [],
    createdAt: row.created_at,
  };
}

function toRemoteRecurringRule(rule, userId) {
  return {
    id: rule.id,
    user_id: userId,
    title: rule.title,
    amount: Number(rule.amount),
    category: rule.category,
    note: rule.note || "",
    start_date: rule.startDate,
    frequency: rule.frequency,
    active: Boolean(rule.active),
    excluded_occurrences: rule.excludedOccurrences || [],
    created_at: rule.createdAt,
  };
}

export async function fetchCloudSnapshot(userId) {
  const [transactionsResult, recurringRulesResult, settingsResult] = await Promise.all([
    supabase
      .from("transactions")
      .select("*")
      .eq("user_id", userId)
      .order("date", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("recurring_rules")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false }),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
  ]);

  if (transactionsResult.error) {
    throw transactionsResult.error;
  }

  if (recurringRulesResult.error) {
    throw recurringRulesResult.error;
  }

  if (settingsResult.error) {
    throw settingsResult.error;
  }

  return sanitizeTrackerStore({
    transactions: (transactionsResult.data || []).map(fromRemoteTransaction),
    recurringRules: (recurringRulesResult.data || []).map(fromRemoteRecurringRule),
    monthlyBudget:
      settingsResult.data?.monthly_budget === null || settingsResult.data?.monthly_budget === undefined
        ? ""
        : String(settingsResult.data.monthly_budget),
    lastSyncedAt: new Date().toISOString(),
  });
}

export async function applyCloudOperation(operation) {
  if (!supabase) {
    return;
  }

  if (operation.table === "transactions") {
    if (operation.action === "delete") {
      const { error } = await supabase
        .from("transactions")
        .delete()
        .eq("user_id", operation.userId)
        .eq("id", operation.recordId);
      if (error) {
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from("transactions")
      .upsert(toRemoteTransaction(operation.payload, operation.userId));
    if (error) {
      throw error;
    }
    return;
  }

  if (operation.table === "recurring_rules") {
    if (operation.action === "delete") {
      const { error } = await supabase
        .from("recurring_rules")
        .delete()
        .eq("user_id", operation.userId)
        .eq("id", operation.recordId);
      if (error) {
        throw error;
      }
      return;
    }

    const { error } = await supabase
      .from("recurring_rules")
      .upsert(toRemoteRecurringRule(operation.payload, operation.userId));
    if (error) {
      throw error;
    }
    return;
  }

  if (operation.table === "user_settings") {
    const { error } = await supabase.from("user_settings").upsert({
      user_id: operation.userId,
      monthly_budget: Number(operation.payload.monthlyBudget || 0),
    });

    if (error) {
      throw error;
    }
  }
}

export function subscribeToUserData(userId, onChange) {
  if (!supabase) {
    return () => {};
  }

  const channel = supabase
    .channel(`pulse-ledger-${userId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "transactions",
        filter: `user_id=eq.${userId}`,
      },
      onChange,
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "recurring_rules",
        filter: `user_id=eq.${userId}`,
      },
      onChange,
    )
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "user_settings",
        filter: `user_id=eq.${userId}`,
      },
      onChange,
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
