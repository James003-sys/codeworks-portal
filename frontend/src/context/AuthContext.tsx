import {apiRequest} from '../services/apiClient';
import React, { createContext, useContext, useEffect, useState } from 'react';
import type { User } from '../types';

const TOKEN_KEY = 'cw_access_token';
const API_URL = '/api';
interface BackendUser extends Omit<User, 'role' | 'email'> { role: string; email: string | null }
function normalizeUser(data: BackendUser): User {
  const role = data.role.toLowerCase();
  if (role !== 'school_admin' && role !== 'admin' && role !== 'tutor' && role !== 'student') {
    throw new Error('This account role is not supported yet.');
  }
  return { ...data, email: data.email || '', phone: data.phone || undefined, role };
}
interface AuthState {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}
const AuthContext = createContext<AuthState | undefined>(undefined);
export const workspaceFor = (role: User['role']) => role === 'school_admin' ? '/school' : role === 'admin' ? '/admin' : role === 'student' ? '/student' : '/portal/dashboard';
export const AuthProvider: React.FC<{children: React.ReactNode}> = ({children}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem(TOKEN_KEY);
    if (!token) { setLoading(false); return; }
    fetch(API_URL + '/auth/profile', { headers: { Authorization: 'Bearer ' + token } })
      .then(async response => {
        if (!response.ok) throw new Error('Session expired');
        const profile = normalizeUser(await response.json());
        if (active) setUser(profile);
      })
      .catch(() => { if (active) sessionStorage.removeItem(TOKEN_KEY); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const login = async (email: string, password: string) => {
    let response: Response;
    try {
      response = await fetch(API_URL + '/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
    } catch { throw new Error('Cannot reach the server. Please try again.'); }
    if (!response.ok) {
      if (response.status === 401) throw new Error('Invalid email, username or password.');
      throw new Error('Unable to sign in. Please try again.');
    }
    const data = await response.json();
    const account = normalizeUser(data.user);
    sessionStorage.setItem(TOKEN_KEY, data.accessToken);
    setUser(account);
    return account;
  };
  const refreshUser = async () => { setUser(normalizeUser(await apiRequest<BackendUser>('/auth/profile'))); };
  const logout = () => { sessionStorage.removeItem(TOKEN_KEY); setUser(null); };
  useEffect(() => {
    const clearSession = () => {sessionStorage.removeItem(TOKEN_KEY); setUser(null);};
    window.addEventListener('cw-session-expired', clearSession);
    return () => window.removeEventListener('cw-session-expired', clearSession);
  }, []);
  return <AuthContext.Provider value={{user, loading, login, logout, refreshUser}}>{children}</AuthContext.Provider>;
};
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('AuthProvider is required');
  return context;
}
