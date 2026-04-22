import { useState } from "react";
import { motion } from "framer-motion";
import { Cloud, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";
import Logo from "./Logo";

function AuthPage({ onSignIn, onSignUp }) {
  const [mode, setMode] = useState("login");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = (field, value) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setIsSubmitting(true);

    if (!formData.email.trim() || !formData.password.trim()) {
      setError("Email and password are required.");
      setIsSubmitting(false);
      return;
    }

    const result =
      mode === "login"
        ? await onSignIn({
            email: formData.email.trim(),
            password: formData.password,
          })
        : await onSignUp({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password,
          });

    setIsSubmitting(false);

    if (result.error) {
      setError(result.error.message || "Authentication failed.");
      return;
    }

    if (mode === "signup" && !result.data?.session) {
      setNotice("Account created. Check your email to confirm the signup before logging in.");
      setMode("login");
      return;
    }

    setNotice(mode === "login" ? "Welcome back." : "Account created successfully.");
  };

  return (
    <main className="min-h-screen bg-mesh-light px-4 py-6 dark:bg-mesh-dark sm:px-6 lg:px-8">
      <div className="mx-auto grid min-h-[calc(100vh-3rem)] max-w-6xl gap-5 xl:grid-cols-[1.1fr_0.9fr]">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="flex flex-col justify-between rounded-[30px] border border-white/40 bg-white/80 p-6 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70"
        >
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-500/20 bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-brand-700 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100">
              <ShieldCheck className="h-3.5 w-3.5" />
              Secure access
            </div>
            <div className="mt-5">
              <Logo subtitle="Cloud Sync + PWA" />
            </div>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 dark:text-slate-300">
              Sign in with email and password to unlock JWT-backed authentication,
              multi-device sync, offline-safe caching, and realtime updates.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <article className="rounded-[24px] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60">
              <Cloud className="h-5 w-5 text-brand-500" />
              <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                Cloud-backed
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Your transactions sync across devices through Supabase.
              </p>
            </article>

            <article className="rounded-[24px] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60">
              <LockKeyhole className="h-5 w-5 text-brand-500" />
              <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                JWT sessions
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Secure browser sessions stay refreshed automatically.
              </p>
            </article>

            <article className="rounded-[24px] border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/10 dark:bg-slate-800/60">
              <ShieldCheck className="h-5 w-5 text-brand-500" />
              <h2 className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">
                Offline-ready
              </h2>
              <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                Local cache keeps the app usable even when your connection drops.
              </p>
            </article>
          </div>
        </motion.section>

        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="rounded-[30px] border border-white/40 bg-white/85 p-6 shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75"
        >
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1 dark:bg-slate-800/70">
            {["login", "signup"].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => {
                  setMode(tab);
                  setError("");
                  setNotice("");
                }}
                className={`rounded-2xl px-4 py-3 text-sm font-medium transition ${
                  mode === tab
                    ? "bg-white text-slate-900 shadow-sm dark:bg-slate-950 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                {tab === "login" ? "Login" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" ? (
              <label className="field-shell">
                <span className="field-label">Name</span>
                <div className="relative">
                  <UserRound className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    value={formData.name}
                    onChange={(event) => updateField("name", event.target.value)}
                    className="field-input pl-10"
                    placeholder="Your name"
                  />
                </div>
              </label>
            ) : null}

            <label className="field-shell">
              <span className="field-label">Email</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  className="field-input pl-10"
                  placeholder="you@example.com"
                />
              </div>
            </label>

            <label className="field-shell">
              <span className="field-label">Password</span>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(event) => updateField("password", event.target.value)}
                  className="field-input pl-10"
                  placeholder="At least 6 characters"
                />
              </div>
            </label>

            {error ? (
              <div className="rounded-2xl border border-expense/20 bg-expense/10 px-4 py-3 text-sm text-expense">
                {error}
              </div>
            ) : null}

            {notice ? (
              <div className="rounded-2xl border border-brand-500/20 bg-brand-500/10 px-4 py-3 text-sm text-brand-900 dark:text-brand-100">
                {notice}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100"
            >
              {isSubmitting
                ? "Working..."
                : mode === "login"
                  ? "Login and sync"
                  : "Create account"}
            </button>
          </form>
        </motion.section>
      </div>
    </main>
  );
}

export default AuthPage;
