import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { getServerSupabase } from '../../../lib/supabase/server';

export const POST: APIRoute = async ({ request }) => {
  const stripeKey = import.meta.env.STRIPE_SECRET_KEY;
  const webhookSecret = import.meta.env.STRIPE_WEBHOOK_SECRET;

  if (!stripeKey || !webhookSecret) {
    return new Response('Webhook not configured', { status: 500 });
  }

  const stripe = new Stripe(stripeKey);
  const body = await request.text();
  const signature = request.headers.get('stripe-signature');

  if (!signature) {
    return new Response('Missing signature', { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch {
    return new Response('Invalid signature', { status: 400 });
  }

  const supabase = getServerSupabase();

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;
    const meta = session.metadata ?? {};

    // Create the order
    const { data: order, error } = await supabase.from('orders').insert({
      user_id: meta.userId || null,
      email: session.customer_email ?? '',
      status: 'paid',
      subtotal: (session.amount_total ?? 0) / 100,
      total: (session.amount_total ?? 0) / 100,
      shipping_name: meta.fullName ?? '',
      shipping_line1: meta.line1 ?? '',
      shipping_line2: meta.line2 || null,
      shipping_city: meta.city ?? '',
      shipping_postal: meta.postalCode ?? '',
      shipping_country: meta.country ?? 'GR',
      shipping_phone: meta.phone || null,
      customer_notes: meta.customerNotes || null,
      payment_provider: 'stripe',
      payment_intent_id: session.payment_intent as string,
      payment_status: session.payment_status,
    }).select().single();

    if (error || !order) {
      console.error('Order creation failed:', error);
      return new Response('Order creation failed', { status: 500 });
    }

    // Retrieve line items from Stripe to create order_items
    const lineItems = await stripe.checkout.sessions.listLineItems(session.id);
    for (const item of lineItems.data) {
      await supabase.from('order_items').insert({
        order_id: order.id,
        product_name: item.description ?? 'Product',
        quantity: item.quantity ?? 1,
        unit_price: (item.price?.unit_amount ?? 0) / 100,
        total_price: (item.amount_total ?? 0) / 100,
      });
    }
  }

  return new Response('OK', { status: 200 });
};
