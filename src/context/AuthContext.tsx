import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../services/supabaseClient';
import { toast } from 'sonner';

export type UserRole = 'user' | 'admin' | 'super_admin';

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  role: UserRole | null;
  signUp: (email: string, password: string, username: string, fullName: string, phone: string) => Promise<any>;
  signIn: (email: string, password: string) => Promise<any>;
  signOut: () => Promise<void>;
  updatePassword: (newPassword: string) => Promise<any>;
  refreshRole: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  const resolveRole = async (userId: string): Promise<UserRole> => {
    console.log(`[Auth] Resolving role for: ${userId}`);
    
    // Create a timeout promise to prevent hanging
    const timeoutPromise = new Promise<UserRole>((resolve) => {
      setTimeout(() => {
        console.warn('[Auth] Role resolution timed out, defaulting to user');
        resolve('user');
      }, 5000); // 5 second timeout
    });

    const resolutionPromise = (async (): Promise<UserRole> => {
      try {
        // Try RPCs first as they are more efficient and can bypass some RLS complexities
        console.log('[Auth] Checking roles via RPCs...');
        
        // Check for super_admin first
        const { data: isSuperAdmin, error: superAdminError } = await supabase
          .rpc('has_role', { _user_id: userId, _role: 'super_admin' });
        
        if (!superAdminError && isSuperAdmin) {
          console.log('[Auth] Confirmed super_admin via RPC');
          return 'super_admin';
        }

        // Check for admin
        const { data: isAdmin, error: adminError } = await supabase
          .rpc('is_admin_user', { user_id: userId });
        
        if (!adminError && isAdmin) {
          console.log('[Auth] Confirmed admin via RPC');
          return 'admin';
        }

        // Fallback to table queries if RPCs fail or return false
        console.log('[Auth] Falling back to table queries...');
        
        // First check user_roles table
        const { data: userRoles, error: rolesError } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', userId);

        if (!rolesError && userRoles && userRoles.length > 0) {
          const roles = userRoles.map(ur => ur.role);
          console.log('[Auth] Found roles in user_roles:', roles);
          if (roles.includes('super_admin')) return 'super_admin';
          if (roles.includes('admin')) return 'admin';
        }

        // Final fallback to profiles table
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', userId)
          .single();

        if (profile && !profileError) {
          console.log('[Auth] Found role in profile:', profile.role);
          if (profile.role === 'super_admin' || profile.role === 'super-admin') return 'super_admin';
          if (profile.role === 'admin') return 'admin';
        }

        console.log('[Auth] No privileged role found, defaulting to user');
        return 'user';
      } catch (err) {
        console.error('[Auth] Exception in resolveRole:', err);
        return 'user';
      }
    })();

    return Promise.race([resolutionPromise, timeoutPromise]);
  };

  const refreshRole = async () => {
    if (user) {
      const newRole = await resolveRole(user.id);
      setRole(newRole);
    }
  };

  useEffect(() => {
    let mounted = true;
    let isProcessing = false;

    const syncAuthState = async (currentSession: Session | null) => {
      if (!mounted || isProcessing) return;
      isProcessing = true;
      
      try {
        if (currentSession) {
          console.log('[Auth] Syncing session for user:', currentSession.user.id);
          setSession(currentSession);
          setUser(currentSession.user);
          
          // Use a variable to track if this is still the current user after resolution
          const userId = currentSession.user.id;
          const userRole = await resolveRole(userId);
          
          if (mounted && userId === currentSession.user.id) {
            console.log('[Auth] Setting role:', userRole);
            setRole(userRole);
            // Setup real-time listener for this user's profile
            setupProfileSubscription(userId);
          }
        } else {
          console.log('[Auth] No session, clearing auth state');
          setSession(null);
          setUser(null);
          setRole(null);
          if (profileSubscription) {
            profileSubscription.unsubscribe();
            profileSubscription = null;
          }
        }
      } catch (err) {
        console.error('[Auth] Error in syncAuthState:', err);
      } finally {
        if (mounted) setLoading(false);
        isProcessing = false;
      }
    };

    // --- NEW: Real-time Profile Listener ---
    let profileSubscription: any = null;

    const setupProfileSubscription = (userId: string) => {
      if (profileSubscription) return; // Already listening

      console.log(`[Auth] Setting up real-time sync for user: ${userId}`);
      profileSubscription = supabase
        .channel(`public:profiles:id=eq.${userId}`)
        .on(
          'postgres_changes',
          {
            event: 'UPDATE',
            schema: 'public',
            table: 'profiles',
            filter: `id=eq.${userId}`,
          },
          (payload) => {
            console.log('[Auth] Profile updated real-time, refreshing role:', payload.new.role);
            
            // --- IMPROVED: Instant State Update ---
            const rawRole = payload.new.role;
            let newRole: UserRole = 'user';
            
            if (rawRole === 'super_admin' || rawRole === 'super-admin') {
              newRole = 'super_admin';
            } else if (rawRole === 'admin') {
              newRole = 'admin';
            }
            
            console.log('[Auth] Pushing new role to state:', newRole);
            setRole(newRole);
            
            // Still call refreshRole as a backup to ensure everything is in sync
            refreshRole();
          }
        )
        .subscribe((status) => {
          console.log(`[Auth] Profile sync status for ${userId}:`, status);
        });
    };

    // Initial check
    supabase.auth.getSession().then(({ data: { session } }) => {
      syncAuthState(session);
    });

    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange(async (event, currentSession) => {
      console.log('[Auth] State change:', event);
      // If user signs out, we need to handle that carefully
      if (event === 'SIGNED_OUT') {
        if (profileSubscription) {
          profileSubscription.unsubscribe();
          profileSubscription = null;
        }
      }
      syncAuthState(currentSession);
    });

    return () => {
      mounted = false;
      authSubscription.unsubscribe();
      if (profileSubscription) profileSubscription.unsubscribe();
    };
  }, []);

  const signUp = async (email: string, password: string, username: string, fullName: string, phone: string) => {
    return await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, full_name: fullName, phone }
      }
    });
  };

  const signIn = async (email: string, password: string) => {
    return await supabase.auth.signInWithPassword({ email, password });
  };

  const signOut = async () => {
    try {
      console.log('[Auth] Manual signOut triggered');
      
      // Perform signOut
      const { error } = await supabase.auth.signOut();
      if (error) {
        console.error('[Auth] supabase.auth.signOut error:', error);
      }
      
      // Force clear all local state regardless of server response
      console.log('[Auth] Clearing local state...');
      setSession(null);
      setUser(null);
      setRole(null);
      
      // Clear persistent storage
      localStorage.clear();
      sessionStorage.clear();
      
      toast.success('Signed out successfully');
      
      // Optional: force reload to clean all other component states
      // window.location.href = '/';
    } catch (err) {
      console.error('[Auth] Critical error during signOut:', err);
      toast.error('Sign out error. Refreshing page...');
      setTimeout(() => window.location.reload(), 2000);
    }
  };

  const updatePassword = async (newPassword: string) => {
    return await supabase.auth.updateUser({ password: newPassword });
  };

  return (
    <AuthContext.Provider value={{
      user, session, loading, role,
      signUp, signIn, signOut, updatePassword, refreshRole
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
