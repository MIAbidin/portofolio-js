'use client';

import { useEffect, useState, ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import AdminLayout from '@/components/AdminLayout';

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (pathname === '/admin/login') return;
    fetch('/api/admin/stats')
      .then(r => r.json())
      .then(res => {
        if (res?.success) setUnread(res.data.unread_messages ?? 0);
      })
      .catch(() => {});
  }, [pathname]);

  // Halaman login tidak memakai sidebar
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  return <AdminLayout unreadMessages={unread}>{children}</AdminLayout>;
}