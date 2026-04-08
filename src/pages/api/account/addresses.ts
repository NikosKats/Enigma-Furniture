import type { APIRoute } from 'astro';
import { getUserSupabase } from '../../../lib/supabase/server';

export const POST: APIRoute = async ({ request, cookies, redirect, locals }) => {
  const user = locals.user;
  if (!user) return redirect('/auth/login');

  const accessToken = cookies.get('sb-access-token')?.value;
  if (!accessToken) return redirect('/auth/login');

  const supabase = getUserSupabase(accessToken);
  const form = await request.formData();
  const action = form.get('action') as string;

  if (action === 'add') {
    const isDefault = form.get('isDefault') === 'on';

    if (isDefault) {
      await supabase.from('addresses').update({ is_default: false }).eq('user_id', user.id);
    }

    await supabase.from('addresses').insert({
      user_id: user.id,
      label: (form.get('label') as string) || null,
      full_name: form.get('fullName') as string,
      line1: form.get('line1') as string,
      line2: (form.get('line2') as string) || null,
      city: form.get('city') as string,
      postal_code: form.get('postalCode') as string,
      country: (form.get('country') as string) || 'GR',
      phone: (form.get('phone') as string) || null,
      is_default: isDefault,
    });
  } else if (action === 'delete') {
    const addressId = form.get('addressId') as string;
    await supabase.from('addresses').delete().eq('id', addressId).eq('user_id', user.id);
  }

  return redirect('/account/addresses?success=1');
};
