'use client';

import { useCart } from '@/context/CartContext';
import Button from '@/components/ui/Button';
import styles from './OrderSummary.module.css';

const formatTND = (amount: number) =>
  `${amount.toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} TND`;

interface OrderSummaryProps {
  onCheckoutTap?: () => void;
  showCheckoutBtn?: boolean;
}

export default function OrderSummary({ onCheckoutTap, showCheckoutBtn = true }: OrderSummaryProps) {
  const { items, total } = useCart();

  return (
    <div className="mt-auto bg-white border-t border-gray-100 p-6 space-y-4">
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-600">Sous-total</span>
        <span className="text-sm font-medium text-gray-900">{formatTND(total)}</span>
      </div>
      <div className="flex justify-between items-center">
        <span className="text-sm text-gray-600">Livraison</span>
        <span className="text-sm font-medium text-green-600">Gratuit</span>
      </div>
      <div className="flex justify-between items-center text-lg font-bold text-[#1e1035] pt-2 border-t border-gray-50">
        <span>Total</span>
        <span>{formatTND(total)}</span>
      </div>
      
      {showCheckoutBtn && (
        <button
          className="w-full bg-[#1e1035] hover:bg-[#2a1748] text-white font-bold py-4 px-6 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 tracking-wide disabled:opacity-50 disabled:cursor-not-allowed mt-2"
          disabled={items.length === 0}
          onClick={onCheckoutTap}
        >
          PASSER À LA LIVRAISON
        </button>
      )}
      
      <p className="text-[10px] text-gray-400 text-center mt-2">Prix en Dinar Tunisien (TND)</p>
    </div>
  );
}
