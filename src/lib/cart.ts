import type { AstroCookies } from 'astro';

export interface CartItem {
  productId: string;
  variantId?: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  variantName?: string;
}

const CART_COOKIE = 'enf-cart';
const CART_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function getCartFromCookies(cookies: AstroCookies): CartItem[] {
  const raw = cookies.get(CART_COOKIE)?.value;
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function setCartCookie(cookies: AstroCookies, items: CartItem[]): void {
  cookies.set(CART_COOKIE, JSON.stringify(items), {
    path: '/',
    maxAge: CART_MAX_AGE,
    httpOnly: true,
    sameSite: 'lax',
    secure: true,
  });
}

export function addToCart(items: CartItem[], newItem: CartItem): CartItem[] {
  const existing = items.find(
    (i) => i.productId === newItem.productId && i.variantId === newItem.variantId
  );
  if (existing) {
    existing.quantity += newItem.quantity;
    return [...items];
  }
  return [...items, newItem];
}

export function removeFromCart(items: CartItem[], productId: string, variantId?: string): CartItem[] {
  return items.filter(
    (i) => !(i.productId === productId && i.variantId === variantId)
  );
}

export function updateQuantity(items: CartItem[], productId: string, quantity: number, variantId?: string): CartItem[] {
  return items.map((i) => {
    if (i.productId === productId && i.variantId === variantId) {
      return { ...i, quantity: Math.max(1, quantity) };
    }
    return i;
  });
}

export function getCartTotal(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.price * i.quantity, 0);
}

export function getCartCount(items: CartItem[]): number {
  return items.reduce((sum, i) => sum + i.quantity, 0);
}
