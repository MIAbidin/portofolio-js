'use client';

import { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div
      style={{
        minHeight: '70vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 16,
        padding: 24,
        textAlign: 'center',
        fontFamily: 'DM Mono, monospace',
      }}
    >
      <p style={{ color: '#f87171', fontSize: 14 }}>Terjadi kesalahan saat memuat halaman.</p>
      <button
        onClick={() => reset()}
        style={{
          padding: '10px 24px',
          border: '1px solid #00d9ff',
          background: 'transparent',
          color: '#00d9ff',
          fontFamily: 'DM Mono, monospace',
          fontSize: 12,
          cursor: 'pointer',
        }}
      >
        Coba lagi
      </button>
    </div>
  );
}