'use client';

import Link from 'next/link';
import { useActionState } from 'react';
import { registerAction, type AuthActionState } from '@/app/actions/auth';

const initialState: AuthActionState = {};

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState
  );

  return (
    <div className="min-h-screen bg-surface flex flex-col items-center justify-center p-5">
      <div className="w-full max-w-md flex flex-col gap-6">
        <div className="text-center">
          <Link
            href="/"
            className="text-xl font-bold text-navy-deep tracking-tight"
          >
            LocMAUT
          </Link>
          <p className="text-xs text-ink-muted mt-1">
            SPK Lokasi Cabang UMKM Purwakarta
          </p>
        </div>

        <div className="card-elevated p-7 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-bold text-navy-deep">Daftar Akun Baru</h1>
            <p className="text-sm text-ink-muted">
              Akun baru otomatis dilengkapi data studi kasus Purwakarta.
            </p>
          </div>

          {state.error && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
            >
              {state.error}
            </div>
          )}

          {state.success && (
            <div
              role="status"
              className="rounded-xl bg-mint-bg border border-emerald-200 px-4 py-3 text-sm text-mint-ink"
            >
              {state.success}
            </div>
          )}

          <form action={formAction} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-navy-deep">
                Nama Lengkap
              </span>
              <input
                name="fullName"
                type="text"
                required
                minLength={2}
                placeholder="Contoh: Saban Pratama"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-strong bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-navy-deep">Email</span>
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="nama@email.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-strong bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-navy-deep">Password</span>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Minimal 6 karakter"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-strong bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-navy-deep">
                Konfirmasi Password
              </span>
              <input
                name="confirmPassword"
                type="password"
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Ulangi password"
                className="w-full px-3.5 py-2.5 rounded-xl border border-outline-strong bg-white text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent"
              />
            </label>

            <button
              type="submit"
              disabled={pending}
              className="mt-2 inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-accent text-white text-sm font-semibold hover:bg-accent-hover transition-colors disabled:opacity-60 cursor-pointer"
            >
              {pending ? 'Mendaftarkan...' : 'Daftar & Masuk'}
            </button>
          </form>

          <p className="text-sm text-center text-ink-muted">
            Sudah punya akun?{' '}
            <Link
              href="/login"
              className="font-semibold text-accent hover:underline"
            >
              Masuk di sini
            </Link>
          </p>
        </div>

        <p className="text-center text-xs text-ink-muted">
          <Link href="/" className="hover:text-navy-deep transition-colors">
            &larr; Kembali ke Beranda
          </Link>
        </p>
      </div>
    </div>
  );
}
