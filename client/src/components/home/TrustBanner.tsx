'use client';

import { ShieldCheck, Truck, RefreshCw, Cpu } from 'lucide-react';

const FEATURES = [
  { icon: ShieldCheck, label: 'Garantie 2 ans',              sub: 'Qualité certifiée'      },
  { icon: Truck,       label: 'Livraison Express',           sub: 'Partout en Tunisie'     },
  { icon: RefreshCw,   label: 'Retours 30 jours',            sub: 'Sans conditions'        },
  { icon: Cpu,         label: 'Contrôle intelligent',        sub: 'Technologie avancée'    },
];

export default function TrustBanner() {
  return (
    <section className="py-10 my-0 px-4 sm:px-6 lg:px-8 bg-[#FAF8FF]">
      <div className="max-w-7xl mx-auto">
        {/* Mobile: 2×2 grid · Desktop: 4-col row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6">
          {FEATURES.map(({ icon: Icon, label, sub }) => (
            <div
              key={label}
              className="flex flex-col items-center text-center gap-2 rounded-2xl px-4 py-6 md:py-7 bg-white border border-[#EDE8FF]/60"
              style={{ boxShadow: '0 2px 12px rgba(92,23,229,0.05)' }}
            >
              <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[#F4F0FF] mb-1 border border-[#E2D9FF]">
                <Icon className="h-5 w-5 text-[#5C17E5]" strokeWidth={1.8} />
              </div>
              <p className="font-medium text-[13px] text-[#1E0A3C] leading-tight">{label}</p>
              <p className="text-[11px] text-[#6B7280] leading-tight hidden md:block">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
