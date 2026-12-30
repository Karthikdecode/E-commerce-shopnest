import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authApi } from '../api/auth';
import { clearTokens, hasTokens, saveTokens, setSessionExpiredHandler, type Tokens } from '../api/client';
import type { User } from '../types';

interface Auth {
  user: User | null;
  loading: boolean;
  signIn: (tokens: Tokens) => Promise<void>;
  signOut: () => void;
  /** Load the user again after the profile changes. */
  reload: () => Promise<void>;
  /** Does the signed-in user have this permission? Example: can('products:create') */
  can: (permission: string) => boolean;
}

const AuthContext = createContext<Auth>(null!);
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(hasTokens());

  // Keeps the user signed in after a page refresh.
  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    if (!hasTokens()) return;
    authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setLoading(false));
  }, []);

  async function signIn(tokens: Tokens) {
    saveTokens(tokens);
    setUser(await authApi.me());
  }

  function signOut() {
    clearTokens();
    setUser(null);
  }

  const reload = async () => setUser(await authApi.me());

  const can = (permission: string) => !!user?.permissions.includes(permission);

  return <AuthContext.Provider value={{ user, loading, signIn, signOut, reload, can }}>{children}</AuthContext.Provider>;
}
