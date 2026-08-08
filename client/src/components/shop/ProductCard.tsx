'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Heart, ShoppingBag, CheckCircle2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useState } from 'react';
import Badge from '@/components/ui/Badge';
import type { Product } from '@/types';
import styles from './ProductCard.module.css';
import { fbEvent } from '@/components/analytics/FacebookPixel';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

const formatTND = (price: number | null) => {
  if (price === null) return '—';
  return `${price.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND`;
};

export default function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem, isInCart } = useCart();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  const inCart     = isInCart(product.id);
  const wishlisted = isWishlisted(product.id);
  const [wishlistDisabled, setWishlistDisabled] = useState(false);

  // Discount calculation
  const hasDiscount     = product.discount != null && product.discount > 0;
  const discountedPrice = hasDiscount && product.price != null
    ? Math.round(product.price * (1 - product.discount! / 100))
    : null;

  const isOutOfStock = product.is_active === false || ((product.stock ?? 0) <= 0 && product.allow_unlimited_stock !== true);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation when clicking Add to Cart
    if (isOutOfStock) return;
    addItem(product);
    fbEvent.addToCart({
      content_ids:  [String(product.id)],
      content_name: product.title ?? 'Sunglasses',
      value:        Number(discountedPrice ?? product.final_price ?? product.price ?? 0),
    });
    // ── Trending: log add-to-cart ─────────────────────────────────────
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/tracking/stats',
        JSON.stringify({ product_id: product.id, event: 'cart' })
      );
    }
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault(); // prevent navigation
    if (wishlistDisabled) return;
    setWishlistDisabled(true);
    if (wishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
      fbEvent.addToWishlist({
        content_ids:  [String(product.id)],
        content_name: product.title ?? 'Sunglasses',
        value:        Number(discountedPrice ?? product.final_price ?? product.price ?? 0),
      });
    }
    window.setTimeout(() => setWishlistDisabled(false), 600);
  };

  const genderLabel: Record<string, string> = {
    homme: "Men's",
    femme: "Women's",
    unisex: 'Unisex',
  };

  return (
    <Link href={`/shop/${product.id}`} className="block group h-full" style={{ textDecoration: 'none', pointerEvents: isOutOfStock ? 'none' : 'auto' }}>
      <article 
        className={`bg-white rounded-2xl hover:shadow-xl transition-shadow duration-300 overflow-hidden relative flex flex-col h-full ${isOutOfStock ? 'opacity-70' : ''}`} 
        aria-label={product.title ?? 'Produit'}
      >
        {/* Image Area */}
        <div className="w-full aspect-square bg-gray-50 relative overflow-hidden shrink-0">
          {isOutOfStock && (
            <div className="absolute inset-0 bg-white/60 z-20 flex items-center justify-center">
              <span className="bg-black text-white px-3 py-1 text-sm font-bold uppercase tracking-wider rounded-md">Rupture</span>
            </div>
          )}
          
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.title ?? 'Produit'}
              fill
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
              priority={priority}
              loading={priority ? undefined : "lazy"}
              placeholder="blur"
              blurDataURL="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mO88OjRfwwAI6wDzX8/rDAAAAAASUVORK5CYII="
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 font-bold text-xl tracking-widest">
              NYVARA
            </div>
          )}

          {/* Discount badge */}
          {hasDiscount && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full shadow-sm z-10">
              -{Math.round(product.discount!)}%
            </div>
          )}

          {/* Wishlist btn */}
          <button
            className={`absolute top-3 right-3 bg-white p-2 rounded-full shadow-sm hover:shadow-md transition-all duration-200 z-10 cursor-pointer flex items-center justify-center ${wishlisted ? 'text-pink-500' : 'text-gray-400 hover:text-pink-500'}`}
            onClick={handleWishlist}
            disabled={wishlistDisabled}
            aria-label={wishlisted ? 'Retirer des favoris' : 'Ajouter aux favoris'}
          >
            <Heart size={16} fill={wishlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Content Area */}
        <div className="p-5 flex flex-col flex-1 justify-between">
          <div>
            <div className="mb-1">
              {product.categories?.name && (
                <span className="text-xs text-gray-500 uppercase tracking-wider font-medium">{product.categories.name}</span>
              )}
            </div>

            <h3 className="text-[#1e1035] font-semibold text-sm line-clamp-2 h-10 mb-2 group-hover:text-purple-700 transition-colors">
              {product.title ?? 'Produit'}
            </h3>
          </div>

          <div>
            <div className="flex items-center mb-1">
              {hasDiscount ? (
                <>
                  <span className="text-lg font-bold text-red-600">{formatTND(discountedPrice)}</span>
                  <span className="text-xs text-gray-400 line-through ml-2">{formatTND(product.price)}</span>
                </>
              ) : (
                <span className="text-lg font-bold text-[#1e1035]">{formatTND(product.price)}</span>
              )}
            </div>

            <button
              className={inCart 
                ? "w-full mt-4 bg-green-500 text-white font-semibold py-2.5 rounded-xl flex justify-center items-center gap-2 text-sm"
                : "w-full mt-4 border-2 border-purple-100 bg-purple-50 hover:bg-[#1e1035] text-purple-900 hover:text-white font-semibold py-2.5 rounded-xl transition-colors duration-300 flex justify-center items-center gap-2 text-sm"
              }
              onClick={handleAddToCart}
              aria-label={inCart ? 'Ajouté au panier' : 'Ajouter au panier'}
              disabled={isOutOfStock}
              style={{ opacity: isOutOfStock ? 0.5 : 1, cursor: isOutOfStock ? 'not-allowed' : 'pointer' }}
            >
              {inCart ? <CheckCircle2 size={16} /> : <ShoppingBag size={16} />}
              <span>{inCart ? 'Ajouté' : 'Ajouter au panier'}</span>
            </button>
          </div>
        </div>
      </article>
    </Link>
  );
}
