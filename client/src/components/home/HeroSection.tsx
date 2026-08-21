'use client';

import Image from 'next/image';
import heroImg from '@/hero_pic.jpeg';

export default function HeroSection() {
  return (
    <section className="bg-[#FAF8FF] overflow-hidden pb-6">
      <div className="max-w-7xl mx-auto flex flex-col items-center text-center">

        {/* Text Area */}
        <div className="flex flex-col items-center justify-center w-full max-w-3xl px-4 sm:px-6 lg:px-8 pb-6 pt-6">
          <h1 className="text-[2.25rem] md:text-5xl lg:text-7xl font-bold tracking-tight text-[#1E0A3C] leading-[1.1] mb-5">
            Brushing de salon,<br />
            zéro dégât<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5C17E5] to-[#8B5CF6]">
              thermique.
            </span>
          </h1>

          {/* Full-width premium button with inner highlight + glow */}
          <div className="flex w-full px-0 md:px-0 md:justify-center mt-1">
            <a
              href="/shop"
              className="w-full md:w-auto text-center bg-gradient-to-b from-[#6B23F5] to-[#5C17E5] hover:from-[#7730f7] hover:to-[#6B23F5] text-white font-semibold py-3.5 px-8 rounded-2xl transition-all duration-200 inline-flex items-center justify-center text-base tracking-wide"
              style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 6px 20px rgba(92,23,229,0.38)' }}
            >
              Shop now
            </a>
          </div>
        </div>

        {/* Floating Hero Image — rounded + margins on mobile, edge-to-edge on desktop */}
        <div className="w-full px-4 md:px-6 lg:px-8 max-w-5xl">
          <div
            className="relative w-full aspect-[3/2] sm:aspect-video lg:aspect-[21/9] overflow-hidden rounded-3xl md:rounded-3xl"
            style={{ boxShadow: '0 10px 30px rgba(0,0,0,0.08), 0 2px 8px rgba(92,23,229,0.07)' }}
          >
            <Image
              src={heroImg}
              alt="Zenva AirStyler Pro"
              fill
              className="object-cover w-full h-full object-[center_20%]"
              sizes="(max-width: 768px) calc(100vw - 32px), 100vw"
              placeholder="blur"
            />
          </div>
        </div>

      </div>
    </section>
  );
}

