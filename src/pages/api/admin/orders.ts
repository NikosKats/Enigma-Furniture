import type { APIRoute } from 'astro';
import { getServerSupabase } from '../../../lib/supabase/server';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const user = locals.user;
  if (!user || !['admin', 'employee'].includes(user.role)) {
    return redirect('/');
  }

  const supabase = getServerSupabase();
  const form = await request.formData();
  const action = form.get('action') as string;
  const orderId = form.get('orderId') as string;

  if (action === 'update-status') {
    const status = form.get('status') as string;
    const trackingNumber = (form.get('trackingNumber') as string) || null;
    const carrier = (form.get('carrier') as string) || null;
    const trackingUrl = (form.get('trackingUrl') as string) || null;
    const note = (form.get('note') as string) || null;

    await supabase.from('orders').update({
      status,
      tracking_number: trackingNumber,
      carrier,
      tracking_url: trackingUrl,
      notes: note,
    }).eq('id', orderId);

    // Log status change with user attribution
    if (note) {
      await supabase.from('order_status_history').update({ note, changed_by: user.id })
        .eq('order_id', orderId)
        .order('created_at', { ascending: false })
        .limit(1);
    }
  }

  return redirect(`/admin/orders/${orderId}?success=1`);
};
