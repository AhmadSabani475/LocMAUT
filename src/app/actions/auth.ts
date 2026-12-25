'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/server';

export interface AuthActionState {
  error?: string;
  success?: string;
}

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid.'),
  password: z.string().min(6, 'Password minimal 6 karakter.'),
});

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Nama lengkap minimal 2 karakter.').max(80),
    email: z.string().email('Format email tidak valid.'),
    password: z.string().min(6, 'Password minimal 6 karakter.'),
    confirmPassword: z.string().min(6, 'Konfirmasi password wajib diisi.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Konfirmasi password tidak cocok.',
    path: ['confirmPassword'],
  });

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        'Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.',
    };
  }

  const parsed = loginSchema.safeParse({
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.message.toLowerCase().includes('invalid login credentials')) {
      return { error: 'Email atau password salah. Silakan coba lagi.' };
    }
    if (error.message.toLowerCase().includes('email not confirmed')) {
      return {
        error:
          'Email belum dikonfirmasi. Cek inbox email Anda atau matikan "Confirm email" di Dashboard Supabase Auth.',
      };
    }
    return { error: error.message };
  }

  redirect('/dashboard');
}

export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return {
      error:
        'Supabase belum dikonfigurasi. Isi NEXT_PUBLIC_SUPABASE_URL & NEXT_PUBLIC_SUPABASE_ANON_KEY di .env.local.',
    };
  }

  const parsed = registerSchema.safeParse({
    fullName: String(formData.get('fullName') ?? '').trim(),
    email: String(formData.get('email') ?? '').trim(),
    password: String(formData.get('password') ?? ''),
    confirmPassword: String(formData.get('confirmPassword') ?? ''),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? 'Input tidak valid.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    if (error.message.toLowerCase().includes('already registered')) {
      return { error: 'Email ini sudah terdaftar. Silakan langsung masuk.' };
    }
    return { error: error.message };
  }

  // If Supabase auto-confirms (Confirm Email disabled), session exists immediately
  if (data.session) {
    redirect('/dashboard');
  }

  return {
    success:
      'Akun berhasil dibuat! Cek email Anda untuk konfirmasi, atau matikan "Confirm email" di Supabase Auth lalu langsung login.',
  };
}

export async function logoutAction(): Promise<void> {
  if (!isSupabaseConfigured()) {
    redirect('/');
  }
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/');
}
