import { NextResponse } from 'next/server';
import { sql } from '@/lib/db';

export async function GET() {
  try {
    const result = await sql`SELECT * FROM promo_settings ORDER BY id ASC LIMIT 1`;
    if (result.length === 0) {
      return NextResponse.json({
        id: 1,
        is_active: false,
        promo_text: "offre 2 en 1",
        end_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
      });
    }
    return NextResponse.json(result[0]);
  } catch (error) {
    console.error('Error fetching promo settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { is_active, promo_text, end_time } = body;

    const existing = await sql`SELECT id FROM promo_settings LIMIT 1`;
    
    if (existing.length === 0) {
      const result = await sql`
        INSERT INTO promo_settings (is_active, promo_text, end_time)
        VALUES (${is_active}, ${promo_text}, ${end_time})
        RETURNING *
      `;
      return NextResponse.json(result[0]);
    } else {
      const id = existing[0].id;
      const result = await sql`
        UPDATE promo_settings 
        SET is_active = ${is_active}, promo_text = ${promo_text}, end_time = ${end_time}
        WHERE id = ${id}
        RETURNING *
      `;
      return NextResponse.json(result[0]);
    }
  } catch (error) {
    console.error('Error updating promo settings:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
