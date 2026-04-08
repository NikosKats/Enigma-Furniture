import type { APIRoute } from 'astro';
import { getUserSupabase } from '../../../lib/supabase/server';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const user = locals.user;
  if (!user) return redirect('/auth/login');

  const accessToken = cookies.get('sb-access-token')?.value;
  if (!accessToken) return redirect('/auth/login');

  const form = await request.formData();
  const fullName = form.get('fullName') as string;

  const supabase = getUserSupabase(accessToken);
  await supabase.from('profiles').update({ full_name: fullName }).eq('id', user.id);

  return redirect('/account/profile?success=1');
};
