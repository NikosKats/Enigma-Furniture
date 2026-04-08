import type { APIRoute } from 'astro';
import { createClient } from '@supabase/supabase-js';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const email = form.get('email') as string;
  const password = form.get('password') as string;
  const confirmPassword = form.get('confirmPassword') as string;
  const fullName = form.get('fullName') as string;
  const redirectTo = (form.get('redirect') as string) || '/account';

  if (!email || !password || !fullName) {
    return redirect(`/auth/register?error=${encodeURIComponent('All fields are required')}`);
  }

  if (password !== confirmPassword) {
    return redirect(`/auth/register?error=${encodeURIComponent('Passwords do not match')}`);
  }

  if (password.length < 8) {
    return redirect(`/auth/register?error=${encodeURIComponent('Password must be at least 8 characters')}`);
  }

  const supabase = createClient(
    import.meta.env.PUBLIC_SUPABASE_URL,
    import.meta.env.PUBLIC_SUPABASE_ANON_KEY
  );

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
    },
  });

  if (error) {
    return redirect(`/auth/register?error=${encodeURIComponent(error.message)}`);
  }

  if (data.session) {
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
  }

  // Email confirmation required
  return redirect('/auth/login?error=' + encodeURIComponent('Check your email to confirm your account'));
};
