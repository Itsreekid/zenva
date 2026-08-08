import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const rows = await sql`
      SELECT p.*, json_build_object('id', c.id, 'name', c.name) AS categories
      FROM products p LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ${id} LIMIT 1
    `;
    if (!rows?.length) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json({ data: rows[0] });
  } catch (err) {
    console.error('[GET /api/products/:id] Error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const b = await req.json();
    const rows = await sql`
      UPDATE products SET
        title = ${b.title}, price = ${b.price}, final_price = ${b.final_price ?? null},
        cost_price = ${b.cost_price ?? null}, stock = ${b.stock ?? 0},
        discount = ${b.discount ?? null}, description = ${b.description ?? null},
        image_url = ${b.image_url ?? null}, gender = ${b.gender ?? 'unisex'},
        category_id = ${b.category_id ?? null}, badge = ${b.badge ?? null},
        features = ${b.features ?? null}, rating = ${b.rating ?? null},
        review_count = ${b.review_count ?? null},
        specs = ${b.specs ? JSON.stringify(b.specs) : null},
        color_options = ${b.color_options ? JSON.stringify(b.color_options) : null},
        quantity_breaks = ${b.quantity_breaks ? JSON.stringify(b.quantity_breaks) : null},
        is_active = ${b.is_active ?? true},
        allow_unlimited_stock = ${b.allow_unlimited_stock ?? false}
      WHERE id = ${id} RETURNING *
    `;
    return NextResponse.json({ data: rows[0] });
  } catch (err) {
    console.error('[PATCH /api/products/:id] Error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}

import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getR2Client } from '@/lib/r2';

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    
    // Fetch product and its gallery images to get the URLs
    const [product] = await sql`SELECT image_url FROM products WHERE id = ${id}`;
    const gallery = await sql`SELECT image_url FROM product_images WHERE product_id = ${id}`;
    
    const r2PublicUrl = (process.env.R2_PUBLIC_URL ?? 'https://pub-96ecbfcde03642529999eddf062d31f5.r2.dev').replace(/\/$/, '');
    const bucket = process.env.R2_BUCKET_NAME ?? 'nyvara';
    
    const urlsToDelete = [];
    if (product && product.image_url) urlsToDelete.push(product.image_url);
    for (const img of gallery) {
      if (img.image_url) urlsToDelete.push(img.image_url);
    }
    
    // Delete images from Cloudflare R2
    for (const url of urlsToDelete) {
      if (url.startsWith(r2PublicUrl)) {
        try {
          const key = decodeURIComponent(url.replace(`${r2PublicUrl}/`, ''));
          const command = new DeleteObjectCommand({
            Bucket: bucket,
            Key: key,
          });
          await getR2Client().send(command);
        } catch (s3Err) {
          console.error(`Failed to delete S3 object for url ${url}:`, s3Err);
        }
      }
    }
    
    // The database deletion will automatically cascade and delete product_images rows if the foreign key is set up with ON DELETE CASCADE.
    // Otherwise, we should delete them explicitly. Let's do it explicitly to be safe.
    await sql`DELETE FROM product_images WHERE product_id = ${id}`;
    await sql`DELETE FROM products WHERE id = ${id}`;
    
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('[DELETE /api/products/:id] Error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}