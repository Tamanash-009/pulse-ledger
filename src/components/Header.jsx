import {
  Cloud,
  CloudOff,
  Download,
  LogOut,
  MoonStar,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  SunMedium,
} from "lucide-react";
import { motion } from "framer-motion";
import Logo from "./Logo";
import { formatDateTime } from "../utils/formatters";

const STATUS_STYLES = {
  synced: "border-income/20 bg-income/10 text-income",
  syncing: "border-brand-500/20 bg-brand-500/10 text-brand-700 dark:text-brand-100",
  "offline-pending": "border-amber-400/20 bg-amber-500/10 text-amber-700 dark:text-amber-100",
  "offline-cache": "border-slate-300/20 bg-slate-500/10 text-slate-700 dark:text-slate-200",
  error: "border-expense/20 bg-expense/10 text-expense",
  local: "border-slate-300/20 bg-slate-500/10 text-slate-700 dark:text-slate-200",
};

const STATUS_LABELS = {
  synced: "Synced",
  syncing: "Syncing",
  "offline-pending": "Offline with changes queued",
  "offline-cache": "Offline cached data",
  error: "Sync issue",
  local: "Local mode",
};

function Header({
  theme,
  toggleTheme,
  onExport,
  transactionCount,
  user,
  onSignOut,
  canInstall,
  onInstall,
  syncMeta,
  authEnabled,
  onRefreshApp,
  hasUpdate,
}) {
  const statusTone = STATUS_STYLES[syncMeta.status] || STATUS_STYLES.local;
  const statusLabel = STATUS_LABELS[syncMeta.status] || "Ready";

  return (
    <motion.header
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="relative overflow-hidden rounded-[28px] border border-white/50 bg-white/75 p-6 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
    >
      <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-gradient-to-l from-brand-500/15 via-transparent to-transparent lg:block" />
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100">
            <Logo showWordmark={false} className="[&_svg]:h-3.5 [&_svg]:w-3.5 [&_svg]:drop-shadow-none" />
            Secure money command center
          </div>
          <Logo subtitle="Smart Expense Tracking" />
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300 sm:text-base">
            Track income, expenses, recurring bills, cloud sync, and smart insights
            in one fast dashboard built for everyday use.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <div className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium ${statusTone}`}>
              {syncMeta.status === "synced" ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : syncMeta.status === "error" ? (
                <CloudOff className="h-3.5 w-3.5" />
              ) : (
                <Cloud className="h-3.5 w-3.5" />
              )}
              {statusLabel}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300">
              <Smartphone className="h-3.5 w-3.5" />
              {syncMeta.online ? "Online" : "Offline"}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200/80 bg-white/80 px-3 py-1.5 text-xs font-medium text-slate-600 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300">
              {authEnabled && user ? "JWT auth active" : "Local-first mode"}
            </div>
          </div>
        </div>

        <div className="flex w-full flex-col items-start gap-3 lg:w-auto lg:items-end">
          <div className="grid w-full gap-3 sm:grid-cols-2 lg:w-auto">
            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                Active records
              </div>
              <div className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                {transactionCount}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 px-4 py-3 text-sm text-slate-600 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-300">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400 dark:text-slate-500">
                {user ? "Signed in as" : "Storage mode"}
              </div>
              <div className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                {user?.email || "Browser-only"}
              </div>
              <div className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                {syncMeta.lastSyncedAt
                  ? `Last sync ${formatDateTime(syncMeta.lastSyncedAt)}`
                  : authEnabled
                    ? "Realtime sync enabled"
                    : "Works without setup"}
              </div>
            </div>
          </div>

          <div className="flex w-full flex-wrap gap-3 lg:w-auto lg:justify-end">
            {hasUpdate ? (
              <button
                type="button"
                onClick={onRefreshApp}
                className="inline-flex items-center gap-2 rounded-2xl border border-brand-500/20 bg-brand-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
              >
                <RefreshCw className="h-4 w-4" />
                Update app
              </button>
            ) : null}

            <button
              type="button"
              onClick={onExport}
              className="inline-flex items-center gap-2 rounded-2xl border border-brand-500/20 bg-brand-500 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-600"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>

            {canInstall ? (
              <button
                type="button"
                onClick={onInstall}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:text-brand-100"
              >
                <Smartphone className="h-4 w-4" />
                Install app
              </button>
            ) : null}

            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-100 dark:hover:text-brand-100"
            >
              {theme === "dark" ? <SunMedium className="h-4 w-4" /> : <MoonStar className="h-4 w-4" />}
              {theme === "dark" ? "Light mode" : "Dark mode"}
            </button>

            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-expense/30 hover:text-expense dark:border-white/10 dark:bg-slate-800/70 dark:text-slate-100"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </motion.header>
  );
}

export default Header;
