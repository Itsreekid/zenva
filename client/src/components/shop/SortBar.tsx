'use client';

import type { SortOption } from '@/types';
import styles from './SortBar.module.css';

interface SortBarProps {
  total: number;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest',     label: 'Plus récents' },
  { value: 'tendance',   label: 'Tendance' },
  { value: 'price_asc',  label: 'Prix croissant' },
  { value: 'price_desc', label: 'Prix décroissant' },
  { value: 'name_asc',   label: 'Nom: A–Z' },
];

export default function SortBar({ total, sort, onSortChange }: SortBarProps) {
  // netlify build trigger
  return (
    <div className="flex justify-between items-center mb-6">
      <p className="text-sm font-semibold text-gray-800">
        <span>{total}</span>
        {total === 1 ? ' produit' : ' produits'}
      </p>
      <div className="flex items-center gap-3">
        <label htmlFor="sort-select" className="text-sm font-medium text-gray-600">Trier par</label>
        <select
          id="sort-select"
          className="text-sm text-gray-600 bg-white border border-gray-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-purple-500 cursor-pointer"
          value={sort}
          onChange={e => onSortChange(e.target.value as SortOption)}
        >
          {SORT_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}
