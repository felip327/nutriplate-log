
/* eslint-disable react/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ativo = true;

    const { data: { subscription } } =
      supabase.auth.onAuthStateChange((_evento, session) => {
        if (ativo) {
          setUser(session?.user ?? null);
          setLoading(false);
        }
      });

    async function carregarSessao() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (error) throw error;

        if (ativo) {
          setUser(data.session?.user ?? null);
        }
      } catch (error) {
        console.error('Erro ao carregar sessão:', error);

        if (ativo) {
          setUser(null);
        }
      } finally {
        if (ativo) {
          setLoading(false);
        }
      }
    }

    carregarSessao();

    return () => {
      ativo = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  const signUp = async (email, password) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    });

    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signIn,
      signUp,
      signOut
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
