import { AnimatePresence, motion } from "framer-motion";
import { CloudCog, DownloadCloud } from "lucide-react";

function PwaStatus({
  offlineReady,
  needRefresh,
  onDismissOfflineReady,
  onRefresh,
  onDismissUpdate,
}) {
  return (
    <AnimatePresence>
      {offlineReady ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 right-4 z-50 max-w-sm rounded-[24px] border border-brand-500/20 bg-white/90 p-4 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90"
        >
          <div className="flex items-start gap-3">
            <DownloadCloud className="mt-0.5 h-5 w-5 text-brand-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Offline mode ready
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                The app shell is cached, so you can keep tracking while offline.
              </p>
              <button
                type="button"
                onClick={onDismissOfflineReady}
                className="mt-3 rounded-xl border border-slate-200/70 px-3 py-2 text-sm text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
              >
                Dismiss
              </button>
            </div>
          </div>
        </motion.div>
      ) : null}

      {needRefresh ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="fixed bottom-4 left-4 z-50 max-w-sm rounded-[24px] border border-brand-500/20 bg-white/90 p-4 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/90"
        >
          <div className="flex items-start gap-3">
            <CloudCog className="mt-0.5 h-5 w-5 text-brand-500" />
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                Update available
              </div>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Refresh once to use the latest version of Pulse Ledger.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={onRefresh}
                  className="rounded-xl bg-brand-500 px-3 py-2 text-sm font-medium text-white transition hover:bg-brand-600"
                >
                  Refresh
                </button>
                <button
                  type="button"
                  onClick={onDismissUpdate}
                  className="rounded-xl border border-slate-200/70 px-3 py-2 text-sm text-slate-600 transition hover:border-brand-500/30 hover:text-brand-700 dark:border-white/10 dark:text-slate-300"
                >
                  Later
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

export default PwaStatus;
