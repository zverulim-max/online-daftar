import type { ReactNode } from 'react';
import { MobileNav } from './MobileNav';
import { DesktopSidebar } from './DesktopSidebar';
import { TopBar } from './TopBar';
import { useAuth } from '../../hooks/useAuth';
import { Navigate, useLocation } from 'react-router-dom';
export function Layout({ children }: {children: ReactNode;}) {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>);

  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const path = location.pathname;
  if (user.role === 'seller' && path.startsWith('/owner')) {
    return <Navigate to="/seller/home" replace />;
  }
  if (user.role === 'owner' && path.startsWith('/seller')) {
    return <Navigate to="/owner/accounts" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <DesktopSidebar />
      <div className="md:pl-64 flex flex-col min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
        <TopBar />
        <main className="flex-1 p-4 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </main>
      </div>
      <MobileNav />
    </div>);

}