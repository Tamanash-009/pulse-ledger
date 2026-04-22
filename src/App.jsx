import AuthPage from "./components/AuthPage";
import { useAuth } from "./hooks/useAuth";
import Dashboard from "./pages/Dashboard";

function App() {
  const { user, loading, isAuthEnabled, signIn, signOut, signUp } = useAuth();

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-mesh-light px-4 py-8 dark:bg-mesh-dark">
        <div className="rounded-[28px] border border-white/40 bg-white/80 px-8 py-10 text-center shadow-soft backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/70">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-brand-500/20 border-t-brand-500" />
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Checking your secure session...
          </p>
        </div>
      </main>
    );
  }

  if (isAuthEnabled && !user) {
    return <AuthPage onSignIn={signIn} onSignUp={signUp} />;
  }

  return <Dashboard user={user} authEnabled={isAuthEnabled} onSignOut={signOut} />;
}

export default App;
