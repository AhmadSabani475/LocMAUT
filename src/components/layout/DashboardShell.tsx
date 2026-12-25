'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  Calculator,
  ChevronRight,
  LayoutGrid,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { logoutAction } from '@/app/actions/auth';
import { useCalculationMode } from '@/components/providers/ModeProvider';
import { useWorkspace } from '@/components/providers/WorkspaceProvider';
import { BrandLogo } from '@/components/brand/BrandLogo';

interface DashboardShellProps {
  userEmail: string;
  userName?: string;
  children: React.ReactNode;
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/kriteria': 'Kriteria & Bobot',
  '/perhitungan': 'Detail Perhitungan MAUT',
  '/hasil': 'Hasil Peringkat & Laporan',
};

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export function DashboardShell({
  userEmail,
  userName,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const { mode, setMode } = useCalculationMode();
  const { criteria } = useWorkspace();

  const criteriaCount = criteria.length;
  const totalRaw = criteria.reduce((acc, c) => acc + (Number(c.rawWeight) || 0), 0);
  const totalNormalizedWeight = totalRaw > 0 ? 1 : 0;
  const isWeightValid = Math.abs(totalNormalizedWeight - 1) < 1e-4;
  const displayName = userName || userEmail.split('@')[0] || 'Pengguna';
  const initials = getInitials(displayName);
  const currentBreadcrumb = PAGE_TITLES[pathname] ?? 'Dashboard';

  const navLinkClass = (active: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors duration-150 ${
      active
        ? 'bg-accent-tint text-accent font-semibold'
        : 'text-ink-subtle hover:bg-surface hover:text-navy-deep'
    }`;

  const renderSidebarInner = (isCompact: boolean) => (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-5">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 px-1">
          <Link href="/dashboard" className="min-w-0">
            <BrandLogo showText={!isCompact} size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            title={isCompact ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-ink-muted hover:text-navy-deep hover:bg-surface transition-colors cursor-pointer"
          >
            {isCompact ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu"
            className="lg:hidden p-1.5 rounded-lg text-ink-muted hover:bg-surface"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Top Dashboard Link */}
        <nav aria-label="Navigasi Utama" className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <Link
              href="/dashboard"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname === '/dashboard' ? 'page' : undefined}
              title="Dashboard"
              className={navLinkClass(pathname === '/dashboard')}
            >
              <LayoutGrid className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
              {!isCompact && <span className="truncate">Dashboard</span>}
            </Link>
          </div>

          {/* Section: DATA MASTER */}
          <div className="flex flex-col gap-1">
            {!isCompact && (
              <span className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Data Master
              </span>
            )}
            <Link
              href="/kriteria"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname.startsWith('/kriteria') ? 'page' : undefined}
              title="Kriteria & Bobot"
              className={navLinkClass(pathname.startsWith('/kriteria'))}
            >
              <SlidersHorizontal
                className="w-[18px] h-[18px] shrink-0"
                strokeWidth={1.75}
              />
              {!isCompact && <span className="truncate">Kriteria &amp; Bobot</span>}
            </Link>
          </div>

          {/* Section: ANALISIS MAUT */}
          <div className="flex flex-col gap-1">
            {!isCompact && (
              <span className="px-3 mb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Analisis MAUT
              </span>
            )}
            <Link
              href="/perhitungan"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname.startsWith('/perhitungan') ? 'page' : undefined}
              title="Detail Perhitungan"
              className={navLinkClass(pathname.startsWith('/perhitungan'))}
            >
              <Calculator
                className="w-[18px] h-[18px] shrink-0"
                strokeWidth={1.75}
              />
              {!isCompact && <span className="truncate">Detail Perhitungan</span>}
            </Link>
            <Link
              href="/hasil"
              onClick={() => setMobileOpen(false)}
              aria-current={pathname.startsWith('/hasil') ? 'page' : undefined}
              title="Hasil Peringkat"
              className={navLinkClass(pathname.startsWith('/hasil'))}
            >
              <Trophy className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
              {!isCompact && <span className="truncate">Hasil Peringkat</span>}
            </Link>
          </div>
        </nav>
      </div>

      {/* Bottom Status Pill + User Footer */}
      <div className="mt-6 flex flex-col gap-3">
        {!isCompact && (
          <Link
            href="/kriteria"
            className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface border border-outline hover:border-outline-strong transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isWeightValid ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="text-xs font-medium text-navy-deep truncate tabular-nums">
                {criteriaCount} Kriteria • Bobot {totalNormalizedWeight.toFixed(2)}
              </span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          </Link>
        )}

        <div className="pt-3 border-t border-outline flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-accent-tint text-accent font-semibold text-xs flex items-center justify-center shrink-0">
              {initials}
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-navy-deep truncate">
                  {displayName}
                </p>
                <p className="text-[11px] text-ink-muted truncate">{userEmail}</p>
              </div>
            )}
          </div>
          {!isCompact && (
            <form action={logoutAction}>
              <button
                type="submit"
                title="Keluar"
                aria-label="Keluar"
                className="p-2 rounded-lg text-ink-muted hover:text-navy-deep hover:bg-surface transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-surface text-ink">
      {/* Desktop White Sidebar */}
      <aside
        className={`hidden lg:flex shrink-0 bg-white border-r border-outline flex-col p-4 sticky top-0 h-screen overflow-y-auto transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-60'
        }`}
      >
        {renderSidebarInner(collapsed)}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-navy-deep/30 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-outline p-4 transform transition-transform duration-200 ease-out lg:hidden overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarInner(false)}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean Minimal Breadcrumb & Mode Toggle Header */}
        <div className="px-4 sm:px-6 lg:px-8 pt-5 pb-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                aria-label="Buka navigasi"
                className="lg:hidden p-1.5 rounded-lg bg-white border border-outline text-navy-deep hover:bg-surface-subtle cursor-pointer"
              >
                <Menu className="w-4 h-4" />
              </button>
              <Link
                href="/dashboard"
                className="text-ink-muted hover:text-navy-deep transition-colors"
              >
                LocMAUT
              </Link>
              <span className="text-slate-300">/</span>
              <span className="font-medium text-navy-deep">
                {currentBreadcrumb}
              </span>
            </div>

            {/* Global 2-Mode Segmented Pill Toggle */}
            <div
              role="group"
              aria-label="Mode Perhitungan MAUT"
              className="inline-flex items-center p-1 rounded-xl bg-white border border-outline shadow-2xs"
            >
              <button
                type="button"
                onClick={() => setMode('raw')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
                  mode === 'raw'
                    ? 'bg-accent text-white font-semibold shadow-2xs'
                    : 'text-ink-muted hover:text-navy-deep'
                }`}
              >
                Mode Nilai Asli
              </button>
              <button
                type="button"
                onClick={() => setMode('scale5')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 cursor-pointer ${
                  mode === 'scale5'
                    ? 'bg-accent text-white font-semibold shadow-2xs'
                    : 'text-ink-muted hover:text-navy-deep'
                }`}
              >
                Mode Skor 1–5
              </button>
            </div>
          </div>
        </div>

        <main className="flex-1 min-w-0 px-4 sm:px-6 lg:px-8 pb-10 pt-2">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </div>
  );
}
