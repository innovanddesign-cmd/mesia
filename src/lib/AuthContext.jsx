import { createContext, useContext, useEffect, useState } from 'react';
import { supabase, getRestaurantId } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [restaurant, setRestaurant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) loadRestaurant(session.user.id);
      else setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) loadRestaurant(session.user.id);
      else { setRestaurant(null); setLoading(false); }
    });

    return () => listener?.subscription.unsubscribe();
  }, []);

  const loadRestaurant = async (userId) => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('user_id', userId)
      .single();
    if (data) setRestaurant(data);
    setLoading(false);
  };

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  };

  const register = async (email, password, nombre) => {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre } },
    });
    if (authError) throw authError;

    if (authData.user) {
      const { error: rError } = await supabase.from('restaurants').insert({
        user_id: authData.user.id,
        nombre,
        email,
        plan: 'pilot',
      });
      if (rError) throw rError;
    }
    return authData;
  };

  const completeOnboarding = async (data) => {
    const { error } = await supabase
      .from('restaurants')
      .update({ ...data, onboarding_complete: true })
      .eq('id', restaurant.id);
    if (error) throw error;
    setRestaurant(prev => ({ ...prev, ...data, onboarding_complete: true }));
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSession(null);
    setRestaurant(null);
  };

  return (
    <AuthContext.Provider value={{
      user, session, restaurant, loading,
      login, register, logout, completeOnboarding,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
