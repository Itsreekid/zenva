'use client';

import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import heroImg from '@/hero.png';

export default function HeroSection() {
  return (
    <section className="bg-[#F4F0FF]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 flex flex-col lg:flex-row items-center gap-12">
        
        {/* Left Column (Text - 50% width) */}
        <div className="lg:w-1/2 flex flex-col items-start justify-center">
          <div className="inline-flex items-center space-x-2 bg-white px-4 py-2 rounded-full mb-8 border border-[#D4C6FF]/60 shadow-sm w-max">
            <span className="h-2 w-2 rounded-full bg-[#8B5CF6] animate-pulse"></span>
            <span className="text-xs font-bold uppercase tracking-widest text-[#1E0A3C]">Nouveauté</span>
          </div>

          <h1 className="text-5xl lg:text-7xl font-bold tracking-tight text-[#1E0A3C] leading-[1.1]">
            Brushing de salon,<br />
            zéro dégât<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5C17E5] to-[#8B5CF6]">
              thermique.
            </span>
          </h1>

          <p className="text-lg text-[#1E0A3C]/80 mt-6 max-w-lg leading-relaxed">
            Découvrez le Zenva AirStyler Pro. Utilisant un flux d'air de qualité aérospatiale pour sécher et coiffer simultanément sans chaleur extrême.
          </p>

          <div className="flex mt-8 w-full sm:w-auto">
            <a href="/shop" className="bg-[#5C17E5] hover:bg-purple-700 text-white font-semibold py-3 px-6 rounded-full shadow-md transition-all duration-200 inline-flex items-center gap-2">
              Acheter l'AirStyler Pro
              <ArrowRight className="h-5 w-5" />
            </a>
          </div>
        </div>

        {/* Right Column (Image - 50% width) */}
        <div className="lg:w-1/2 w-full relative">
          <div className="relative aspect-[4/5] lg:aspect-square w-full rounded-3xl overflow-hidden shadow-2xl">
            <Image
              src={heroImg}
              alt="Zenva AirStyler Pro"
              fill
              className="object-cover w-full h-full hover:scale-105 transition-transform duration-1000 ease-out"
              sizes="(max-width: 1024px) 100vw, 50vw"
              placeholder="blur"
            />
          </div>
        </div>

      </div>
    </section>
  );
}
