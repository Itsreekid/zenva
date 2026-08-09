'use client';

import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, SlidersHorizontal, X } from 'lucide-react';
import { useCategories } from '@/hooks/useOrders';
import Button from '@/components/ui/Button';
import type { ProductFilters, Gender } from '@/types';
import styles from './FilterSidebar.module.css';

interface FilterSidebarProps {
  filters: ProductFilters;
  onChange: (filters: ProductFilters) => void;
  onReset: () => void;
}

const GENDERS: { value: Gender | 'all'; label: string }[] = [
  { value: 'all',    label: 'Tous' },
  { value: 'homme',  label: 'Hommes' },
  { value: 'femme',  label: 'Femmes' },
  { value: 'unisex', label: 'Unisexe' },
];

const PRICE_RANGES = [
  { label: 'Moins de 100 TND',   min: 0,   max: 100  },
  { label: '100 – 250 TND',      min: 100, max: 250  },
  { label: '250 – 500 TND',      min: 250, max: 500  },
  { label: 'Plus de 500 TND',    min: 500, max: 9999 },
];

export default function FilterSidebar({ filters, onChange, onReset }: FilterSidebarProps) {
  const { categories, loading } = useCategories();
  const [openSections, setOpenSections] = useState({ gender: true, category: true, price: true });
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggle = (section: keyof typeof openSections) =>
    setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));

  const hasActiveFilters =
    (filters.gender && filters.gender !== 'all') ||
    filters.category_id ||
    filters.min_price !== undefined ||
    filters.max_price !== undefined;

  const selectedPriceRange = PRICE_RANGES.find(
    r => r.min === filters.min_price && r.max === filters.max_price
  );

  const content = (
    <div className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <span className={styles.sidebarTitle}>Filtres</span>
        {hasActiveFilters && (
          <button className={styles.resetBtn} onClick={onReset}>
            <X size={12} /> Effacer tout
          </button>
        )}
      </div>

      <div className="px-6 py-4">
        {/* Category */}
        <div className="mb-6">
          <button className="flex w-full justify-between items-center text-sm font-bold text-[#1e1035] uppercase tracking-wider mb-3" onClick={() => toggle('category')}>
            <span>Catégorie</span>
            {openSections.category ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {openSections.category && (
            <div className="space-y-3 pl-1">
              <label className="flex items-center gap-3 mb-2.5 cursor-pointer group">
                <input
                  type="radio"
                  name="category"
                  value=""
                  checked={!filters.category_id}
                  onChange={() => onChange({ ...filters, category_id: undefined })}
                  className="accent-purple-600 w-4 h-4 cursor-pointer"
                />
                <span className="text-gray-600 group-hover:text-[#1e1035] cursor-pointer text-sm transition-colors">Toutes les catégories</span>
              </label>
              {!loading && categories.map(cat => (
                <label key={cat.id} className="flex items-center gap-3 mb-2.5 cursor-pointer group">
                  <input
                    type="radio"
                    name="category"
                    value={cat.id}
                    checked={filters.category_id === cat.id}
                    onChange={() => onChange({ ...filters, category_id: cat.id })}
                    className="accent-purple-600 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-gray-600 group-hover:text-[#1e1035] cursor-pointer text-sm transition-colors">{cat.name}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Price */}
        <div className="mb-6">
          <button className="flex w-full justify-between items-center text-sm font-bold text-[#1e1035] uppercase tracking-wider mb-3" onClick={() => toggle('price')}>
            <span>Fourchette de prix</span>
            {openSections.price ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
          {openSections.price && (
            <div className="space-y-3 pl-1">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="price"
                  value=""
                  checked={!selectedPriceRange}
                  onChange={() => onChange({ ...filters, min_price: undefined, max_price: undefined })}
                  className="accent-purple-600 w-4 h-4 cursor-pointer"
                />
                <span className="text-gray-600 group-hover:text-[#1e1035] cursor-pointer text-sm transition-colors">Tout prix</span>
              </label>
              {PRICE_RANGES.map(r => (
                <label key={r.label} className="flex items-center gap-3 cursor-pointer group">
                  <input
                    type="radio"
                    name="price"
                    checked={selectedPriceRange?.label === r.label}
                    onChange={() => onChange({ ...filters, min_price: r.min, max_price: r.max })}
                    className="accent-purple-600 w-4 h-4 cursor-pointer"
                  />
                  <span className="text-gray-600 group-hover:text-[#1e1035] cursor-pointer text-sm transition-colors">{r.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className={styles.desktopWrap}>{content}</div>

      {/* Mobile toggle */}
      <div className={styles.mobileWrap}>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setMobileOpen(true)}
        >
          <SlidersHorizontal size={14} />
          Filtres {hasActiveFilters ? '•' : ''}
        </Button>

        {mobileOpen && (
          <div className={`${styles.mobileDrawer} fixed inset-0 z-50 bg-black/50`}>
            <div className={`${styles.mobileDrawerInner} absolute bottom-0 left-0 right-0 bg-white overflow-y-auto max-h-[80vh] rounded-t-2xl`}>
              <div className={styles.mobileDrawerHeader}>
                <span>Filtres</span>
                <button onClick={() => setMobileOpen(false)} aria-label="Fermer les filtres">
                  <X size={20} />
                </button>
              </div>
              {content}
              <div className={`${styles.mobileApply} px-6 pb-6 pt-4`}>
                <Button variant="primary" fullWidth onClick={() => setMobileOpen(false)}>
                  Appliquer les filtres
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
