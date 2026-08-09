'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Heart, ShoppingBag, ArrowLeft, ArrowRight, Star, Truck, RotateCcw, ShieldCheck, Minus, Plus, CheckCircle2, Sparkles, Banknote, Headset } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import ProductCard from '@/components/shop/ProductCard';
import type { Product, ColorOption } from '@/types';
import Toast from '@/components/ui/Toast';
import styles from './product.module.css';
import { fbEvent } from '@/components/analytics/FacebookPixel';

const formatTND = (price: number | null) => {
  if (price === null) return '—';
  return `${price.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND`;
};

const genderLabel: Record<string, string> = {
  homme: "Men's",
  femme: "Women's",
  unisex: 'Unisex',
};

interface GalleryImage { id: string; image_url: string; }
interface Props {
  product: Product;
  gallery: GalleryImage[];
  related: Product[];
}

const SLIDE_INTERVAL = 3500;

// Star rating display
function Stars({ rating }: { rating: number | null }) {
  const r = rating ?? 0;
  return (
    <div className={styles.stars}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star
          key={i}
          size={15}
          fill={r >= i ? '#e6a817' : r >= i - 0.5 ? 'url(#half)' : 'none'}
          color={r >= i - 0.5 ? '#e6a817' : '#ccc'}
        />
      ))}
    </div>
  );
}

export default function ProductDetail({ product, gallery, related }: Props) {
  const router = useRouter();
  const { addItem, isInCart }                             = useCart();
  const { addToWishlist, removeFromWishlist, isWishlisted } = useWishlist();

  const inCart     = isInCart(product.id);
  const wishlisted = isWishlisted(product.id);

  // ── Meta Pixel: ViewContent (once per product page load) ─────────────
  const viewContentFired = useRef(false);
  useEffect(() => {
    if (viewContentFired.current) return;
    viewContentFired.current = true;

    fbEvent.viewContent({
      content_ids:      [String(product.id)],
      content_name:     product.title ?? '',
      value:            Number(product.final_price ?? product.price ?? 0),
      content_type:     'product',
      content_category: product.categories?.name ?? undefined,
    });

    // ── Trending: log page view ─────────────────────────────────────────
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/tracking/stats',
        JSON.stringify({ product_id: product.id, event: 'view' })
      );
    }
  }, [product.id, product.title, product.final_price, product.price, product.categories?.name]);

  const hasDiscount     = product.discount != null && product.discount > 0;
  const discountedPrice = hasDiscount && product.price != null
    ? Math.round(product.price * (1 - product.discount! / 100))
    : null;

  const isOutOfStock = product.is_active === false || ((product.stock ?? 0) <= 0 && product.allow_unlimited_stock !== true);
  const inStockBool = !isOutOfStock;

  // Parse features (newline-separated)
  const featuresList = product.features
    ? product.features.split('\n').map(f => f.trim()).filter(Boolean)
    : [];

  // Parse specs
  const specEntries = product.specs ? Object.entries(product.specs) : [];

  // Colors — support multiple selections for bundles
  const [selectedColors, setSelectedColors] = useState<(ColorOption | null)[]>([]);
  const [qty, setQty] = useState(1);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasShake, setHasShake] = useState(false);

  // Initialize/resize selectedColors when qty changes
  useEffect(() => {
    setSelectedColors(prev => {
      const next = [...prev];
      if (next.length > qty) return next.slice(0, qty);
      while (next.length < qty) next.push(null);
      return next;
    });
  }, [qty]);

  // For the gallery, we'll track the last selected color to know which image to show
  const [lastSelectedColor, setLastSelectedColor] = useState<ColorOption | null>(null);

  // Build one flat list: primary → all color images → extra gallery
  const allImages: string[] = [
    ...(product.image_url ? [product.image_url] : []),
    ...(product.color_options ?? []).flatMap(co => [
      ...(co.image_url ? [co.image_url] : []),
      ...(co.image_url2 ? [co.image_url2] : []),
    ]),
    ...gallery.map(g => g.image_url),
  ];

  // Map color id → index of its first image in allImages (for jumping on swatch click)
  const colorImageIndex: Record<string, number> = {};
  let imgIdx = product.image_url ? 1 : 0;
  for (const co of product.color_options ?? []) {
    if (co.image_url) { colorImageIndex[co.id] = imgIdx; imgIdx++; }
    if (co.image_url2) imgIdx++;
  }

  const [activeIdx, setActiveIdx] = useState(0);
  const [isPaused,  setIsPaused]  = useState(false);
  const [autoPlayStopped, setAutoPlayStopped] = useState(false);
  const [isZoomed,  setIsZoomed]  = useState(false);
  const imageWrapRef = useRef<HTMLDivElement>(null);
  const activeImage  = allImages[activeIdx] ?? null;

  // Auto-slideshow
  useEffect(() => {
    if (allImages.length <= 1 || isPaused || autoPlayStopped) return;
    const id = setInterval(() => {
      setActiveIdx(prev => (prev + 1) % allImages.length);
    }, SLIDE_INTERVAL);
    return () => clearInterval(id);
  }, [allImages.length, isPaused, autoPlayStopped]);

  // Cursor-point zoom
  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = imageWrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--zoom-x', `${((e.clientX - rect.left) / rect.width)  * 100}%`);
    el.style.setProperty('--zoom-y', `${((e.clientY - rect.top)  / rect.height) * 100}%`);
  }, []);

  const handleMouseEnter = () => { setIsZoomed(true);  setIsPaused(true);  };
  const handleMouseLeave = () => {
    setIsZoomed(false); setIsPaused(false);
    imageWrapRef.current?.style.setProperty('--zoom-x', '50%');
    imageWrapRef.current?.style.setProperty('--zoom-y', '50%');
  };

  const handleThumbClick = (idx: number) => {
    setActiveIdx(idx);
    setAutoPlayStopped(true);

    const clickedSrc = allImages[idx];
    if (clickedSrc && product.color_options && product.color_options.length > 0) {
      const matchedColor = product.color_options.find(
        co => co.image_url === clickedSrc || co.image_url2 === clickedSrc
      );
      if (matchedColor && selectedColors[0]?.id !== matchedColor.id) {
        if (qty === 1) {
          setSelectedColors([matchedColor]);
          setLastSelectedColor(matchedColor);
        }
      }
    }
  };

  const validateColors = (): boolean => {
    if (product.color_options && product.color_options.length > 0) {
      const hasMissingColor = selectedColors.some(c => c === null);
      if (hasMissingColor || selectedColors.length === 0) {
        setToastMessage('Veuillez choisir une couleur pour continuer');
        setHasShake(true);
        setTimeout(() => setHasShake(false), 500);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return false;
      }
    }
    return true;
  };

  const handleAddToCart = () => {
    if (!validateColors()) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    selectedColors.forEach(color => {
      addItem(product, color ?? undefined);
    });
    fbEvent.addToCart({
      content_ids:  [String(product.id)],
      content_name: product.title ?? '',
      value:        Number((discountedPrice ?? product.final_price ?? product.price ?? 0) * qty),
      content_type: 'product',
    });
    // ── Trending: log add-to-cart ─────────────────────────────────────
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/tracking/stats',
        JSON.stringify({ product_id: product.id, event: 'cart' })
      );
    }
    setQty(1);
  };

  // Direct checkout: add to cart then jump straight to checkout form
  const handleBuyNow = () => {
    if (!validateColors()) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });

    selectedColors.forEach(color => {
      addItem(product, color ?? undefined);
    });
    fbEvent.addToCart({
      content_ids:  [String(product.id)],
      content_name: product.title ?? '',
      value:        (discountedPrice ?? product.final_price ?? product.price ?? 0) * qty,
      content_type: 'product',
    });
    // ── Trending: log add-to-cart (Buy Now also counts as a cart event) ──
    if (typeof navigator !== 'undefined' && navigator.sendBeacon) {
      navigator.sendBeacon(
        '/api/tracking/stats',
        JSON.stringify({ product_id: product.id, event: 'cart' })
      );
    }
    router.push('/cart?checkout=true');
  };

  const handleWishlist = () => {
    if (wishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
      fbEvent.addToWishlist({
        content_ids:  [String(product.id)],
        content_name: product.title ?? '',
        value:        Number(discountedPrice ?? product.final_price ?? product.price ?? 0),
      });
    }
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>

        {/* ── Back ── */}
        <Link href="/shop" className="inline-flex p-2.5 rounded-full bg-white hover:bg-gray-100 border border-gray-200 text-gray-800 transition-colors mb-6 shadow-sm">
          <ArrowLeft className="w-5 h-5" />
        </Link>

        {toastMessage && (
          <div style={{ position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)', zIndex: 9999 }}>
            <Toast message={toastMessage} type="error" onClose={() => setToastMessage(null)} />
          </div>
        )}

        {/* ══════════ MOBILE HEADER ══════════ */}
        <div className={styles.mobileHeader}>
          {product.badge && (
            <div className={styles.heroBadge}>{product.badge}</div>
          )}
          <div className={styles.metaRow}>
            {product.categories?.name && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mb-2 uppercase tracking-wide">{product.categories.name}</span>}
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold text-[#5C17E5] leading-tight tracking-tight mb-2">{product.title ?? 'hair tools'}</h1>
        </div>

        {/* ══════════ HERO ══════════ */}
        <div className={styles.hero}>

          {/* LEFT — Gallery */}
          <div className={styles.imageSticky}>
            <div
              ref={imageWrapRef}
              className={`${styles.imageWrap} ${isZoomed ? styles.imageZoomed : ''}`}
              onMouseMove={handleMouseMove}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              style={{ '--zoom-x': '50%', '--zoom-y': '50%' } as React.CSSProperties}
            >
              {hasDiscount && (
                <div className={styles.discountBadge}>-{product.discount}%</div>
              )}
              {activeImage ? (
                <Image
                  key={activeImage}
                  src={activeImage}
                  alt={product.title ?? 'hair tools'}
                  fill
                  className={styles.image}
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                  fetchPriority="high"
                />
              ) : (
                <div className={styles.placeholder}>ZENVA</div>
              )}
            </div>

            {/* Dots */}
            {allImages.length > 1 && (
              <div className={styles.dots}>
                {allImages.map((_, idx) => (
                  <button
                    key={idx}
                    className={`${styles.dot} ${idx === activeIdx ? styles.dotActive : ''}`}
                    onClick={() => handleThumbClick(idx)}
                    aria-label={`Photo ${idx + 1}`}
                  />
                ))}
              </div>
            )}

            {/* Thumbnails */}
            {allImages.length > 1 && (
              <div className={styles.thumbnails}>
                {allImages.map((src, idx) => (
                  <button
                    key={src + idx}
                    className={`${styles.thumb} ${idx === activeIdx ? styles.thumbActive : ''}`}
                    onClick={() => handleThumbClick(idx)}
                    aria-label={`Photo ${idx + 1}`}
                  >
                    <Image src={src} alt={`Vue ${idx + 1}`} fill className={styles.thumbImg} sizes="80px" loading="lazy" />
                  </button>
                ))}
              </div>
            )}

            {/* Color Selector — Mobile Only */}
            {qty === 1 && product.color_options && product.color_options.length > 0 && (
              <div className={`${styles.colorSelector} ${styles.mobileColorSelector}`}>
                <p className={styles.colorLabel} style={{ textAlign: 'center', marginBottom: '12px', fontSize: '15px' }}>Couleur : <strong>{selectedColors[0]?.name || 'Veuillez choisir'}</strong></p>
                <div className={`${styles.colorList} ${hasShake ? styles.shake : ''}`} style={{ justifyContent: 'center', position: 'relative' }}>
                  {hasShake && (
                    <div className={styles.colorTooltip}>
                      Veuillez choisir une couleur pour continuer
                    </div>
                  )}
                  {product.color_options.map(co => (
                    <button
                      key={co.id}
                      disabled={co.isAvailable === false}
                      className={`${styles.colorCircle} ${selectedColors[0]?.id === co.id ? styles.colorCircleActive : ''} ${co.isAvailable === false ? styles.colorDisabled : ''}`}
                      onClick={() => {
                        if (selectedColors[0]?.id === co.id) return;
                        const newColors = [co];
                        setSelectedColors(newColors);
                        setLastSelectedColor(co);
                        setActiveIdx(colorImageIndex[co.id] ?? 0);
                        setAutoPlayStopped(true);
                      }}
                      style={co.hex2 ? { background: `linear-gradient(135deg, ${co.hex1} 50%, ${co.hex2} 50%)`, width: '36px', height: '36px' } : { background: co.hex1, width: '36px', height: '36px' }}
                      title={co.name}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT — Buy box */}
          <div className={styles.buyBox}>
            <div className={styles.desktopHeader}>
              {/* Badge + meta */}
              {product.badge && (
                <div className={styles.heroBadge}>{product.badge}</div>
              )}
              <div className={styles.metaRow}>
                {product.categories?.name && <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 mb-2 uppercase tracking-wide">{product.categories.name}</span>}
              </div>

              {/* Title */}
              <h1 className="text-2xl lg:text-3xl font-extrabold text-[#5C17E5] leading-tight tracking-tight mb-2">{product.title ?? 'hair tools'}</h1>
              
              {/* Star Rating */}
              {product.rating != null && (
                <div className="flex items-center gap-2 mt-1 mb-2">
                  <Stars rating={product.rating} />
                  <span className="text-sm font-bold text-gray-700">{Number(product.rating || 0).toFixed(1)}</span>
                  {product.review_count != null && (
                    <span className="text-sm text-gray-500">({product.review_count.toLocaleString('fr-FR')} avis)</span>
                  )}
                </div>
              )}
            </div>

            <hr className="my-5 border-gray-200" />

            {/* Buy Box */}
            <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm mb-6 flex flex-col space-y-3">
              {/* Price */}
              <div className={styles.priceBlock}>
                {hasDiscount ? (
                  <div className={styles.priceRow}>
                    <span className={styles.price}>{formatTND(discountedPrice)}</span>
                    <span className={styles.originalPrice}>{formatTND(product.price)}</span>
                    <span className={styles.saveBadge}>Économisez {product.discount}%</span>
                  </div>
                ) : (
                  <span className={styles.priceNormal}>{formatTND(product.price)}</span>
                )}
              </div>

              {/* Stock */}
              <div className={inStockBool ? "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-green-50 text-green-700 text-sm font-semibold w-fit border border-green-100" : "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 text-red-700 text-sm font-semibold w-fit border border-red-100"}>
                {inStockBool ? <><CheckCircle2 size={16} /> En stock</> : (product.is_active === false ? '✗ Indisponible' : '✗ Rupture de stock')}
              </div>

              {/* Quantity Breaks (Offres de quantité) */}
              {product.quantity_breaks && product.quantity_breaks.length > 0 && inStockBool && (
                <div className={styles.qbreaksContainer}>
                  <p className={styles.qbreaksTitle}>Offres spéciales :</p>
                  <div className={styles.qbreaksList}>
                    {/* Option 1: Standard */}
                    <div 
                      className={`${styles.qbreakItem} ${qty === 1 ? styles.qbreakActive : ''}`}
                      onClick={() => setQty(1)}
                    >
                      <div className={styles.qbreakRadio}>
                        <div className={styles.qbreakRadioInner} />
                      </div>
                      <div className={styles.qbreakInfo}>
                        <span className={styles.qbreakQty}>1 unité</span>
                        <span className={styles.qbreakPrice}>{formatTND(discountedPrice || product.price)}</span>
                      </div>
                      <span className={styles.qbreakLabel}>Prix standard</span>
                    </div>

                    {/* Options: Breaks */}
                    {product.quantity_breaks.map((qb, idx) => (
                      <div 
                        key={idx}
                        className={`${styles.qbreakItem} ${qty === qb.min_qty ? styles.qbreakActive : ''}`}
                        onClick={() => setQty(qb.min_qty)}
                      >
                        <div className={styles.qbreakRadio}>
                          <div className={styles.qbreakRadioInner} />
                        </div>
                        <div className={styles.qbreakInfo}>
                          <span className={styles.qbreakQty}>{qb.min_qty} unités</span>
                          <span className={styles.qbreakTotal}>{formatTND(qb.total_price)}</span>
                          
                          {/* Multi-color selection INSIDE the card when active */}
                          {qty === qb.min_qty && product.color_options && (
                            <div className={styles.qbreakColors}>
                              {Array.from({ length: qb.min_qty }).map((_, uIdx) => (
                                <div key={uIdx} className={styles.qbreakColorRow}>
                                  <span className={styles.qbreakColorLabel}>Paire {uIdx + 1} :</span>
                                  <div className={styles.colorListSmall}>
                                    {product.color_options?.map(co => (
                                      <button
                                        key={co.id}
                                        type="button"
                                        disabled={co.isAvailable === false}
                                        className={`${styles.colorCircleSmall} ${selectedColors[uIdx]?.id === co.id ? styles.colorCircleSmallActive : ''} ${co.isAvailable === false ? styles.colorDisabled : ''}`}
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          if (selectedColors[uIdx]?.id === co.id) return;
                                          const newColors = [...selectedColors];
                                          newColors[uIdx] = co;
                                          setSelectedColors(newColors);
                                          setLastSelectedColor(co);
                                          setActiveIdx(colorImageIndex[co.id] ?? 0);
                                          setAutoPlayStopped(true);
                                        }}
                                        style={co.hex2 ? { background: `linear-gradient(135deg, ${co.hex1} 50%, ${co.hex2} 50%)` } : { background: co.hex1 }}
                                        title={co.name}
                                      />
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                        {qb.label && <span className={styles.qbreakPromoBadge}>{qb.label}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Selection des couleurs après l'offre — Desktop Only */}
              {qty === 1 && product.color_options && product.color_options.length > 0 && (
                <div className={`${styles.colorSelector} ${styles.desktopColorSelector}`}>
                  <p className={styles.colorLabel}>Couleur : <strong>{selectedColors[0]?.name || 'Veuillez choisir'}</strong></p>
                  <div className={`${styles.colorList} ${hasShake ? styles.shake : ''}`} style={{ position: 'relative' }}>
                    {hasShake && (
                      <div className={styles.colorTooltip}>
                        Veuillez choisir une couleur pour continuer
                      </div>
                    )}
                    {product.color_options.map(co => (
                      <button
                        key={co.id}
                        disabled={co.isAvailable === false}
                        className={`${styles.colorCircle} ${selectedColors[0]?.id === co.id ? styles.colorCircleActive : ''} ${co.isAvailable === false ? styles.colorDisabled : ''}`}
                        onClick={() => {
                          if (selectedColors[0]?.id === co.id) return;
                          const newColors = [co];
                          setSelectedColors(newColors);
                          setLastSelectedColor(co);
                          setActiveIdx(colorImageIndex[co.id] ?? 0);
                          setAutoPlayStopped(true);
                        }}
                        style={co.hex2 ? { background: `linear-gradient(135deg, ${co.hex1} 50%, ${co.hex2} 50%)` } : { background: co.hex1 }}
                        title={co.name}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity Selector (Show only if no breaks) */}
              {inStockBool && (!product.quantity_breaks || product.quantity_breaks.length === 0) && (
                <div className={styles.qtyRow}>
                  <span className={styles.qtyLabel}>Quantité :</span>
                  <div className={styles.qtyControl}>
                    <button className={styles.qtyBtn} onClick={() => setQty(q => Math.max(1, q - 1))}>
                      <Minus size={14} />
                    </button>
                    <span className={styles.qtyValue}>{qty}</span>
                    <button className={styles.qtyBtn} onClick={() => setQty(q => Math.min(product.stock ?? 99, q + 1))}>
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* UX Action Buttons Structure */}
              <div className="flex flex-col gap-3 w-full mt-6">
                {/* Primary CTA */}
                <button
                  className="w-full bg-[#5C17E5] hover:bg-purple-700 text-white font-bold py-4 rounded-xl shadow-lg transition-transform active:scale-95 text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  onClick={handleBuyNow}
                  disabled={!inStockBool}
                >
                  <span>Passer la commande</span>
                  <ArrowRight size={20} />
                </button>

                {/* Secondary & Wishlist Row */}
                <div className="flex items-center gap-3 w-full">
                  <button
                    className="flex-1 border-2 border-[#1e1035] text-[#1e1035] hover:bg-purple-50 font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleAddToCart}
                    disabled={!inStockBool}
                  >
                    <ShoppingBag size={20} />
                    <span>{inCart ? 'Ajouté au panier ✓' : 'Ajouter au panier'}</span>
                  </button>

                  <button
                    className={`h-[50px] w-[50px] shrink-0 border rounded-xl transition-colors flex items-center justify-center ${
                      wishlisted
                        ? 'border-pink-500 bg-pink-50 text-pink-600'
                        : 'border-gray-200 hover:border-pink-300 hover:bg-pink-50 text-gray-600 hover:text-pink-600'
                    }`}
                    onClick={handleWishlist}
                    title="Ajouter aux favoris"
                  >
                    <Heart size={20} fill={wishlisted ? 'currentColor' : 'none'} />
                  </button>
                </div>
              </div>
            </div>

            {/* Feature bullets */}
            {featuresList.length > 0 && (
              <ul className="space-y-3.5 my-4">
                {featuresList.map((f, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-[#5C17E5] mt-1" />
                    <span className="text-sm text-slate-700 leading-relaxed">{f}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Trust badges */}
            <div className={styles.trustRow}>
              <div className={styles.trustItem}>
                <Truck size={16} className={styles.trustIcon} />
                <div>
                  <p className={styles.trustTitle}>Livraison Gratuite</p>
                  <p className={styles.trustSub}>Partout en Tunisie</p>
                </div>
              </div>
              <div className={styles.trustItem}>
                <RotateCcw size={16} className={styles.trustIcon} />
                <div>
                  <p className={styles.trustTitle}>Retours 30 jours</p>
                  <p className={styles.trustSub}>Satisfaction garantie</p>
                </div>
              </div>
              <div className={styles.trustItem}>
                <ShieldCheck size={16} className={styles.trustIcon} />
                <div>
                  <p className={styles.trustTitle}>Paiement Sécurisé</p>
                  <p className={styles.trustSub}>Livraison à domicile</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ══════════ PRODUCT HIGHLIGHTS STRIP ══════════ */}
        <div className="bg-[#1e1035] rounded-2xl p-8 mt-12 mb-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-purple-400 mb-3">
                <Sparkles size={22} />
              </div>
              <p className="text-xs font-bold text-white text-center uppercase tracking-wider">Qualité Premium</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-purple-400 mb-3">
                <Banknote size={22} />
              </div>
              <p className="text-xs font-bold text-white text-center uppercase tracking-wider">Paiement à la Livraison</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-purple-400 mb-3">
                <Truck size={22} />
              </div>
              <p className="text-xs font-bold text-white text-center uppercase tracking-wider">Livraison Rapide</p>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-purple-400 mb-3">
                <Headset size={22} />
              </div>
              <p className="text-xs font-bold text-white text-center uppercase tracking-wider">Service Client</p>
            </div>
          </div>
        </div>

        {/* ══════════ RELATED PRODUCTS ══════════ */}
        {related.length > 0 && (
          <div className="mt-16 mb-16 max-w-7xl mx-auto px-4">
            <h2 className="text-2xl font-extrabold text-[#1e1035] mb-8 text-left">Vous aimerez aussi</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {related.map(p => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}

        {/* ══════════ DESCRIPTION + SPECS ══════════ */}
        {(product.description || specEntries.length > 0) && (
          <div className={styles.detailsSection}>
            {product.description && (
              <div className={styles.descCard}>
                <h2 className={styles.sectionTitle}>À propos de ce produit</h2>
                <p className={styles.descText}>{product.description}</p>
              </div>
            )}
            {specEntries.length > 0 && (
              <div className={styles.specsCard}>
                <h2 className={styles.sectionTitle}>Caractéristiques techniques</h2>
                <table className={styles.specsTable}>
                  <tbody>
                    {specEntries.map(([key, val]) => (
                      <tr key={key} className={styles.specRow}>
                        <td className={styles.specKey}>{key}</td>
                        <td className={styles.specVal}>{val}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ══════════ MOBILE STICKY BOTTOM CTA ══════════ */}
        {/* Hidden on desktop (CSS), replaces actions on mobile */}
        <div className={`${styles.mobileCta} bg-white/90 backdrop-blur-md border-t border-gray-100 z-50`}>
          <div className={styles.mobilePriceBlock}>
            <span className={styles.mobilePriceLabel}>Prix</span>
            {hasDiscount ? (
              <>
                <span className={styles.mobilePriceVal}>{formatTND(discountedPrice)}</span>
                <span className={styles.mobileOrigPrice}>{formatTND(product.price)}</span>
              </>
            ) : (
              <span className={styles.mobilePriceValNormal}>{formatTND(product.price)}</span>
            )}
          </div>
          <button
            className="bg-[#5C17E5] text-white font-bold py-3 px-6 rounded-full shadow-lg w-full max-w-[200px] text-center active:scale-95 transition-transform flex items-center justify-center gap-2"
            onClick={handleBuyNow}
            disabled={!inStockBool}
          >
            {selectedColors[0] && (
              <div style={{
                width: 14, height: 14, borderRadius: '50%',
                background: selectedColors[0].hex2 ? `linear-gradient(135deg, ${selectedColors[0].hex1} 50%, ${selectedColors[0].hex2} 50%)` : selectedColors[0].hex1,
                border: '1px solid rgba(255,255,255,0.4)',
                marginRight: '2px'
              }} />
            )}
            <ShoppingBag size={16} />
            {inStockBool ? 'Commander' : 'Rupture'}
          </button>
        </div>

      </div>
    </div>
  );
}
