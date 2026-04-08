import type { APIRoute } from 'astro';
import Stripe from 'stripe';
import { getCartFromCookies, setCartCookie } from '../../lib/cart';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const stripeKey = import.meta.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return redirect('/cart?error=Payment not configured');
  }

  const stripe = new Stripe(stripeKey);
  const form = await request.formData();
  const items = getCartFromCookies(cookies);

  if (items.length === 0) return redirect('/cart');

  const email = form.get('email') as string;
  const fullName = form.get('fullName') as string;
  const line1 = form.get('line1') as string;
  const line2 = (form.get('line2') as string) || undefined;
  const city = form.get('city') as string;
  const postalCode = form.get('postalCode') as string;
  const country = form.get('country') as string;
  const phone = (form.get('phone') as string) || undefined;
  const customerNotes = (form.get('customerNotes') as string) || undefined;
  const userId = form.get('userId') as string;

  const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => ({
    price_data: {
      currency: 'eur',
      product_data: {
        name: item.name,
        ...(item.image ? { images: [item.image] } : {}),
      },
      unit_amount: Math.round(item.price * 100),
    },
    quantity: item.quantity,
  }));

  const origin = new URL(request.url).origin;

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: lineItems,
    customer_email: email,
    metadata: {
      userId,
      fullName,
      line1,
      line2: line2 ?? '',
      city,
      postalCode,
      country,
      phone: phone ?? '',
      customerNotes: customerNotes ?? '',
    },
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}&order={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/cart`,
  });

  if (session.url) {
    setCartCookie(cookies, []);
    return redirect(session.url);
  }

  return redirect('/cart?error=Unable to create checkout session');
};
