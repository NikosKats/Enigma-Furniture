import type { APIRoute } from 'astro';
import { getServerSupabase } from '../../../lib/supabase/server';
import { slugify } from '../../../lib/utils';

export const POST: APIRoute = async ({ request, redirect, locals }) => {
  const user = locals.user;
  if (!user || !['admin', 'employee'].includes(user.role)) {
    return redirect('/');
  }

  const supabase = getServerSupabase();
  const form = await request.formData();
  const action = form.get('action') as string;

  const parseProduct = () => {
    const name = form.get('name') as string;
    const materials = (form.get('materials') as string)?.split(',').map(s => s.trim()).filter(Boolean) ?? [];
    const tags = (form.get('tags') as string)?.split(',').map(s => s.trim()).filter(Boolean) ?? [];

    const dimLength = parseFloat(form.get('dimLength') as string);
    const dimWidth = parseFloat(form.get('dimWidth') as string);
    const dimHeight = parseFloat(form.get('dimHeight') as string);
    const dimensions = (!isNaN(dimLength) && !isNaN(dimWidth) && !isNaN(dimHeight))
      ? { length: dimLength, width: dimWidth, height: dimHeight }
      : null;

    return {
      name,
      slug: slugify(name),
      description: (form.get('description') as string) || null,
      short_description: (form.get('shortDescription') as string) || null,
      price: parseFloat(form.get('price') as string),
      compare_at_price: parseFloat(form.get('compareAtPrice') as string) || null,
      cost_price: parseFloat(form.get('costPrice') as string) || null,
      sku: (form.get('sku') as string) || null,
      category_id: (form.get('categoryId') as string) || null,
      status: (form.get('status') as string) || 'draft',
      is_featured: form.get('isFeatured') === 'on',
      materials: materials.length > 0 ? materials : null,
      tags: tags.length > 0 ? tags : null,
      weight_kg: parseFloat(form.get('weightKg') as string) || null,
      dimensions_cm: dimensions,
      seo_title: (form.get('seoTitle') as string) || null,
      seo_description: (form.get('seoDescription') as string) || null,
    };
  };

  if (action === 'create') {
    const productData = parseProduct();
    const stockQuantity = parseInt(form.get('stockQuantity') as string) || 0;

    const { data: product, error } = await supabase.from('products').insert(productData).select().single();

    if (error || !product) {
      return redirect('/admin/products/new?error=Failed to create product');
    }

    // Create inventory record
    await supabase.from('inventory').insert({
      product_id: product.id,
      quantity: stockQuantity,
    });

    return redirect(`/admin/products/${product.id}?success=1`);
  }

  if (action === 'update') {
    const productId = form.get('productId') as string;
    const productData = parseProduct();
    const stockQuantity = parseInt(form.get('stockQuantity') as string) || 0;

    await supabase.from('products').update(productData).eq('id', productId);

    // Upsert inventory
    const { data: existing } = await supabase.from('inventory')
      .select('id').eq('product_id', productId).is('variant_id', null).single();

    if (existing) {
      await supabase.from('inventory').update({ quantity: stockQuantity }).eq('id', existing.id);
    } else {
      await supabase.from('inventory').insert({ product_id: productId, quantity: stockQuantity });
    }

    return redirect(`/admin/products/${productId}?success=1`);
  }

  if (action === 'delete') {
    const productId = form.get('productId') as string;
    await supabase.from('products').delete().eq('id', productId);
    return redirect('/admin/products');
  }

  return redirect('/admin/products');
};
