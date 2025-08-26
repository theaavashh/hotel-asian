'use client';

import { AdminDashboard } from '@repo/ui';
import AdminLayout from '../../components/AdminLayout';

export default function DashboardPage() {
  return (
    <AdminLayout>
      <AdminDashboard 
        apiEndpoint="http://localhost:5000/api/admin/dashboard"
        showWelcomeHeader={true}
        welcomeMessage="Good Morning, Admin! 👋"
        welcomeSubtitle="Welcome to Hotel Management Dashboard"
      />
     </AdminLayout>
   );
 }
