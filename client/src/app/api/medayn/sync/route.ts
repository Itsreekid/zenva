import { NextRequest, NextResponse } from 'next/server';
import { sql } from '@/lib/db';

const MEDAYN_BASE = 'https://medayndelivery.com/api/v1';
const MEDAYN_TRACKING_TOKEN = process.env.MEDAYN_TRACKING_TOKEN || "zenva-etat-CHS8QHJ119A5IQMQV9LEDJLP7ELZCBMC";
const TERMINAL_CALL_STATUSES = new Set(['delivered', 'returned']);

function resolveCallStatus(rawMedaynStatus: string, currentCallStatus: string | null): string {
  const status = rawMedaynStatus?.trim();
  const current = currentCallStatus || 'pending';
  let terminalOutcome: 'delivered' | 'returned' | null = null;
  
  if (['Livrer', 'Livrer paye'].includes(status)) {
    terminalOutcome = 'delivered';
  } else if (['Retour expediteur', 'Supprime', 'Rtn definitif', 'Retour recu', 'Rtn client/agence', 'Rtn depot'].includes(status)) {
    terminalOutcome = 'returned';
  }

  const isManualCallCenterState = ['pending', 'attempt_1', 'attempt_2', 'rejected'].includes(current);
  if (isManualCallCenterState) return terminalOutcome ? terminalOutcome : current;
  
  if (current === 'confirmed' || current === 'packed') {
    if (terminalOutcome) return terminalOutcome;
    if (['En cours', 'Au magasin', 'A enlever', 'Enleve', 'A verifier', 'Echange', 'Non Recu', 'Retour paye'].includes(status)) return 'packed';
    return current;
  }
  return terminalOutcome ? terminalOutcome : current;
}

export async function POST(req: NextRequest) {
  try {
    const rawOrders = await sql`
      SELECT id, cosmos_barcode, call_status, cosmos_status, last_synced_at
      FROM orders WHERE cosmos_barcode IS NOT NULL`;

    if (!rawOrders?.length) return NextResponse.json({ ok: true, message: 'No shipments found.', updatedCount: 0 });

    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const ordersToSync = (rawOrders as any[]).filter(o => {
      const barcode = o.cosmos_barcode?.trim();
      if (!barcode) return false;
      if (TERMINAL_CALL_STATUSES.has(o.call_status ?? '')) return false;
      // if (o.last_synced_at && new Date(o.last_synced_at) > twelveHoursAgo) return false;
      return true;
    });

    if (!ordersToSync.length) {
      return NextResponse.json({ ok: true, message: 'All shipments are terminal or recently cached.', updatedCount: 0 });
    }

    const currentISOTime = new Date().toISOString();
    let updatedCount = 0;

    // Fetch tracking info in parallel, Medayn handles tracking per code
    const fetchPromises = ordersToSync.map(async (entry) => {
      const formData = new FormData();
      formData.append('token', MEDAYN_TRACKING_TOKEN);
      formData.append('code', entry.cosmos_barcode);

      try {
        const res = await fetch(`${MEDAYN_BASE}/etat.php`, {
          method: 'POST',
          body: formData,
        });
        
        const text = await res.text();
        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error(`[Medayn Sync] Invalid JSON for ${entry.cosmos_barcode}:`, text);
          return null;
        }

        if (data.status === 1 || data.status === "1") {
          const medaynStatus = data.etat;
          if (medaynStatus) {
            const newCallStatus = resolveCallStatus(medaynStatus, entry.call_status);
            
            // Only update if something changed to reduce db writes
            if (medaynStatus !== entry.cosmos_status || newCallStatus !== entry.call_status) {
              await sql`
                UPDATE orders SET
                  cosmos_status = ${medaynStatus},
                  call_status = ${newCallStatus},
                  last_synced_at = ${currentISOTime}
                WHERE id = ${entry.id}::uuid`;
              return true;
            } else {
              // Update last_synced_at even if status hasn't changed
              await sql`
                UPDATE orders SET last_synced_at = ${currentISOTime}
                WHERE id = ${entry.id}::uuid`;
            }
          }
        }
      } catch (err) {
        console.error(`[Medayn Sync] Error fetching for ${entry.cosmos_barcode}:`, err);
      }
      return false;
    });

    const results = await Promise.all(fetchPromises);
    updatedCount = results.filter(Boolean).length;

    return NextResponse.json({ ok: true, updatedCount });
  } catch (err: any) {
    console.error('[Medayn Sync] Unexpected error:', err);
    return NextResponse.json({ ok: false, error: err.message || 'Internal server error' }, { status: 500 });
  }
}
