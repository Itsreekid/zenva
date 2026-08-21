import { NextRequest, NextResponse } from 'next/server';

const MEDAYN_BASE = 'https://medayndelivery.com/api/v1';
const MEDAYN_TOKEN = process.env.MEDAYN_API_TOKEN || "zenva-CHS8QHJ119A5IQMQV9LEDJLP7ELZCBMC";

/** Valid Tunisian cities accepted by Medayn API */
export const MEDAYN_CITIES = [
  'Ariana', 'Beja', 'Ben Arous', 'Bizerte', 'Gabes', 'Jendouba', 
  'Kairouan', 'Kasserine', 'Kebili', 'LE Kef', 'Mahdia', 'Mannouba', 
  'Medenine', 'Monastir', 'Nabeul', 'Sfax', 'Sidi Bouzid', 'Siliana', 
  'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
] as const;

export type MedaynCity = typeof MEDAYN_CITIES[number];

/** Try to match a free-text city to a valid Medayn city */
export function matchCity(input: string): MedaynCity {
  const normalized = (input || '').trim().toLowerCase();
  
  if (normalized.includes('kef')) return 'LE Kef';
  if (normalized.includes('manouba') || normalized.includes('mannouba')) return 'Mannouba';
  if (normalized.includes('beja') || normalized.includes('béja')) return 'Beja';
  
  const match = MEDAYN_CITIES.find(c => c.toLowerCase() === normalized);
  if (match) return match;
  
  const partial = MEDAYN_CITIES.find(c => c.toLowerCase().includes(normalized) || normalized.includes(c.toLowerCase()));
  return partial ?? 'Tunis';
}

// ─── POST /api/medayn/orders ─────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Format items array into a clean string like "1x Product A, 2x Product B"
    const formattedContent = Array.isArray(body.items) && body.items.length > 0
      ? body.items.map((item: any) => `${item.quantity}x ${item.name || item.product_title}`).join(', ')
      : "Lunettes de soleil";

    const formData = new FormData();
    formData.append('token', MEDAYN_TOKEN);
    formData.append('nom', body.customer_name || 'Client');
    formData.append('gouvernerat', matchCity(body.city));
    formData.append('ville', body.city || "Centre");
    formData.append('adresse', body.address || "A domicile");
    formData.append('tel', body.phone || "");
    formData.append('designation', formattedContent.slice(0, 255));
    formData.append('prix', String(body.total_price || 0));
    formData.append('nb_article', String(body.quantity || 1));
    formData.append('msg', (body.note || body.order_id || "").slice(0, 255));
    formData.append('echange', '0');
    formData.append('article', '');
    formData.append('nb_echange', '0');
    formData.append('ouvrir', '1'); // Oui
    formData.append('fragile', '1'); // Oui
    formData.append('type_colis', '1'); // Petit

    const res = await fetch(`${MEDAYN_BASE}/post.php`, {
      method: 'POST',
      body: formData,
    });

    const text = await res.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch (e) {
      console.error('[Medayn] Invalid JSON from create order:', text);
      return NextResponse.json({ ok: false, error: text }, { status: 500 });
    }

    if (data.status === 1 || data.status === "1") {
      let lien = data.lien || "";
      // Fix potential formatting issues from the API e.g., ":"https://..."
      if (lien.startsWith(":")) lien = lien.slice(1);
      if (lien.startsWith('"')) lien = lien.slice(1);
      if (lien.endsWith('"')) lien = lien.slice(0, -1);
      
      return NextResponse.json({ 
        ok: true, 
        data: { 
          barcode: data.status_message, 
          labelUrl: lien, 
          labelPdfUrl: lien, 
          status: "En attente" 
        } 
      });
    } else {
      console.error('[Medayn] Create order error response:', data);
      return NextResponse.json({ ok: false, error: data }, { status: 400 });
    }
  } catch (err) {
    console.error('[Medayn] Unexpected error:', err);
    return NextResponse.json({ ok: false, error: 'Internal server error' }, { status: 500 });
  }
}
