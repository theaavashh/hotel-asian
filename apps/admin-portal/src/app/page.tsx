'use client'

import { AdminLoginForm } from '@repo/ui';

export default function AdminPortal() {
  const handleLoginSuccess = (userData: any) => {
    console.log('Login successful with user data:', userData);
    // Redirect to dashboard after successful login
    window.location.href = '/dashboard';
  };

  return (
    <AdminLoginForm 
      onLoginSuccess={handleLoginSuccess}
      apiEndpoint="http://localhost:5000/api/admin/login"
    />
  );
}
