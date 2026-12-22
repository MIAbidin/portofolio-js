'use client';

import { useEffect, useState } from 'react';
import { useTheme } from '@/components/ThemeProvider';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { usePathname } from 'next/navigation';

// Halaman yang TIDAK perlu Footer (opsional, bisa dikosongkan)
const NO_FOOTER_PATHS: string[] = [];

// Halaman yang render Navbar & Footer sendiri (homepage punya layout sendiri)
const SELF_CONTAINED_PATHS: string[] = [];

export default function LayoutShell({ children }: { children: React.ReactNode }) {
  const { isLight, toggleTheme, gameUnlocked } = useTheme();
  const pathname = usePathname();
  const [footerSettings, setFooterSettings] = useState<{
    brand_initials?: string;
    brand_suffix?: string;
    hero_subtitle?: string;
  }>({});

  useEffect(() => {
    fetch('/api/settings')
      .then(r => r.json())
      .then(res => {
        const map: Record<string, string> = {};
        (res.data || []).forEach((s: { key: string; value: string }) => {
          map[s.key] = s.value;
        });
        setFooterSettings({
          brand_initials: map.brand_initials,
          brand_suffix:   map.brand_suffix,
          hero_subtitle:  map.hero_subtitle,
        });
      })
      .catch(() => {});
  }, []);

  const isSelfContained = SELF_CONTAINED_PATHS.includes(pathname);
  const showFooter = !NO_FOOTER_PATHS.includes(pathname);

  if (isSelfContained) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar isLight={isLight} toggleTheme={toggleTheme} gameUnlocked={gameUnlocked} />
      <main style={{ paddingTop: 64 }}>
        {children}
      </main>
      {showFooter && (
        <Footer isLight={isLight} settings={footerSettings} />
      )}
    </>
  );
}