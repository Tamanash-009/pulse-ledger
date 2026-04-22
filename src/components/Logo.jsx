function Logo({ className = "", showWordmark = true, subtitle = "" }) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <svg
        viewBox="0 0 64 64"
        aria-hidden="true"
        className="h-11 w-11 shrink-0 drop-shadow-[0_10px_24px_rgba(15,157,108,0.28)]"
      >
        <defs>
          <linearGradient id="pulse-ledger-logo-bg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0f9d6c" />
            <stop offset="100%" stopColor="#0b8058" />
          </linearGradient>
          <linearGradient id="pulse-ledger-logo-accent" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f7ad36" />
            <stop offset="100%" stopColor="#f58a24" />
          </linearGradient>
        </defs>
        <rect x="3" y="3" width="58" height="58" rx="18" fill="#08111f" />
        <path
          d="M17 18h22c6.6 0 12 5.4 12 12v4H35.5c-4.1 0-7.5 3.4-7.5 7.5S31.4 49 35.5 49H51"
          fill="none"
          stroke="url(#pulse-ledger-logo-bg)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="8"
        />
        <path
          d="M21 22h18.5c4.7 0 8.5 3.8 8.5 8.5V33"
          fill="none"
          stroke="#d8fbef"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <circle cx="40.5" cy="41.5" r="4.25" fill="url(#pulse-ledger-logo-accent)" />
      </svg>

      {showWordmark ? (
        <div className="min-w-0">
          <div className="text-lg font-semibold tracking-tight text-slate-900 dark:text-white sm:text-xl">
            Pulse Ledger
          </div>
          {subtitle ? (
            <div className="text-[0.68rem] uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
              {subtitle}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

export default Logo;
