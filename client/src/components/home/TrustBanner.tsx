'use client';

import { ShieldCheck, Truck, RefreshCw, Cpu } from 'lucide-react';

export default function TrustBanner() {
  return (
    <section className="bg-[#5C17E5] text-[#F4F0FF] py-10 my-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="flex flex-col items-center justify-center space-y-3">
            <ShieldCheck className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Garantie 2 ans</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <Truck className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Livraison Express</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Retours 30 jours</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <Cpu className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Contrôle thermique intelligent</h4>
          </div>
        </div>
      </div>
    </section>
  );
}
