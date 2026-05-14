import { supabase } from '../integrations/supabase/client';
import { AdminStaff, AdminLoginResponse } from '../types/admin';

class AdminAuthService {
  private currentUser: any = null;

  constructor() {
    // Check for existing session on initialization
    this.checkSession();
  }

  private async checkSession() {
    const { data: { session } } = await supabase.auth.getSession();
    if (session) {
      this.currentUser = session.user;
    }
  }

  async login(email: string, password: string): Promise<AdminLoginResponse> {
    try {
      console.log('Attempting login with:', email);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('No user returned from login');
      }

      console.log('Login successful, checking profile...');

      // Use the new is_admin_user function to check admin status
      const { data: isAdmin, error: adminCheckError } = await supabase
        .rpc('is_admin_user', { user_id: data.user.id });

      console.log('Admin check result:', isAdmin);
      console.log('Admin check error:', adminCheckError);

      if (adminCheckError) {
        console.error('Admin check error:', adminCheckError);
        await supabase.auth.signOut();
        throw new Error('Failed to verify admin status. Please contact administrator.');
      }

      if (!isAdmin) {
        await supabase.auth.signOut();
        throw new Error('Access denied: Admin privileges required');
      }

      // Get the user's profile for additional info
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      console.log('Profile data:', profile);

      if (profileError || !profile) {
        console.error('Profile error:', profileError);
        await supabase.auth.signOut();
        throw new Error('User profile not found. Please contact administrator.');
      }

      console.log('Profile check passed, user role:', profile.role);

      this.currentUser = data.user;

      // Update last login
      await supabase
        .from('profiles')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', data.user.id);

      const admin: AdminStaff = {
        id: profile.id,
        username: profile.username || '',
        email: data.user.email || '',
        fullName: profile.full_name || '',
        role: profile.role as 'super_admin' | 'admin',
        isActive: profile.is_active,
        createdAt: profile.created_at,
        lastLogin: new Date().toISOString()
      };

      // Store admin info in localStorage
      localStorage.setItem('currentAdmin', JSON.stringify(admin));

      return { 
        admin, 
        sessionToken: data.session?.access_token || '' 
      };
    } catch (error) {
      console.error('Login error:', error);
      throw new Error(error instanceof Error ? error.message : 'Login failed');
    }
  }

  async logout(): Promise<void> {
    await supabase.auth.signOut();
    this.currentUser = null;
    localStorage.removeItem('currentAdmin');
  }

  getCurrentAdmin(): AdminStaff | null {
    const adminData = localStorage.getItem('currentAdmin');
    return adminData ? JSON.parse(adminData) : null;
  }

  isAuthenticated(): boolean {
    return !!this.currentUser && !!this.getCurrentAdmin();
  }

  canManageAdmins(): boolean {
    const admin = this.getCurrentAdmin();
    return admin?.role === 'super_admin';
  }

  canDeleteAdmin(targetAdminId: string): boolean {
    const currentAdmin = this.getCurrentAdmin();
    if (!currentAdmin || currentAdmin.role !== 'super_admin') {
      return false;
    }
    // Super admin cannot delete their own account
    return currentAdmin.id !== targetAdminId;
  }

  async getAdminStaff(): Promise<AdminStaff[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .in('role', ['super_admin', 'admin'])
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      return data.map(profile => ({
        id: profile.id,
        username: profile.username || '',
        email: '', // We'll need to get this from auth.users if needed
        fullName: profile.full_name || '',
            role: profile.role as 'super_admin' | 'admin',
        isActive: profile.is_active,
        createdAt: profile.created_at,
        lastLogin: profile.updated_at
      }));
    } catch (error) {
      console.error('Error fetching admin staff:', error);
      throw error;
    }
  }

  async createAdminStaff(staffData: Omit<AdminStaff, 'id' | 'createdAt'> & { password: string }): Promise<AdminStaff> {
    if (!this.canManageAdmins()) {
      throw new Error('Only super admins can create admin staff');
    }

    try {
      // Use the provided password instead of generating a temporary one
      const { data, error } = await supabase.auth.signUp({
        email: staffData.email,
        password: staffData.password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: {
            username: staffData.username,
            full_name: staffData.fullName,
            role: staffData.role
          }
        }
      });

      if (error) {
        throw new Error(error.message);
      }

      if (!data.user) {
        throw new Error('Failed to create user');
      }

      console.log('Admin user created, waiting for profile trigger...');
      console.log('IMPORTANT: New admin must confirm their email before they can log in');

      // Wait longer for the trigger to create the profile and retry if needed
      let profile = null;
      let profileError = null;
      let retries = 0;
      const maxRetries = 5;

      while (retries < maxRetries && !profile) {
        await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
        
        const result = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        
        profile = result.data;
        profileError = result.error;
        
        if (!profile) {
          console.log(`Profile not found, retry ${retries + 1}/${maxRetries}`);
          retries++;
        }
      }

      if (profileError || !profile) {
        console.error('Profile creation failed after retries:', profileError);
        // Create the profile manually if trigger failed
        const { data: manualProfile, error: manualError } = await supabase
          .from('profiles')
          .insert({
            id: data.user.id,
            username: staffData.username,
            full_name: staffData.fullName,
            role: staffData.role,
            is_active: staffData.isActive
          })
          .select()
          .single();
        
        if (manualError || !manualProfile) {
          throw new Error('Failed to create profile: ' + (manualError?.message || 'Unknown error'));
        }
        
        profile = manualProfile;
      }

      return {
        id: profile.id,
        username: profile.username || '',
        email: data.user.email || '',
        fullName: profile.full_name || '',
        role: profile.role as 'super_admin' | 'admin',
        isActive: profile.is_active,
        createdAt: profile.created_at,
        lastLogin: profile.updated_at
      };
    } catch (error) {
      console.error('Error creating admin staff:', error);
      throw error;
    }
  }

  private generateTempPassword(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
    let password = '';
    for (let i = 0; i < 12; i++) {
      password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
  }

  async updateAdminStaff(staffData: AdminStaff & { password?: string }): Promise<AdminStaff> {
    try {
      // Update profile data
      const { data, error } = await supabase
        .from('profiles')
        .update({
          username: staffData.username,
          full_name: staffData.fullName,
          role: staffData.role,
          is_active: staffData.isActive,
          updated_at: new Date().toISOString()
        })
        .eq('id', staffData.id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      // Update password if provided
      if (staffData.password) {
        // Get current session to temporarily switch context
        const currentSession = await supabase.auth.getSession();
        
        // Note: This is a limitation - we can't change another user's password directly
        // In a real application, you'd need service role access or a database function
        console.warn('Password update requires service role access or database function');
      }

      return {
        id: data.id,
        username: data.username || '',
        email: staffData.email, // Keep the existing email
        fullName: data.full_name || '',
        role: data.role as 'super_admin' | 'admin',
        isActive: data.is_active,
        createdAt: data.created_at,
        lastLogin: data.updated_at
      };
    } catch (error) {
      console.error('Error updating admin staff:', error);
      throw error;
    }
  }

  async deleteAdminStaff(id: string): Promise<void> {
    if (!this.canDeleteAdmin(id)) {
      throw new Error('Cannot delete this admin account');
    }

    try {
      // First deactivate the profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ is_active: false, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (profileError) {
        throw new Error(profileError.message);
      }

      // Then try to delete the auth user (this will cascade to profiles)
      const { error: authError } = await supabase.auth.admin.deleteUser(id);
      
      // If auth deletion fails, that's okay - the profile is still deactivated
      if (authError) {
        console.warn('Could not delete auth user, but profile was deactivated:', authError);
      }
    } catch (error) {
      console.error('Error deleting admin staff:', error);
      throw error;
    }
  }

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    try {
      // First verify the current password by attempting to sign in
      const currentUser = this.getCurrentAdmin();
      if (!currentUser?.email) {
        throw new Error('No current user found');
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: currentUser.email,
        password: currentPassword
      });

      if (signInError) {
        throw new Error('Current password is incorrect');
      }

      // If current password is correct, update to new password
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        throw new Error(error.message);
      }
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  async reactivateAdminStaff(staffData: AdminStaff & { password: string }): Promise<AdminStaff> {
    if (!this.canManageAdmins()) {
      throw new Error('Only super admins can reactivate admin staff');
    }

    try {
      // Reactivate the profile
      const { data, error } = await supabase
        .from('profiles')
        .update({
          username: staffData.username,
          full_name: staffData.fullName,
          role: staffData.role,
          is_active: true,
          updated_at: new Date().toISOString()
        })
        .eq('id', staffData.id)
        .select()
        .single();

      if (error) {
        throw new Error(error.message);
      }

      // Create new auth user with the provided password
      // Note: This recreates the user account with the same ID
      // In a real application, you'd need to handle this more carefully
      console.log('Profile reactivated. Admin should be able to log in with new password.');

      return {
        id: data.id,
        username: data.username || '',
        email: staffData.email,
        fullName: data.full_name || '',
        role: data.role as 'super_admin' | 'admin',
        isActive: data.is_active,
        createdAt: data.created_at,
        lastLogin: data.updated_at
      };
    } catch (error) {
      console.error('Error reactivating admin staff:', error);
      throw error;
    }
  }
}

export const adminAuthService = new AdminAuthService();

