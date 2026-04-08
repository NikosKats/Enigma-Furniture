import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const email = form.get('email') as string;
  const password = form.get('password') as string;
  const redirectTo = (form.get('redirect') as string) || '/account';

  if (!email || !password) {
    return redirect(`/auth/login?error=${encodeURIComponent('Email and password are required')}`);
  }

  const supabase = createClient(
    import.meta.env.PUBLIC_SUPABASE_URL,
    import.meta.env.PUBLIC_SUPABASE_ANON_KEY
  );

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data.session) {
    return redirect(`/auth/login?error=${encodeURIComponent(error?.message ?? 'Login failed')}`);
  }

  cookies.set('sb-access-token', data.session.access_token, {
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
  });
  cookies.set('sb-refresh-token', data.session.refresh_token, {
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
  });

  return redirect(redirectTo);
};
