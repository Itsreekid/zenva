'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { X, ShoppingBag, Package } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import CartItem from './CartItem';
import OrderSummary from './OrderSummary';
import Button from '@/components/ui/Button';
import Link from 'next/link';
import styles from './CartDrawer.module.css';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, itemCount, clearCart } = useCart();
  const router = useRouter();
  const [lastOrder, setLastOrder] = useState<string | null>(null);

  // Lock body scroll when open and check for last order
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setLastOrder(localStorage.getItem('nyvara_last_order'));
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    if (isOpen) document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  const handleGoToCheckout = () => {
    onClose();
    router.push('/cart?checkout=true');
  };

  return (
    <>
      {/* Backdrop */}
      {isOpen && (
        <div
          className={styles.backdrop}
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Drawer panel */}
      <aside
        className={`${styles.drawer} ${isOpen ? styles.open : ''} bg-white`}
        aria-label="Panier"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="bg-white px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag size={20} className="text-[#1e1035]" />
            <span className="text-lg font-bold text-[#1e1035]">
              Panier
              {itemCount > 0 && <span className="ml-1 text-sm font-medium text-gray-500">({itemCount})</span>}
            </span>
          </div>
          <div className={styles.headerActions}>
            {items.length > 0 && (
              <button className={styles.clearBtn} onClick={clearCart}>
                Tout vider
              </button>
            )}
            <button className={styles.closeBtn} onClick={onClose} aria-label="Fermer le panier">
              <X size={20} className="text-gray-500 hover:text-gray-800 transition-colors" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="bg-white flex flex-col flex-1 overflow-y-auto h-full">
          {lastOrder && (
            <div className="flex items-center justify-between p-4 bg-purple-50/50 border-b border-purple-100">
              <div className="flex items-center gap-2 text-sm font-medium text-gray-800">
                <Package size={16} className="text-purple-600" />
                <span>Suivi de commande</span>
              </div>
              <Link href={`/track/${lastOrder}`} onClick={onClose} className="text-xs font-bold text-purple-700 hover:text-purple-900 transition-colors uppercase tracking-wider">
                Suivre →
              </Link>
            </div>
          )}

          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-6">
              <div className="w-20 h-20 mx-auto bg-purple-50 rounded-full flex items-center justify-center mb-4">
                <ShoppingBag size={40} className="text-[#1e1035]" strokeWidth={1.5} />
              </div>
              <p className="text-2xl font-bold text-[#1e1035] mb-2">Votre panier est vide</p>
              <p className="text-sm text-gray-500 mt-2 mb-6 text-center">Découvrez nos produits pour commencer vos achats.</p>
              <Link href="/shop" onClick={onClose} className="w-full">
                <button className="w-full max-w-[250px] mx-auto bg-[#1e1035] hover:bg-[#2a1748] text-white font-bold py-3.5 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 tracking-wide">
                  BOUTIQUE
                </button>
              </Link>
            </div>
          ) : (
            <>
              {/* Items list */}
              <div className={styles.items}>
                {items.map(item => (
                  <CartItem key={item.product.id + (item.selected_color?.id || '')} item={item} />
                ))}
              </div>

              {/* Divider */}
              <div className={styles.divider} />

              {/* Order Summary */}
              <div className={styles.summary}>
                <OrderSummary onCheckoutTap={handleGoToCheckout} />
              </div>
            </>
          )}
        </div>
      </aside>
    </>
  );
}
