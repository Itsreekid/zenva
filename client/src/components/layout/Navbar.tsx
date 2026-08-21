'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Heart, Search, Menu, X, ArrowRight, User } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import CartDrawer from '@/components/cart/CartDrawer';

const NAV_LINKS = [
  { href: '/', label: 'Accueil' },
  { href: '/shop', label: 'Boutique' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { items: wishlistItems } = useWishlist();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);

  useEffect(() => { setMenuOpen(false); setSearchOpen(false); }, [pathname]);

  if (pathname.startsWith('/admin')) return null;

  return (
    <>
      <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#F4F0FF]/90 backdrop-blur-md border-b border-[#D4C6FF]/30' : 'bg-transparent'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 md:h-20">
            {/* Logo */}
            <Link href="/" className="flex-shrink-0 flex items-center cursor-pointer">
              <Image
                src="/logo.png"
                alt="Logo"
                width={150}
                height={50}
                style={{ width: '150px', height: 'auto', objectFit: 'contain' }}
                priority
              />
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex space-x-8 items-center">
              {NAV_LINKS.map(link => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`font-medium transition-colors ${pathname === link.href
                      ? 'text-[#8B5CF6]'
                      : 'text-[#1E0A3C] hover:text-[#8B5CF6]'
                    }`}
                >
                  {link.label}
                </Link>
              ))}
              <a href="#" className="text-[#1E0A3C]/50 font-medium hover:text-[#8B5CF6] transition-colors relative">
                Skincare
                <span className="absolute -top-3 -right-6 bg-[#EBE4FF] text-[#1E0A3C] text-[10px] font-bold px-2 py-0.5 rounded-full">SOON</span>
              </a>
            </div>

            {/* Icons */}
            <div className="flex items-center space-x-5">
              <button
                className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors hidden md:block"
                onClick={() => setSearchOpen(s => !s)}
              >
                <Search className="h-5 w-5" />
              </button>
              <Link href="/wishlist" className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors relative hidden md:block">
                <Heart className="h-5 w-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#5C17E5] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
              <button className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors relative" onClick={() => setCartOpen(true)}>
                <ShoppingBag className="h-5 w-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#5C17E5] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>

              <button
                className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors md:hidden"
                onClick={() => setMenuOpen(m => !m)}
              >
                {menuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar */}
        {searchOpen && (
          <div className="absolute top-20 left-0 w-full bg-white border-b border-[#D4C6FF]/30 py-4 px-4 shadow-soft">
            <div className="max-w-3xl mx-auto relative flex items-center">
              <Search size={18} className="absolute left-4 text-[#1E0A3C]/50" />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#F4F0FF] border-none rounded-full py-3 pl-12 pr-10 focus:outline-none focus:ring-2 focus:ring-[#8B5CF6] text-[#1E0A3C]"
                autoFocus
                onKeyDown={e => {
                  if (e.key === 'Enter' && searchQuery.trim()) {
                    window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
                  }
                }}
              />
              {searchQuery && (
                <button onClick={() => setSearchQuery('')} className="absolute right-4 text-[#1E0A3C]/50 hover:text-[#1E0A3C]">
                  <X size={16} />
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-[#F4F0FF] overflow-y-auto">
          <div className="flex flex-col p-6 space-y-6">
            {NAV_LINKS.map(link => (
              <Link
                key={link.href}
                href={link.href}
                className="text-2xl font-bold text-[#1E0A3C] flex items-center justify-between border-b border-[#D4C6FF]/30 pb-4"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
                <ArrowRight size={20} className="text-[#8B5CF6]" />
              </Link>
            ))}

            {/* Skincare (Soon) - Unclickable */}
            <div className="text-2xl font-bold text-[#1E0A3C]/40 flex items-center justify-between border-b border-[#D4C6FF]/30 pb-4 cursor-default">
              <div className="relative inline-block">
                Skincare
                <span className="absolute -top-1 -right-14 bg-[#D4C6FF]/50 text-[#1E0A3C] text-[10px] font-bold px-2 py-0.5 rounded-full">SOON</span>
              </div>
            </div>

            <button
              onClick={() => { setSearchOpen(true); setMenuOpen(false); }}
              className="text-lg font-medium text-[#1E0A3C]/80 flex items-center pt-4"
            >
              <Search size={20} className="mr-3" /> Recherche
            </button>
            <Link
              href="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="text-lg font-medium text-[#1E0A3C]/80 flex items-center"
            >
              <Heart size={20} className="mr-3" /> Favoris ({wishlistItems.length})
            </Link>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      <CartDrawer isOpen={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
