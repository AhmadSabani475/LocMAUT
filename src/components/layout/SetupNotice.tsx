import { Database, KeyRound, Terminal } from 'lucide-react';

export function SetupNotice({ error }: { error?: string }) {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6">
      <div className="card-elevated max-w-2xl w-full p-8 flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-accent-tint text-accent flex items-center justify-center shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-navy-deep">
              Konfigurasi Supabase Diperlukan
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              LocMAUT Purwakarta sudah siap dijalankan, namun koneksi database Supabase
              belum dikonfigurasi atau skema tabel belum dibuat.
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <ol className="flex flex-col gap-4 text-sm text-ink-subtle">
          <li className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-outline">
            <KeyRound className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-deep">
                1. Buat file <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 rounded">.env.local</code>
              </p>
              <p className="mt-1 text-ink-muted">
                Salin <code className="font-mono text-xs">.env.example</code> menjadi{' '}
                <code className="font-mono text-xs">.env.local</code> lalu isi{' '}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_URL</code> dan{' '}
                <code className="font-mono text-xs">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> dari
                Supabase Dashboard &rarr; Project Settings &rarr; API.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-outline">
            <Terminal className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-deep">
                2. Jalankan Skema SQL di Supabase
              </p>
              <p className="mt-1 text-ink-muted">
                Buka <strong>SQL Editor</strong> di Supabase Dashboard, salin seluruh isi file{' '}
                <code className="font-mono text-xs bg-surface-subtle px-1.5 py-0.5 rounded">supabase/schema.sql</code>, lalu klik <strong>Run</strong>.
              </p>
            </div>
          </li>
          <li className="flex items-start gap-3 p-4 rounded-xl bg-surface border border-outline">
            <Database className="w-5 h-5 text-accent shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-navy-deep">
                3. Matikan Confirm Email (Opsional untuk Demo)
              </p>
              <p className="mt-1 text-ink-muted">
                Di Supabase Dashboard &rarr; Authentication &rarr; Providers &rarr; Email, matikan{' '}
                <strong>Confirm email</strong> agar pendaftaran langsung masuk ke dashboard.
              </p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  );
}
