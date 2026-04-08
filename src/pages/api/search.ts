import type { APIRoute } from 'astro';
import { getServerSupabase } from '../../lib/supabase/server';

export const GET: APIRoute = async ({ url }) => {
  const query = url.searchParams.get('q')?.trim();
  if (!query || query.length < 2) {
    return new Response(JSON.stringify([]), { headers: { 'Content-Type': 'application/json' } });
  }

  const supabase = getServerSupabase();

  const { data: products } = await supabase
    .from('products')
    .select('id, name, slug, price, short_description')
    .eq('status', 'active')
    .ilike('name', `%${query}%`)
    .limit(10);

  return new Response(JSON.stringify(products ?? []), {
    headers: { 'Content-Type': 'application/json' },
  });
};
