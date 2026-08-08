'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useCreateOrder } from '@/hooks/useOrders';
import { Check, Loader2, ShieldCheck, Truck, CreditCard, Lock } from 'lucide-react';
import styles from './CheckoutForm.module.css';
import { fbEvent, trackPurchase } from '@/components/analytics/FacebookPixel';
import { buildPurchaseContents } from '@/lib/meta-purchase';

const CITIES = [
  'Ariana', 'Béja', 'Ben Arous', 'Bizerte', 'Gabès', 'Gafsa', 'Jendouba', 'Kairouan',
  'Kasserine', 'Kebili', 'Le Kef', 'Mahdia', 'Manouba', 'Medenine', 'Monastir', 'Nabeul',
  'Sfax', 'Sidi Bouzid', 'Siliana', 'Sousse', 'Tataouine', 'Tozeur', 'Tunis', 'Zaghouan'
];

interface CheckoutFormProps {
  onSuccess: (orderId: string) => void;
}

export default function CheckoutForm({ onSuccess }: CheckoutFormProps) {
  const { items, total, clearCart } = useCart();
  const { createOrder, loading } = useCreateOrder();
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const icEventId = React.useRef<string | null>(null);

  // Fire InitiateCheckout once when form mounts (user is in checkout)
  useEffect(() => {
    if (!icEventId.current) {
      icEventId.current = `ic-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }
    const contents = buildPurchaseContents(items);
    fbEvent.initiateCheckout({
      value:     total,
      num_items: items.reduce((s, i) => s + i.quantity, 0),
      content_ids: items.map(i => String(i.product.id)),
      contents,
    }, icEventId.current);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [formData, setFormData] = useState({
    prenom: '',
    nom: '',
    email: '',
    adresse: '',
    code_postal: '',
    ville: '',
    telephone: '',
    pays: 'Tunisie',
    saveInfo: false,
    identicalBilling: true,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target as HTMLInputElement;
    const val = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value;
    setFormData(prev => ({ ...prev, [name]: val }));
  };

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (isSubmitting) return;
  setIsSubmitting(true);

    if (!formData.nom || !formData.email || !formData.adresse || !formData.ville || !formData.telephone) {
      setErrorLocal('Veuillez remplir tous les champs obligatoires.');
      setIsSubmitting(false);
      return;
    }

    const phoneRegex = /^(?:\+216\s?)?[24579]\d{7}$/;
    if (!phoneRegex.test(formData.telephone.trim())) {
      setErrorLocal('Veuillez entrer un numéro de téléphone tunisien valide (ex: 27 131 431 ou +216 27 131 431).');
      setIsSubmitting(false);
      return;
    }

    setErrorLocal(null);

    // Enrich InitiateCheckout with user data right before proceeding
    const formContents = buildPurchaseContents(items);
    let formattedPhone = formData.telephone.replace(/\D/g, '');
    if (!formattedPhone.startsWith('216')) formattedPhone = '216' + formattedPhone;
    
    fbEvent.initiateCheckout({
      value:     total,
      num_items: items.reduce((s, i) => s + i.quantity, 0),
      content_ids: items.map(i => String(i.product.id)),
      contents: formContents,
      email: formData.email,
      phone: formattedPhone,
    }, icEventId.current || undefined);

    const payload = {
      customer_name: `${formData.prenom} ${formData.nom}`.trim(),
      customer_email: formData.email,
      phone: formData.telephone,
      city: formData.ville,
      postal_code: formData.code_postal,
      country: formData.pays,
      address: formData.adresse,
      items: items.map(item => ({
        product_id: item.product.id,
        quantity: item.quantity,
        selected_color: item.selected_color,
      })),
    };

  const result = await createOrder(payload);

  if (result) {
      const actualTotal = (result as any).total_price ?? total;
      const contents = buildPurchaseContents(items);

      // Save user data for EMQ improvements
      localStorage.setItem('nyvara_user_email', formData.email);
      localStorage.setItem('nyvara_user_phone', formData.telephone);

      // Fire Purchase on both client pixel + server CAPI for reliable attribution
      await trackPurchase({
        order_id:    String(result.id ?? Date.now()),
        value:       actualTotal,
        email:       formData.email,
        phone:       formData.telephone,
        first_name:  formData.prenom || undefined,
        last_name:   formData.nom,
        city:        formData.ville,
        country:     formData.pays,
        content_ids: items.map(i => String(i.product.id)),
        contents,
        num_items:   items.reduce((s, i) => s + i.quantity, 0),
      });
    clearCart();
    onSuccess(result.id);
    setIsSubmitting(false);
  } else {
    setErrorLocal('Erreur lors de la commande. Veuillez réessayer.');
    setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <form id="checkout-form" onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Form Sections */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* SECTION: Livraison */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4 mb-6">
            <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">1</span>
              Adresse de livraison
            </h3>
            
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Pays/région</label>
              <select 
                name="pays" 
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                value={formData.pays}
                onChange={handleChange}
              >
                <option value="Tunisie">Tunisie</option>
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Prénom (optionnel)</label>
                <input
                  type="text"
                  name="prenom"
                  placeholder="Prénom"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                  value={formData.prenom}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Nom *</label>
                <input
                  type="text"
                  name="nom"
                  placeholder="Nom"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Adresse *</label>
              <input
                type="text"
                name="adresse"
                placeholder="Votre adresse complète"
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                value={formData.adresse}
                onChange={handleChange}
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Code postal (optionnel)</label>
                <input
                  type="text"
                  name="code_postal"
                  placeholder="Code postal"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                  value={formData.code_postal}
                  onChange={handleChange}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Ville *</label>
                <select
                  name="ville"
                  className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                  value={formData.ville}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>Sélectionnez une ville</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">Téléphone *</label>
              <input
                type="tel"
                name="telephone"
                placeholder="Ex: 27 131 431"
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                value={formData.telephone}
                onChange={handleChange}
                required
                pattern="^(?:\+216\s?)?[24579]\d{7}$"
                title="Veuillez entrer un numéro de téléphone tunisien valide (ex: 27 131 431)."
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">E-mail *</label>
              <input
                type="email"
                name="email"
                placeholder="E-mail pour le suivi"
                className="w-full bg-white border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:border-transparent transition-all"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <label className="flex items-center gap-2 mt-2 cursor-pointer">
              <input
                type="checkbox"
                name="saveInfo"
                className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500"
                checked={formData.saveInfo}
                onChange={handleChange}
              />
              <span className="text-sm text-gray-600">Sauvegarder mes coordonnées pour la prochaine fois</span>
            </label>
          </div>

          {/* SECTION: Mode d'expédition */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4 mb-6">
            <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">2</span>
              Mode d'expédition
            </h3>
            <div className="border-2 border-purple-600 bg-purple-50/30 rounded-xl p-4 flex items-center justify-between font-medium cursor-pointer">
              <div className="flex items-center gap-3">
                <Truck size={20} className="text-purple-700" />
                <span className="text-gray-900">Livraison Standard</span>
              </div>
              <span className="text-green-600 font-bold">Gratuit</span>
            </div>
          </div>

          {/* SECTION: Paiement */}
          <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4 mb-6">
            <h3 className="font-bold text-lg text-gray-900 mb-4 flex items-center gap-2">
              <span className="bg-purple-100 text-purple-700 w-6 h-6 rounded-full flex items-center justify-center text-sm">3</span>
              Paiement
            </h3>
            <p className="text-sm text-gray-500 mb-2">Toutes les transactions sont sécurisées et chiffrées.</p>
            <div className="border-2 border-purple-600 bg-purple-50/30 rounded-xl p-4 flex flex-col font-medium cursor-pointer">
              <div className="flex items-center gap-3 mb-1">
                <CreditCard size={20} className="text-purple-700" />
                <span className="text-gray-900">Paiement à la livraison</span>
              </div>
              <span className="text-sm text-gray-600 ml-8 font-normal">Payez en espèces dès réception de votre commande.</span>
            </div>
            
            <div className="mt-4 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-semibold text-gray-700 mb-3">Adresse de facturation</h4>
              <div className="border border-gray-200 bg-gray-50/50 rounded-xl p-4 flex items-center gap-3">
                <div className="w-5 h-5 rounded-full border-4 border-purple-600 flex items-center justify-center bg-white shrink-0" />
                <span className="text-sm text-gray-700">Identique à l'adresse de livraison</span>
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: Sticky Summary & Button */}
        <div className="lg:col-span-5">
          <div className="sticky top-24">
            <div className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-md space-y-6">
              <h2 className="font-bold text-xl text-gray-900 border-b border-gray-100 pb-4">Récapitulatif</h2>
              
              {/* Product Items List */}
              <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-2">
                {items.map((item, idx) => {
                  const imageUrl = item.selected_color?.image_url || item.product.image_url;
                  const price = (item.product.discount != null && item.product.discount > 0)
                    ? Math.round((item.product.price ?? 0) * (1 - item.product.discount / 100))
                    : (item.product.price ?? 0);
                  
                  return (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="relative w-16 h-16 bg-gray-50 rounded-lg border border-gray-100 overflow-hidden shrink-0">
                        {imageUrl && (
                          <Image 
                            src={imageUrl} 
                            alt={item.product.title ?? 'Produit'}
                            fill
                            className="object-cover"
                          />
                        )}
                        <span className="absolute -top-2 -right-2 bg-gray-500 text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center z-10 border-2 border-white">
                          {item.quantity}
                        </span>
                      </div>
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-gray-900 line-clamp-1">{item.product.title ?? 'Lunettes'}</h4>
                        {item.selected_color?.name && <p className="text-xs text-gray-500 mt-0.5">Couleur: {item.selected_color.name}</p>}
                      </div>
                      <div className="text-sm font-medium text-gray-900 shrink-0">
                        {(price * item.quantity).toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-4 border-t border-gray-100">
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Sous-total</span>
                  <span>{total.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND</span>
                </div>
                <div className="flex justify-between text-gray-600 text-sm">
                  <span>Livraison</span>
                  <span className="text-green-600 font-medium">Gratuit</span>
                </div>
              </div>

              <div className="flex justify-between items-end pt-4 border-t border-gray-200">
                <span className="text-base text-gray-900 font-medium">Total</span>
                <span className="text-xl font-bold text-gray-900">
                  {total.toLocaleString('fr-TN', { minimumFractionDigits: 3 })} TND
                </span>
              </div>

              {errorLocal && <p className="text-red-500 text-sm text-center bg-red-50 p-2 rounded-lg">{errorLocal}</p>}

              {/* Submit Button */}
              <button 
                type="submit" 
                form="checkout-form"
                disabled={loading || items.length === 0 || isSubmitting}
                className="w-full bg-[#1e1035] hover:bg-[#2a1748] text-white font-bold py-4 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 text-base tracking-wide flex items-center justify-center gap-2 mt-4 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    Traitement...
                  </>
                ) : (
                  <>
                    <Lock size={18} className="opacity-80" />
                    VALIDER LE PAIEMENT
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-gray-500 text-xs font-medium">
                <ShieldCheck size={16} className="text-green-600" />
                <span>Paiement 100% sécurisé à la livraison</span>
              </div>

            </div>
          </div>
        </div>

      </form>
    </div>
  );
}
