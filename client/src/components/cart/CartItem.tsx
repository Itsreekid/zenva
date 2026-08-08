'use client';

import Image from 'next/image';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import type { CartItem as CartItemType } from '@/types';
import styles from './CartItem.module.css';

interface CartItemProps {
  item: CartItemType;
}

const formatTND = (amount: number) =>
  `${amount.toLocaleString('fr-TN', { minimumFractionDigits: 3, maximumFractionDigits: 3 })} TND`;

export default function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();
  const { product, quantity } = item;

  return (
    <div className="flex gap-4 py-4 border-b border-gray-100 mx-4 items-center">
      {/* Image */}
      <div className="relative w-20 h-20 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden shrink-0">
        {(item.selected_color?.image_url || product.image_url) ? (
          <Image
            src={item.selected_color?.image_url || product.image_url!}
            alt={product.title ?? 'Product'}
            fill
            className="object-cover"
            sizes="80px"
          />
        ) : (
          <div className="w-full h-full bg-gray-100" aria-hidden="true" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 flex flex-col justify-center">
        <p className="text-sm font-bold text-[#1e1035] line-clamp-1">{product.title ?? 'Sunglasses'}</p>
        
        {product.categories?.name && (
          <p className="text-xs text-gray-500 mt-0.5">{product.categories.name}</p>
        )}
        
        {(product.gender || item.selected_color) && (
          <p className="text-xs text-gray-500 mt-0.5">
            {product.gender && `${product.gender.charAt(0).toUpperCase() + product.gender.slice(1)}`}
            {product.gender && item.selected_color && ' - '}
            {item.selected_color && `Couleur : ${item.selected_color.name}`}
          </p>
        )}
        
        <p className="text-sm font-semibold text-gray-900 mt-1">
          {formatTND(
            (product.discount != null && product.discount > 0
              ? Math.round((product.price ?? 0) * (1 - product.discount / 100))
              : (product.price ?? 0)) * quantity
          )}
        </p>
      </div>

      {/* Quantity controls & Remove */}
      <div className="flex flex-col items-end gap-3 shrink-0">
        <button
          className="text-gray-400 hover:text-red-500 transition-colors p-1"
          onClick={() => removeItem(product.id, item.selected_color?.id)}
          aria-label="Remove item"
        >
          <Trash2 size={16} />
        </button>

        <div className="flex items-center gap-3 bg-gray-50 border border-gray-200 rounded-lg px-2 py-1">
          <button
            className="text-gray-500 hover:text-[#1e1035] transition-colors disabled:opacity-50"
            onClick={() => updateQuantity(product.id, item.selected_color?.id, quantity - 1)}
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
          >
            <Minus size={14} />
          </button>
          <span className="text-sm font-semibold text-[#1e1035] w-4 text-center">{quantity}</span>
          <button
            className="text-gray-500 hover:text-[#1e1035] transition-colors"
            onClick={() => updateQuantity(product.id, item.selected_color?.id, quantity + 1)}
            aria-label="Increase quantity"
          >
            <Plus size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
