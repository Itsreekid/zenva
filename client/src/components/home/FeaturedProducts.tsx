'use client';

import { Heart, Star, StarHalf, ShoppingBag, CheckCircle } from 'lucide-react';
import { useFeaturedProducts } from '@/hooks/useProducts';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import Link from 'next/link';
import { useState } from 'react';

const formatTND = (price: number | null) => {
  if (price == null) return '';
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

export default function FeaturedProducts() {
  const { products, loading } = useFeaturedProducts(4);
  const { addItem } = useCart();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();
  const [addedItems, setAddedItems] = useState<{ [key: string]: boolean }>({});

  const handleAddToCart = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    setAddedItems(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setAddedItems(prev => ({ ...prev, [product.id]: false }));
    }, 2000);
  };

  const handleWishlist = (product: any, e: React.MouseEvent) => {
    e.preventDefault();
    if (isWishlisted(product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-up">
      <div className="flex flex-col md:flex-row justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold mb-2 text-[#1E0A3C]">Appareils Professionnels</h2>
          <p className="text-[#1E0A3C]/70">Une technologie de qualité salon conçue pour votre routine quotidienne.</p>
        </div>
        
        {/* Category Tabs */}
        <div className="hidden space-x-2 mt-6 md:mt-0 bg-[#EBE4FF]/50 p-1 rounded-full border border-[#D4C6FF]/30 overflow-x-auto hide-scroll">
          <button className="px-6 py-2 rounded-full bg-white shadow-sm text-sm font-semibold whitespace-nowrap border border-[#D4C6FF]/50 text-[#1E0A3C]">Tous les appareils</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Lisseurs</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Sèche-cheveux</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Épilateurs</button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" color="purple" />
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-[#1E0A3C]/70">Produits à venir — revenez bientôt.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {products.map(product => {
            const discount = product.discount ?? 0;
            const hasDiscount = discount > 0;
            const discountedPrice = hasDiscount && product.price != null
              ? Math.round(product.price * (1 - discount / 100))
              : null;
              
            return (
              <div key={product.id} className="group bg-white rounded-2xl p-4 border border-[#D4C6FF]/40 hover:border-[#5C17E5]/50 transition-all duration-300 hover:shadow-soft flex flex-col h-full">
              <Link href={`/shop/${product.id}`} className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-[#EBE4FF]/50 block">
                {product.bestseller && (
                  <div className="absolute top-3 left-3 bg-[#5C17E5] text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider z-10">Best-seller</div>
                )}
                <img 
                  src={product.image_url || "https://placehold.co/400x400/EBE4FF/1E0A3C?text=Image"} 
                  alt={product.title || 'Product Image'} 
                  className="object-cover w-full h-full mix-blend-multiply transition-transform duration-500 group-hover:scale-110" 
                />
                <button 
                  onClick={(e) => handleWishlist(product, e)}
                  className="absolute top-3 right-3 p-2 bg-white/50 hover:bg-white backdrop-blur-md rounded-full text-[#1E0A3C] transition-colors z-10"
                >
                  <Heart className={`h-4 w-4 ${isWishlisted(product.id) ? 'fill-[#5C17E5] text-[#5C17E5]' : ''}`} />
                </button>
              </Link>
              <div className="flex-grow">
                <div className="flex items-center space-x-1 mb-1 text-[#5C17E5]">
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <Star className="h-3 w-3 fill-current" />
                  <StarHalf className="h-3 w-3 fill-current" />
                  <span className="text-xs text-[#1E0A3C]/60 ml-1">(128)</span>
                </div>
                <Link href={`/shop/${product.id}`}>
                  <h3 className="font-semibold text-lg leading-tight mb-1 text-[#1E0A3C] hover:text-[#5C17E5] transition-colors">{product.title}</h3>
                </Link>
                {product.description && (
                  <p className="text-sm text-[#1E0A3C]/70 mb-3">{product.description.substring(0, 50)}...</p>
                )}
              </div>
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#D4C6FF]/30">
                <div className="flex flex-col">
                  {hasDiscount ? (
                    <>
                      <span className="text-xs text-red-500 line-through mb-0.5">{formatTND(Number(product.price))}</span>
                      <span className="font-bold text-lg text-[#5C17E5]">{formatTND(Number(discountedPrice))}</span>
                    </>
                  ) : (
                    <span className="font-bold text-lg text-[#1E0A3C]">{formatTND(Number(product.price))}</span>
                  )}
                </div>
                <button 
                  onClick={(e) => handleAddToCart(product, e)}
                  className={`h-10 w-10 rounded-full flex items-center justify-center transition-colors ${
                    addedItems[product.id] 
                      ? 'bg-green-500 text-white' 
                      : 'bg-[#EBE4FF] hover:bg-[#5C17E5] hover:text-white text-[#1E0A3C]'
                  }`}
                >
                  {addedItems[product.id] ? <CheckCircle className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                </button>
              </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
