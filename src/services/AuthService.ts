import { supabase } from '../supabase/client';
import { UserRole } from '../types';

export class AuthService {
  async signIn(email: string, password: string) {
    console.log('AuthService.signIn called for:', email);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      console.error('SignIn error:', error);
      throw error;
    }
    console.log('SignIn success, session:', data.session ? 'exists' : 'null');
    return data.session;
  }

  async signUp(email: string, password: string, role: string = 'student') {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: {
          role: role
        }
      }
    });
    if (error) {
      console.error('SignUp error:', error);
      throw error;
    }
    console.log('SignUp success:', data);
    return data.user;
  }

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  }

  async getRole(): Promise<UserRole | null> {
    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) {
        console.error('getUser error:', userError);
        return null;
      }

      // Query users table for role
      const { data, error } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

      if (error) {
        console.error('getRole error:', error);
        return null;
      }

      return (data?.role as UserRole) ?? null;
    } catch (error) {
      console.error('getRole exception:', error);
      return null;
    }
  }
}
