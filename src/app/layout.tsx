import type { Metadata } from 'next';
import { Poppins, Spline_Sans_Mono } from 'next/font/google';
import './globals.css';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

const splineMono = Spline_Sans_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-spline-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'LocMAUT Purwakarta — SPK Lokasi Cabang UMKM',
  description:
    'Sistem Pendukung Keputusan pemilihan lokasi cabang UMKM di Kabupaten Purwakarta menggunakan metode Multi-Attribute Utility Theory (MAUT).',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${poppins.variable} ${splineMono.variable}`}>
      <body className="min-h-screen bg-surface text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
