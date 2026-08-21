'use client';

import { useEffect, useRef, useState } from 'react';
import { ShoppingBag } from 'lucide-react';

export default function StickyMobileCTA() {
  const [visible, setVisible] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        // Show bar when sentinel (bottom of hero) is OUT of view (user scrolled past hero)
        setVisible(!entry.isIntersecting);
      },
      { threshold: 0 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      {/* Sentinel div placed at the bottom of the hero section */}
      <div ref={sentinelRef} id="hero-bottom-sentinel" aria-hidden="true" />

      {/* Sticky CTA — mobile only (hidden md+) */}
      <div
        className={`
          fixed bottom-0 left-0 right-0 z-40 md:hidden
          transition-all duration-300 ease-in-out
          ${visible ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'}
        `}
        style={{
          background: 'rgba(250, 248, 255, 0.85)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderTop: '1px solid rgba(92,23,229,0.08)',
          paddingBottom: 'env(safe-area-inset-bottom, 0px)',
        }}
      >
        <div className="px-4 py-3">
          <a
            href="/shop"
            className="flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-white font-semibold text-base tracking-wide"
            style={{
              background: 'linear-gradient(180deg, #6B23F5 0%, #5C17E5 100%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.2), 0 6px 20px rgba(92,23,229,0.4)',
            }}
          >
            <ShoppingBag size={18} strokeWidth={2} />
            Shop now
          </a>
        </div>
      </div>
    </>
  );
}
