import type { APIRoute } from 'astro';
import { getCartFromCookies, setCartCookie, addToCart, removeFromCart, updateQuantity } from '../../lib/cart';

export const POST: APIRoute = async ({ request, cookies, redirect }) => {
  const form = await request.formData();
  const action = form.get('action') as string;
  let items = getCartFromCookies(cookies);

  switch (action) {
    case 'add': {
      const productId = form.get('productId') as string;
      const variantId = (form.get('variantId') as string) || undefined;
      const name = form.get('name') as string;
      const price = parseFloat(form.get('price') as string);
      const quantity = parseInt(form.get('quantity') as string) || 1;
      const image = (form.get('image') as string) || undefined;
      const variantName = (form.get('variantName') as string) || undefined;

      if (!productId || !name || isNaN(price)) {
        return redirect('/cart');
      }

      items = addToCart(items, { productId, variantId, name, price, quantity, image, variantName });
      break;
    }
    case 'remove': {
      const productId = form.get('productId') as string;
      const variantId = (form.get('variantId') as string) || undefined;
      items = removeFromCart(items, productId, variantId);
      break;
    }
    case 'update': {
      const productId = form.get('productId') as string;
      const variantId = (form.get('variantId') as string) || undefined;
      const quantity = parseInt(form.get('quantity') as string);
      items = updateQuantity(items, productId, quantity, variantId);
      break;
    }
    case 'clear':
      items = [];
      break;
  }

  setCartCookie(cookies, items);
  const referer = request.headers.get('referer') ?? '/cart';
  return redirect(referer);
};
