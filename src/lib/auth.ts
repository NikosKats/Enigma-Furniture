import type { AstroCookies } from 'astro';
import { getUserSupabase } from './supabase/server';
import type { UserRole } from './supabase/types';

export interface SessionUser {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
}

export async function getSession(cookies: AstroCookies): Promise<SessionUser | null> {
  const accessToken = cookies.get('sb-access-token')?.value;
  if (!accessToken) return null;

  try {
    const supabase = getUserSupabase(accessToken);
    const { data: { user }, error } = await supabase.auth.getUser();
    if (error || !user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, role')
      .eq('id', user.id)
      .single();

    return {
      id: user.id,
      email: user.email!,
      full_name: profile?.full_name ?? null,
      role: (profile?.role as UserRole) ?? 'customer',
    };
  } catch {
    return null;
  }
}

export function requireAuth(user: SessionUser | null): SessionUser {
  if (!user) {
    throw new Response(null, {
      status: 302,
      headers: { Location: '/auth/login' },
    });
  }
  return user;
}

export function requireRole(user: SessionUser | null, roles: UserRole[]): SessionUser {
  const authed = requireAuth(user);
  if (!roles.includes(authed.role)) {
    throw new Response(null, {
      status: 302,
      headers: { Location: '/' },
    });
  }
  return authed;
}
