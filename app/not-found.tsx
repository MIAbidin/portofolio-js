import Link from 'next/link';

export default function NotFound() {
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
      <div style={{ fontSize: 'clamp(3rem, 12vw, 6rem)', color: 'rgba(0,217,255,0.2)' }}>
        404
      </div>
      <p style={{ color: '#94a3b8', fontSize: 14 }}>
        Halaman yang kamu cari tidak ditemukan.
      </p>
      <Link
        href="/"
        style={{ color: '#00d9ff', fontSize: 13, textDecoration: 'none' }}
      >
        ← Kembali ke beranda
      </Link>
    </div>
  );
}