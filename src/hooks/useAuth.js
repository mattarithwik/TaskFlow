import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export function useAuth() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          setLoading(false);
          return;
        }

        const { data, error: signInError } = await supabase.auth.signInAnonymously();
        if (signInError) {
          setError(
            signInError.message.includes('Anonymous sign-ins are disabled')
              ? 'Anonymous sign-ins are disabled. Enable them in Supabase Dashboard → Authentication → Settings.'
              : signInError.message
          );
          setLoading(false);
          return;
        }
        setUser(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    initAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    );

    return () => subscription.unsubscribe();
  }, []);

  return { user, loading, error };
}
