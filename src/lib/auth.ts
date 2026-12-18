import { cookies } from 'next/headers';
import { createSupabaseServerClient, isSupabaseConfigured } from './supabase/server';
import { DEMO_PROFILES, readDemoStore, persistDemoStore } from './demo-store';
import type { UserProfile } from './types';

export const DEMO_COOKIE_NAME = 'bizcraft_demo_role';

export function isDemoMode(): boolean {
  return !isSupabaseConfigured();
}

function isAdminEmail(email: string): boolean {
  const configured = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return configured.includes(email.toLowerCase());
}

export async function getCurrentUser(): Promise<UserProfile | null> {
  if (isDemoMode()) {
    const cookieStore = await cookies();
    const roleCookie = cookieStore.get(DEMO_COOKIE_NAME)?.value;
    if (roleCookie === 'admin') {
      return DEMO_PROFILES.admin;
    }
    if (roleCookie === 'student') {
      return DEMO_PROFILES.student;
    }
    if (roleCookie && roleCookie.startsWith('custom:')) {
      const email = roleCookie.slice('custom:'.length);
      const store = readDemoStore();
      let existing = store.profiles.find(
        (p) => p.email.toLowerCase() === email.toLowerCase()
      );
      if (!existing) {
        existing = {
          id: crypto.randomUUID(),
          email,
          fullName: email.split('@')[0] || '學習者',
          avatarUrl: null,
          role: isAdminEmail(email) ? 'admin' : 'student',
          createdAt: new Date().toISOString(),
        };
        store.profiles.push(existing);
        persistDemoStore(store);
      }
      return existing;
    }
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: existing } = await supabase
    .from('profiles')
    .select('id, email, full_name, avatar_url, role, created_at')
    .eq('id', user.id)
    .maybeSingle();

  if (existing) {
    return {
      id: existing.id as string,
      email: existing.email as string,
      fullName: (existing.full_name as string) || '學習者',
      avatarUrl: (existing.avatar_url as string | null) ?? null,
      role: existing.role === 'admin' ? 'admin' : 'student',
      createdAt: String(existing.created_at),
    };
  }

  const email = user.email || '';
  const fullName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    email.split('@')[0] ||
    '學習者';
  const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) ?? null;

  const { data: created } = await supabase
    .from('profiles')
    .insert({
      id: user.id,
      email,
      full_name: fullName,
      avatar_url: avatarUrl,
      role: 'student',
    })
    .select('id, email, full_name, avatar_url, role, created_at')
    .maybeSingle();

  return {
    id: (created?.id as string) ?? user.id,
    email: (created?.email as string) ?? email,
    fullName: (created?.full_name as string) ?? fullName,
    avatarUrl: (created?.avatar_url as string | null) ?? avatarUrl,
    role: created?.role === 'admin' ? 'admin' : 'student',
    createdAt: created?.created_at
      ? String(created.created_at)
      : new Date().toISOString(),
  };
}

export async function requireUser(): Promise<UserProfile> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHENTICATED');
  }
  return user;
}

export async function requireAdmin(): Promise<UserProfile> {
  const user = await requireUser();
  if (user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}
