# Enigma Furniture

Premium furniture e-commerce platform built with Astro.js, Supabase, and Cloudflare.

## Tech Stack

- **Frontend:** Astro.js (SSR + Static hybrid) with Preact islands
- **Styling:** Tailwind CSS v4
- **Backend:** Supabase (PostgreSQL, Auth, Realtime, Storage)
- **Payments:** Stripe Checkout
- **Email:** Resend
- **Deployment:** Cloudflare Pages

## Features

### Customer
- Browse products by category with search and filters
- Product detail pages with image gallery, variants, and reviews
- Shopping cart (cookie-based for guests, DB-based for logged-in users)
- Stripe Checkout payment flow
- Account management (profile, addresses, order history)
- Order tracking with status timeline
- Email notifications (order confirmed, shipped, delivered)

### Admin
- Dashboard with real-time stats (today's orders, revenue, pending orders)
- Order management with status updates and tracking
- Product CRUD with categories, variants, and inventory
- Employee management (invite, promote, demote, remove)
- Analytics (revenue, top products, orders by status)
- Real-time notifications via Supabase Realtime
- Low stock alerts

## Getting Started

### Prerequisites
- Node.js >= 22
- Supabase CLI
- Stripe CLI (for webhook testing)

### Setup

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Fill in your Supabase and Stripe credentials

# Start local Supabase
npx supabase start

# Run database migrations
npx supabase db push

# Start dev server
npm run dev
```

### Database Setup

Run the migrations in `supabase/migrations/` to create the full schema including:
- 14 tables with indexes and constraints
- Row Level Security policies
- Database triggers (auto-create profile, order number generation, status history logging, low stock alerts)

### Environment Variables

| Variable | Description |
|----------|-------------|
| `PUBLIC_SUPABASE_URL` | Supabase project URL |
| `PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (server-side only) |
| `STRIPE_SECRET_KEY` | Stripe secret key |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret |
| `RESEND_API_KEY` | Resend API key for emails |

## Project Structure

```
src/
├── components/       # UI components (common, product, cart, checkout, auth, account, admin)
├── layouts/          # BaseLayout, ShopLayout, AdminLayout
├── lib/              # Shared utilities (supabase clients, auth, cart, utils)
├── middleware.ts     # Auth session parsing + route protection
├── pages/
│   ├── api/          # Server endpoints (cart, checkout, webhooks, auth, admin)
│   ├── admin/        # Admin dashboard, orders, products, employees, settings, analytics
│   ├── account/      # Customer account, orders, profile, addresses
│   ├── auth/         # Login, register, forgot password, OAuth callback
│   ├── products/     # Product listing and detail pages
│   ├── categories/   # Category pages
│   ├── checkout/     # Checkout flow and success page
│   └── cart.astro    # Shopping cart page
└── styles/           # Global CSS with Tailwind

supabase/
├── migrations/       # SQL migrations (schema + RLS policies)
└── functions/        # Edge Functions (email, inventory checks)
```

## Deployment

Deploy to Cloudflare Pages:

```bash
npm run build
npx wrangler pages deploy dist
```

Set environment variables in Cloudflare Pages dashboard.

## License

Private - All rights reserved.
