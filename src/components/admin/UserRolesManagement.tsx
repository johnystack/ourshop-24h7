import React, { useState, useEffect } from 'react';
import { supabase } from '../../integrations/supabase/client';
import { Button } from '../ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { toast } from 'sonner';
import { 
  Shield, 
  Crown, 
  User as UserIcon, 
  Search, 
  UserX, 
  UserCheck,
  Filter,
  Edit2,
  Activity
} from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../ui/dialog";

interface UserWithRoles {
  id: string;
  full_name: string;
  username: string;
  role: string;
  is_active: boolean;
  created_at: string;
  roles: string[];
}

export const UserRolesManagement: React.FC = () => {
  const [users, setUsers] = useState<UserWithRoles[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<UserWithRoles[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<'all' | 'super_admin' | 'admin' | 'user'>('all');
  
  // Edit Profile State
  const [editingUser, setEditingUser] = useState<UserWithRoles | null>(null);
  const [editForm, setEditForm] = useState({ full_name: '', username: '' });
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  useEffect(() => {
    loadCurrentUser();
    loadUsers();
  }, []);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, roleFilter]);

  const loadCurrentUser = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    setCurrentUserId(session?.user?.id || null);
  };

  const loadUsers = async () => {
    try {
      console.log('[UserRoles] Loading users and roles...');
      setLoading(true);
      
      // Get all profiles
      const { data: profiles, error: profilesError } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (profilesError) {
        console.error('[UserRoles] Error loading profiles:', profilesError);
        throw profilesError;
      }
      
      console.log(`[UserRoles] Found ${profiles?.length || 0} profiles`);

      // Get all user roles from the user_roles table
      const { data: userRoles, error: rolesError } = await supabase
        .from('user_roles')
        .select('user_id, role');

      if (rolesError) {
        console.error('[UserRoles] Error loading user roles:', rolesError);
        throw rolesError;
      }
      
      console.log(`[UserRoles] Found ${userRoles?.length || 0} user role entries`);

      const usersList: UserWithRoles[] = (profiles || []).map(profile => {
        const roles = userRoles?.filter(ur => ur.user_id === profile.id).map(ur => ur.role) || [];
        return {
          id: profile.id,
          full_name: profile.full_name || 'N/A',
          username: profile.username || 'N/A',
          role: profile.role || 'user',
          is_active: profile.is_active,
          created_at: profile.created_at,
          roles
        };
      });

      console.log('[UserRoles] Final users list prepared:', usersList.length);
      setUsers(usersList);
    } catch (error: any) {
      console.error('[UserRoles] Critical error in loadUsers:', error);
      toast.error('Failed to load users: ' + (error.message || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let result = users;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(user => 
        user.full_name.toLowerCase().includes(query) || 
        user.username.toLowerCase().includes(query) ||
        user.id.toLowerCase().includes(query)
      );
    }

    if (roleFilter !== 'all') {
      result = result.filter(user => {
        if (roleFilter === 'user') return user.roles.length === 0;
        return user.roles.includes(roleFilter);
      });
    }

    setFilteredUsers(result);
  };

  const updateRole = async (userId: string, newRole: 'admin' | 'super_admin' | 'user') => {
    try {
      if (userId === currentUserId && newRole !== 'super_admin') {
        const hasOtherSuperAdmin = users.some(u => u.id !== userId && u.roles.includes('super_admin'));
        if (!hasOtherSuperAdmin) {
          toast.error('Cannot remove your own super admin role. There must be at least one other super admin.');
          return;
        }
      }

      console.log(`[UserRoles] Updating user ${userId} to role: ${newRole}`);

      // 1. Update the profiles table - our database trigger will handle the user_roles sync
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ role: newRole })
        .eq('id', userId);

      if (profileError) throw profileError;

      // 2. Double-check synchronization for critical roles (idempotent)
      if (newRole !== 'user') {
        const { error: roleError } = await supabase
          .from('user_roles')
          .upsert({ 
            user_id: userId, 
            role: newRole as any 
          }, { 
            onConflict: 'user_id,role' 
          });
        
        if (roleError) {
          console.warn('[UserRoles] Secondary role sync warning:', roleError);
          // We don't throw here as the profile update might have triggered the sync already
        }
      } else {
        // For standard users, ensure they are removed from privileged roles
        await supabase
          .from('user_roles')
          .delete()
          .eq('user_id', userId);
      }

      toast.success(`User role updated to ${newRole.replace('_', ' ')}`);
      await loadUsers();
    } catch (error: any) {
      console.error('[UserRoles] Error updating role:', error);
      toast.error('Failed to update role: ' + (error.message || 'Unknown error'));
    }
  };

  const handleEditProfile = (user: UserWithRoles) => {
    setEditingUser(user);
    setEditForm({
      full_name: user.full_name,
      username: user.username
    });
    setIsEditDialogOpen(true);
  };

  const saveProfileChanges = async () => {
    if (!editingUser) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: editForm.full_name,
          username: editForm.username
        })
        .eq('id', editingUser.id);

      if (error) throw error;

      toast.success('User profile updated successfully');
      setIsEditDialogOpen(false);
      await loadUsers();
    } catch (error: any) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile: ' + error.message);
    }
  };

  const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
    if (userId === currentUserId) {
      toast.error('You cannot deactivate your own account');
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId);

      if (error) throw error;

      toast.success(`User ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      await loadUsers();
    } catch (error: any) {
      console.error('Error toggling status:', error);
      toast.error('Failed to update status: ' + error.message);
    }
  };

  const getRoleBadgeStyle = (user: UserWithRoles) => {
    if (user.roles.includes('super_admin')) {
      return 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200';
    }
    if (user.roles.includes('admin')) {
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200';
    }
    return 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400 border-gray-200';
  };

  const getRoleIcon = (user: UserWithRoles) => {
    if (user.roles.includes('super_admin')) return <Crown className="w-3 h-3 mr-1" />;
    if (user.roles.includes('admin')) return <Shield className="w-3 h-3 mr-1" />;
    return <UserIcon className="w-3 h-3 mr-1" />;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        <p className="text-muted-foreground animate-pulse">Loading users and roles...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-none shadow-xl bg-white/80 dark:bg-gray-900/80 backdrop-blur-md">
        <CardHeader className="pb-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary" />
                System Access Control
              </CardTitle>
              <CardDescription className="text-base">
                Manage all system users, assign administrative roles, and control account access.
              </CardDescription>
            </div>
            <Button 
              onClick={loadUsers} 
              variant="outline" 
              size="sm"
              disabled={loading}
              className="gap-2"
            >
              <Activity className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh Users
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, username, or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 bg-muted/50 focus:bg-background transition-all"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="h-11 px-4 gap-2 min-w-[140px] justify-between">
                    {roleFilter === 'all' ? 'All Roles' : roleFilter.replace('_', ' ').toUpperCase()}
                    <Shield className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[180px]">
                  <DropdownMenuItem onClick={() => setRoleFilter('all')}>All Roles</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setRoleFilter('super_admin')}>Super Admins</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setRoleFilter('admin')}>Admins</DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setRoleFilter('user')}>Regular Users</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <div className="rounded-xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead className="font-bold py-4">User</TableHead>
                  <TableHead className="font-bold py-4">Role</TableHead>
                  <TableHead className="font-bold py-4">Status</TableHead>
                  <TableHead className="font-bold py-4">Joined</TableHead>
                  <TableHead className="text-right font-bold py-4">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <TableRow key={user.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center border border-primary/10">
                            <UserIcon className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <div className="font-semibold text-gray-900 dark:text-gray-100">{user.full_name}</div>
                            <div className="text-xs text-muted-foreground font-mono">@{user.username || user.id.slice(0, 8)}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${getRoleBadgeStyle(user)}`}>
                          {getRoleIcon(user)}
                          {user.role === 'super_admin' 
                            ? 'Super Admin' 
                            : user.role === 'admin' 
                              ? 'Admin' 
                              : 'User'}
                        </span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                          user.is_active 
                            ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                            : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                          {user.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {new Date(user.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-8 gap-1"
                            onClick={() => handleEditProfile(user)}
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            Edit
                          </Button>

                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="outline" className="h-8 gap-1">
                                <Shield className="w-3.5 h-3.5" />
                                Role
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-[160px]">
                              <DropdownMenuItem 
                                className="gap-2"
                                onClick={() => updateRole(user.id, 'super_admin')}
                                disabled={user.role === 'super_admin'}
                              >
                                <Crown className="w-4 h-4 text-amber-500" />
                                Make Super Admin
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2"
                                onClick={() => updateRole(user.id, 'admin')}
                                disabled={user.role === 'admin'}
                              >
                                <Shield className="w-4 h-4 text-blue-500" />
                                Make Admin
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                className="gap-2 text-destructive"
                                onClick={() => updateRole(user.id, 'user')}
                                disabled={user.role === 'user' || user.role === null}
                              >
                                <UserIcon className="w-4 h-4" />
                                Revoke Admin
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <Button
                            size="sm"
                            variant="ghost"
                            className={`h-8 w-8 p-0 ${user.is_active ? 'text-red-500 hover:text-red-600 hover:bg-red-50' : 'text-green-500 hover:text-green-600 hover:bg-green-50'}`}
                            onClick={() => toggleUserStatus(user.id, user.is_active)}
                            disabled={user.id === currentUserId}
                            title={user.is_active ? 'Deactivate User' : 'Activate User'}
                          >
                            {user.is_active ? <UserX size={16} /> : <UserCheck size={16} />}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <UserIcon className="w-8 h-8 text-muted-foreground opacity-20" />
                        <p className="text-muted-foreground font-medium">No users found matching your search</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
          
          <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
            <p>Showing {filteredUsers.length} of {users.length} total users</p>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-amber-500"></div>
                <span>Super Admins: {users.filter(u => u.roles.includes('super_admin')).length}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                <span>Admins: {users.filter(u => u.roles.includes('admin') && !u.roles.includes('super_admin')).length}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Edit User Profile</DialogTitle>
            <DialogDescription>
              Update the personal information for this user.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="full_name" className="text-right text-sm font-medium">
                Full Name
              </label>
              <Input
                id="full_name"
                value={editForm.full_name}
                onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <label htmlFor="username" className="text-right text-sm font-medium">
                Username
              </label>
              <Input
                id="username"
                value={editForm.username}
                onChange={(e) => setEditForm({ ...editForm, username: e.target.value })}
                className="col-span-3"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>Cancel</Button>
            <Button onClick={saveProfileChanges}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};