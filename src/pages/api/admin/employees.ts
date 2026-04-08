import type { APIRoute } from 'astro';
import { getServerSupabase } from '../../../lib/supabase/server';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const user = locals.user;
  if (!user || user.role !== 'admin') {
    return redirect('/');
  }

  const supabase = getServerSupabase();
  const form = await request.formData();
  const action = form.get('action') as string;

  if (action === 'invite') {
    const email = form.get('email') as string;
    const role = form.get('role') as string;

    // Invite user via Supabase auth
    const { data, error } = await supabase.auth.admin.inviteUserByEmail(email, {
      data: { role },
    });

    if (error) {
      return redirect(`/admin/employees?error=${encodeURIComponent(error.message)}`);
    }

    // Set role on the profile (will be created by trigger)
    if (data.user) {
      await supabase.from('profiles').update({ role }).eq('id', data.user.id);
    }

    return redirect('/admin/employees?success=Invite sent successfully');
  }

  if (action === 'update-role') {
    const userId = form.get('userId') as string;
    const role = form.get('role') as string;

    if (!['admin', 'employee'].includes(role)) {
      return redirect('/admin/employees?error=Invalid role');
    }

    await supabase.from('profiles').update({ role }).eq('id', userId);
    return redirect('/admin/employees?success=Role updated');
  }

  if (action === 'remove') {
    const userId = form.get('userId') as string;
    // Demote to customer rather than deleting the account
    await supabase.from('profiles').update({ role: 'customer' }).eq('id', userId);
    return redirect('/admin/employees?success=Employee removed');
  }

  return redirect('/admin/employees');
};
