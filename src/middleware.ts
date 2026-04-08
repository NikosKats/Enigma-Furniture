import { defineMiddleware } from 'astro:middleware';
import { getSession } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const { pathname } = context.url;

  // Parse session for all requests
  const user = await getSession(context.cookies);
  context.locals.user = user;

  // Protect account routes
  if (pathname.startsWith('/account') && !user) {
    return context.redirect('/auth/login?redirect=' + encodeURIComponent(pathname));
  }

  // Protect admin routes
  if (pathname.startsWith('/admin')) {
    if (!user) {
      return context.redirect('/auth/login?redirect=' + encodeURIComponent(pathname));
    }
    if (!['admin', 'employee'].includes(user.role)) {
      return context.redirect('/');
    }
  }

  // Protect checkout
  if (pathname.startsWith('/checkout') && !user) {
    return context.redirect('/auth/login?redirect=/checkout');
  }

  return next();
});
