'use client';

import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { El_Messiri } from 'next/font/google';

const elMessiri = El_Messiri({
  subsets: ['arabic'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
});

export default function PromoBanner() {
  const pathname = usePathname();
  const [promo, setPromo] = useState<{ is_active: boolean, promo_text: string, end_time: string } | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    fetch('/api/admin/promo')
      .then(res => res.json())
      .then(data => {
        if (data && data.is_active) {
          setPromo(data);
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (!promo || !promo.is_active || !promo.end_time) return;

    const calculateTime = () => {
      const now = new Date().getTime();
      const end = new Date(promo.end_time).getTime();
      const distance = end - now;

      if (distance < 0) {
        setTimeLeft('00:00:00');
        return;
      }

      const hours = Math.floor(distance / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      setTimeLeft(
        `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
      );
    };

    calculateTime(); // calculate immediately
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, [promo]);

  if (pathname.startsWith('/admin')) return null;
  if (!promo || !promo.is_active) return null;

  // Create an array to repeat the text a few times per container
  const repeatCount = 4;
  const promoItems = Array.from({ length: repeatCount });

  return (
    <Link
      href="/shop"
      className="group flex w-full overflow-hidden whitespace-nowrap bg-gradient-to-r from-[#4A13B8] via-[#5C17E5] to-[#4A13B8] py-2 md:py-3 text-white cursor-pointer"
    >
      <div 
        className="flex w-full" 
        style={{ maskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 5%, black 95%, transparent)' }}
      >
        {/* Container 1 */}
      <div className="animate-marquee group-hover:[animation-play-state:paused] flex min-w-full shrink-0 items-center justify-around will-change-transform">
        {promoItems.map((_, index) => (
          <div key={`c1-${index}`} className="flex items-center">
            <span className="flex items-center pr-12 md:pr-16 text-base md:text-lg font-medium capitalize-first">
              <span className={`tracking-wide ${elMessiri.className}`}>{promo.promo_text.charAt(0).toUpperCase() + promo.promo_text.slice(1)}</span>
              
              {/* Timer Badge Group */}
              <span className="flex items-center ml-12 md:ml-16 gap-2 md:gap-3">
                <span className="text-white/70 text-[10px] md:text-xs mt-0.5">✦</span>
                <span className="font-bold tabular-nums tracking-tight min-w-[65px] inline-block text-center">{timeLeft}</span>
                <span className="text-white/70 text-[10px] md:text-xs mt-0.5">✦</span>
              </span>
            </span>
          </div>
        ))}
      </div>
      {/* Container 2 (Duplicate for seamless loop) */}
      <div aria-hidden="true" className="animate-marquee group-hover:[animation-play-state:paused] flex min-w-full shrink-0 items-center justify-around will-change-transform">
        {promoItems.map((_, index) => (
          <div key={`c2-${index}`} className="flex items-center">
            <span className="flex items-center pr-12 md:pr-16 text-base md:text-lg font-medium capitalize-first">
              <span className={`tracking-wide ${elMessiri.className}`}>{promo.promo_text.charAt(0).toUpperCase() + promo.promo_text.slice(1)}</span>
              
              {/* Timer Badge Group */}
              <span className="flex items-center ml-12 md:ml-16 gap-2 md:gap-3">
                <span className="text-white/70 text-[10px] md:text-xs mt-0.5">✦</span>
                <span className="font-bold tabular-nums tracking-tight min-w-[65px] inline-block text-center">{timeLeft}</span>
                <span className="text-white/70 text-[10px] md:text-xs mt-0.5">✦</span>
              </span>
            </span>
          </div>
        ))}
      </div>
      </div>
    </Link>
  );
}
