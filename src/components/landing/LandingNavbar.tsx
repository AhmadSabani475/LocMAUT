'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface LandingNavbarProps {
  isLoggedIn: boolean;
}

const SECTIONS = [
  { id: 'beranda', label: 'Beranda' },
  { id: 'fitur', label: 'Fitur' },
  { id: 'alur', label: 'Metode MAUT' },
  { id: 'studi-kasus', label: 'Studi Kasus' },
];

export function LandingNavbar({ isLoggedIn }: LandingNavbarProps) {
  const [activeId, setActiveId] = useState<string>('beranda');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPos = window.scrollY + 140;
      let current = 'beranda';

      for (const sec of SECTIONS) {
        const el = document.getElementById(sec.id);
        if (el && el.offsetTop <= scrollPos) {
          current = sec.id;
        }
      }

      // If near the bottom of page, highlight last section
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        current = SECTIONS[SECTIONS.length - 1].id;
      }

      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-outline">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link
          href="#beranda"
          onClick={() => setActiveId('beranda')}
          className="flex flex-col"
        >
          <span className="text-base font-bold text-navy-deep leading-tight">
            LocMAUT
          </span>
          <span className="text-[11px] text-ink-muted leading-tight">
            Purwakarta UMKM
          </span>
        </Link>

        <nav
          aria-label="Navigasi Beranda"
          className="hidden md:flex items-center gap-1.5 text-sm font-medium"
        >
          {SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <a
                key={sec.id}
                href={`#${sec.id}`}
                onClick={() => setActiveId(sec.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`px-3.5 py-1.5 rounded-lg transition-colors duration-150 ${
                  isActive
                    ? 'bg-accent-tint text-accent font-semibold'
                    : 'text-ink-muted hover:text-navy-deep hover:bg-surface'
                }`}
              >
                {sec.label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {isLoggedIn ? (
            <Link
              href="/dashboard"
              className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors"
            >
              Buka Dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl bg-white text-navy-deep border border-outline text-sm font-medium hover:bg-surface transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="px-4 py-2 rounded-xl bg-accent text-white text-sm font-semibold shadow-2xs hover:bg-accent-hover transition-colors"
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
