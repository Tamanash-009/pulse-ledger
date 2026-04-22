import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "../lib/supabase";

export function useAuth() {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return undefined;
    }

    let isMounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!isMounted || error) {
        setLoading(false);
        return;
      }

      setSession(data.session);
      setUser(data.session?.user || null);
      if (data.session?.access_token) {
        supabase.realtime.setAuth(data.session.access_token);
      }
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setUser(nextSession?.user || null);
      if (nextSession?.access_token) {
        supabase.realtime.setAuth(nextSession.access_token);
      }
      setLoading(false);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async ({ email, password }) => {
    if (!supabase) {
      return { error: new Error("Supabase is not configured.") };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    return { data, error };
  };

  const signUp = async ({ name, email, password }) => {
    if (!supabase) {
      return { error: new Error("Supabase is not configured.") };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: name,
        },
        emailRedirectTo: window.location.origin,
      },
    });

    return { data, error };
  };

  const signOut = async () => {
    if (!supabase) {
      return { error: null };
    }

    return supabase.auth.signOut();
  };

  return {
    user,
    session,
    loading,
    isAuthEnabled: isSupabaseConfigured,
    signIn,
    signUp,
    signOut,
  };
}
