import { cookies } from 'next/headers';
import { eq } from 'drizzle-orm';
import { createSupabaseServerClient, isSupabaseConfigured } from './supabase/server';
import { getDb, isDatabaseConfigured } from '@/db';
import { profiles } from '@/db/schema';
import { DEMO_PROFILES, readDemoStore, persistDemoStore } from './demo-store';
import type { UserProfile } from './types';

export const DEMO_COOKIE_NAME = 'bizcraft_demo_role';

export function isDemoMode(): boolean {
  return !isSupabaseConfigured() || !isDatabaseConfigured();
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
    // Check custom demo email login
    if (roleCookie && roleCookie.startsWith('custom:')) {
      const email = roleCookie.slice('custom:'.length);
      const store = readDemoStore();
      let existing = store.profiles.find((p) => p.email.toLowerCase() === email.toLowerCase());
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

  const db = getDb();
  const [existing] = await db
    .select()
    .from(profiles)
    .where(eq(profiles.id, user.id))
    .limit(1);

  if (existing) {
    // Auto-promote if email is in ADMIN_EMAILS
    if (existing.role !== 'admin' && user.email && isAdminEmail(user.email)) {
      await db
        .update(profiles)
        .set({ role: 'admin' })
        .where(eq(profiles.id, user.id));
      return {
        id: existing.id,
        email: existing.email,
        fullName: existing.fullName,
        avatarUrl: existing.avatarUrl,
        role: 'admin',
        createdAt: existing.createdAt.toISOString(),
      };
    }

    return {
      id: existing.id,
      email: existing.email,
      fullName: existing.fullName,
      avatarUrl: existing.avatarUrl,
      role: existing.role === 'admin' ? 'admin' : 'student',
      createdAt: existing.createdAt.toISOString(),
    };
  }

  const email = user.email || '';
  const role = email && isAdminEmail(email) ? 'admin' : 'student';
  const fullName =
    (user.user_metadata?.full_name as string | undefined) ||
    (user.user_metadata?.name as string | undefined) ||
    email.split('@')[0] ||
    '學習者';
  const avatarUrl = (user.user_metadata?.avatar_url as string | undefined) ?? null;

  const [created] = await db
    .insert(profiles)
    .values({
      id: user.id,
      email,
      fullName,
      avatarUrl,
      role,
    })
    .onConflictDoNothing()
    .returning();

  return {
    id: created?.id ?? user.id,
    email: created?.email ?? email,
    fullName: created?.fullName ?? fullName,
    avatarUrl: created?.avatarUrl ?? avatarUrl,
    role: (created?.role as 'student' | 'admin') ?? role,
    createdAt: (created?.createdAt ?? new Date()).toISOString(),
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
