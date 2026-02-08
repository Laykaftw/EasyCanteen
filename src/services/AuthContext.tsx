import { ReactNode, createContext, useContext, useEffect, useState } from 'react';
import { AuthService } from '../services/AuthService';
import { UserRole } from '../types';

type AuthContextType = {
  session: any | null;
  role: UserRole | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  error: string | null;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const authService = new AuthService();

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const sess = await authService.getSession();
        setSession(sess);
        if (sess) {
          const userRole = await authService.getRole();
          setRole(userRole);
        }
      } catch (e) {
        console.error('Auth bootstrap error:', e);
        setError(e instanceof Error ? e.message : 'Auth error');
      } finally {
        setLoading(false);
      }
    };
    bootstrap();
  }, []);

  const signIn = async (email: string, password: string) => {
    console.log('AuthContext.signIn called');
    setError(null);
    try {
      const sess = await authService.signIn(email, password);
      console.log('Session received:', sess ? 'exists' : 'null');
      setSession(sess);
      const userRole = await authService.getRole();
      console.log('User role:', userRole);
      setRole(userRole);
      console.log('SignIn flow completed, session and role set');
    } catch (e) {
      console.error('AuthContext.signIn error:', e);
      const msg = e instanceof Error ? e.message : 'Sign in failed';
      setError(msg);
      throw e;
    }
  };

  const signUp = async (email: string, password: string) => {
    setError(null);
    try {
      // Note: Supabase sign up creates user but doesn't auto-sign in if email confirmation is enabled.
      const user = await authService.signUp(email, password);
      console.log('User created:', user);
      
      // Auto sign in after signup
      const sess = await authService.signIn(email, password);
      console.log('Auto sign in session:', sess);
      setSession(sess);
      const userRole = await authService.getRole();
      setRole(userRole);
    } catch (e) {
      console.error('SignUp flow error:', e);
      const msg = e instanceof Error ? e.message : 'Sign up failed';
      setError(msg);
      throw e;
    }
  };

  const signOut = async () => {
    setError(null);
    try {
      await authService.signOut();
      setSession(null);
      setRole(null);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Sign out failed';
      setError(msg);
      throw e;
    }
  };

  return (
    <AuthContext.Provider value={{ session, role, loading, signIn, signUp, signOut, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
};
