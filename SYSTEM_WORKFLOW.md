# 🎯 System Workflow Documentation

## 📋 Overview
This e-commerce system has **3 separate dashboards** with role-based access control:
- `/dashboard` - User Dashboard
- `/admin` - Admin Dashboard  
- `/superadmin` - Super Admin Dashboard

## 🔐 Authentication Flow

### 1️⃣ Registration (Everyone Starts Here)
- **Route**: `/` (Home page)
- All users must create an account first
- Click "Sign In" → Switch to "Sign Up" tab
- Enter email and password
- Everyone starts as a **regular user** by default
- No role selection during signup

### 2️⃣ Login Process
- **Route**: `/` (Home page)
- Click "Sign In" button
- Enter credentials
- System automatically detects user role from database
- Redirects to appropriate dashboard:
  - Super Admins → `/superadmin`
  - Admins → `/admin`
  - Regular Users → `/dashboard`

## 🎭 Three Dashboard Types

### 👤 User Dashboard (`/dashboard`)
**Who can access**: All registered users

**Features**:
- View personal orders
- Track order status
- Browse products
- Shop and checkout
- Leave product reviews

**Protected**: Automatically redirects to home if not logged in

---

### 🛡️ Admin Dashboard (`/admin`)
**Who can access**: Users with `admin` or `super_admin` role

**Features**:
- Dashboard statistics
- Product Management (add/edit/delete products with up to 4 images)
- Orders Management
- Sales Management
- Profile Settings

**Protected**: 
- Redirects to home if not logged in
- Redirects to `/dashboard` if user doesn't have admin role

---

### 👑 Super Admin Dashboard (`/superadmin`)
**Who can access**: Users with `super_admin` role only

**All Admin features PLUS**:
- **User Roles Tab** - Grant/revoke admin access
- **Staff Management Tab** - Manage admin accounts

**Protected**:
- Redirects to home if not logged in
- Redirects to `/admin` if user has `admin` role
- Redirects to `/dashboard` if regular user

## 🔑 Role Assignment Flow

### Initial Setup (First Time)
1. Create your user account
2. Run this SQL in Supabase SQL Editor:
```sql
-- Replace 'your-email@example.com' with your actual email
INSERT INTO user_roles (user_id, role)
SELECT id, 'super_admin'::app_role
FROM auth.users
WHERE email = 'your-email@example.com';
```

### Granting Admin Access (Ongoing)
1. Super admin logs in → goes to `/superadmin`
2. Click "User Roles" tab in sidebar
3. Find the user in the list
4. Click "Make Admin" button
5. User can now access `/admin` when they login

### Promoting to Super Admin
1. Super admin logs in → goes to `/superadmin`
2. Click "User Roles" tab
3. Find an admin user
4. Click "Make Super Admin" button
5. User can now access `/superadmin` when they login

## 🗺️ Route Structure

```
/                  → Home page (shop, login)
/dashboard         → User Dashboard (protected)
/admin            → Admin Dashboard (protected - requires admin/super_admin role)
/superadmin       → Super Admin Dashboard (protected - requires super_admin role)
/about            → About page
/contact          → Contact page
/order-rules      → Order rules
/map-location     → Store location
/forum            → Public forum (view reviews)
```

## 🔒 Security Features

### Database Level
- **user_roles** table stores all role assignments
- Roles are separate from profiles (prevents privilege escalation)
- RLS (Row Level Security) enabled on all tables
- Security definer functions prevent recursive RLS issues

### Application Level
- Protected routes check authentication on mount
- Role verification happens server-side via Supabase
- Automatic redirects based on access level
- No client-side role storage (prevents manipulation)

## 📸 Product Images
- Products support up to 4 images
- Stored in Supabase Storage bucket: `product-images`
- Swipeable carousel on product cards
- Drag-and-drop upload in admin panel

## 🛒 E-Commerce Features

### 🔍 Product Search & Filters
- Search bar to find products by name or description
- Price range slider filter
- Minimum rating filter
- Sort by: Newest, Price (low/high), Rating, Name
- "In Stock Only" toggle
- Category filter tabs

### 👁️ Product Quick View Modal
- Click the eye icon on product hover
- Full-size image gallery with thumbnails
- Quantity selector
- Add to cart without leaving the page
- View reviews link

### ❤️ Wishlist/Favorites
- Heart icon on product cards and quick view
- Click to add/remove from wishlist
- Requires user login
- Persisted in Supabase database

### 📦 Stock Status Badges
- **In Stock** (green) - 20+ items
- **Low Stock** (yellow) - 6-20 items
- **Only X left!** (orange) - 1-5 items
- **Out of Stock** (red) - 0 items
- Disabled "Add to Cart" when out of stock

## 🎨 User Interface
- Modern gradient design system
- Responsive on all devices
- Dark mode support
- Beautiful animations and transitions
- Image carousels with navigation

## ⚡ Quick Start Guide

1. **Enable RLS** (CRITICAL):
```sql
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
```

2. **Grant yourself super admin access**:
```sql
INSERT INTO user_roles (user_id, role)
SELECT id, 'super_admin'::app_role
FROM auth.users
WHERE email = 'your-email@example.com';
```

3. **Login and navigate**:
   - Login → automatically redirected to `/superadmin`
   - Use "User Roles" tab to grant others admin access

4. **Add products**:
   - Go to "Products" tab
   - Click "Add New Product"
   - Upload up to 4 images per product

5. **Grant admin access to others**:
   - Wait for users to register
   - Go to "User Roles" tab
   - Click "Make Admin" on their account

## 🎯 Summary

✅ All users login via same interface
✅ 3 separate dashboard routes with automatic role detection
✅ Super admins can grant admin access to any user
✅ Multi-image products with carousel view
✅ Secure role-based access control
✅ Modern, responsive UI design
✅ Product search with filters and sorting
✅ Quick view modal for products
✅ Wishlist/favorites feature
✅ Stock status indicators
