
export interface AdminStaff {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: 'super_admin' | 'admin';
  isActive: boolean;
  createdAt: string;
  lastLogin?: string;
}

export interface AdminLoginCredentials {
  username: string;
  password: string;
}

export interface AdminLoginResponse {
  admin: AdminStaff;
  sessionToken: string;
}
