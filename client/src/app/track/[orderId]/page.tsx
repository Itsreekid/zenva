'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Hourglass, CheckCircle2, Package, Truck, Home } from 'lucide-react';
import Link from 'next/link';
import styles from './TrackOrder.module.css';

interface OrderData {
  id: string;
  customer_name: string;
  cosmos_status: string;
  cosmos_barcode: string | null;
}

// 5 Stages Definition
const STAGES = [
  { id: 'stage-1', label: 'En attente',    icon: Hourglass,    desc: 'Nous allons vous appeler pour confirmer votre commande avant de la traiter.' },
  { id: 'stage-2', label: 'Confirmée',     icon: CheckCircle2, desc: 'Commande confirmée. Envoi en cours vers notre centre logistique.' },
  { id: 'stage-3', label: 'En préparation',icon: Package,      desc: 'Votre commande est en cours d\'emballage et de préparation.' },
  { id: 'stage-4', label: 'Expédiée',      icon: Truck,        desc: 'Votre commande a quitté notre entrepôt et est en route.' },
  { id: 'stage-5', label: 'Livrée',        icon: Home,         desc: 'Votre commande a été livrée avec succès à votre adresse.' },
];

export default function TrackOrderPage() {
  const params = useParams();
  const orderId = params.orderId as string;

  const [order, setOrder] = useState<OrderData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderId) return;

    const fetchOrder = async () => {
      const res = await fetch(`/api/orders/${orderId}`);
      const json = await res.json();
      const data = json.data;
      if (!res.ok || !data) {
        setError('Commande introuvable.');
      } else {
        setOrder(data);
      }
      setLoading(false);
    };

    fetchOrder();
  }, [orderId]);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.inner} style={{ textAlign: 'center' }}>
          Chargement des informations de suivi...
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className={styles.page}>
        <div className={styles.inner} style={{ textAlign: 'center' }}>
          <h1 className={styles.title}>Erreur</h1>
          <p className={styles.orderInfo}>{error}</p>
          <Link href="/shop" className={styles.returnBtn}>Retour à la boutique</Link>
        </div>
      </div>
    );
  }

  // Determine Current Stage Level (1 to 5)
  let currentLevel = 1;
  const status = order.cosmos_status || 'pending';
  const hasBarcode = !!order.cosmos_barcode;

  if (status === 'delivered' || status === 'Livré') {
    currentLevel = 5;
  } else if (status === 'in-delivery' || status === 'shipped' || status === 'Tentative 1' || status === 'Tentative 2') {
    currentLevel = 4;
  } else if (status === 'packed' || status === 'in-depot' || status === 'to-be-picked' || status === 'Au dépôt' || status === 'Emballé') {
    currentLevel = 3;
  } else if (hasBarcode && (status === 'pending' || status === 'En attente')) {
    // If it has a barcode, it means it was sent to Cosmos, so it's at least level 2 (Confirmée)
    currentLevel = 2;
  } else {
    // 'pending' and no barcode means it is awaiting admin phone confirmation
    currentLevel = 1;
  }

  // Calculate percentage for the progress line fill
  // 5 stages = 4 segments. If level = 1, fill is 0%. If level = 3, fill is 50% (2 segments out of 4).
  const fillPercentage = ((currentLevel - 1) / (STAGES.length - 1)) * 100;

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <h1 className="font-editorial text-4xl md:text-5xl text-center mb-6 text-gray-900">Suivi de commande</h1>
        
        <div className="text-center text-sm text-gray-500 mb-12 leading-relaxed">
          Numéro de suivi : <strong className="font-medium text-gray-900">{order.cosmos_barcode || `NYV-${order.id.slice(0, 8).toUpperCase()}`}</strong><br/>
          Affiché pour : <strong className="font-medium text-gray-900">{order.customer_name}</strong>
        </div>

        <div className="bg-white border border-purple-100 shadow-xl shadow-purple-900/5 rounded-2xl p-8 md:p-12 relative mb-12">
          {/* Progress Visuals */}
          <div className="relative flex flex-col md:flex-row justify-between mb-16 z-10 gap-8 md:gap-0 pl-6 md:pl-0">
            {/* Desktop Horizontal Line / Mobile Vertical Line */}
            <div className="absolute left-[39px] md:left-[5%] md:right-[5%] top-0 bottom-0 md:top-6 md:bottom-auto w-[2px] md:w-auto md:h-[2px] bg-gray-200 -z-10" />
            
            <div 
              className="absolute left-[39px] md:left-[5%] top-0 md:top-6 w-[2px] md:w-auto md:h-[2px] bg-purple-600 -z-10 transition-all duration-500 ease-in-out"
              style={{
                height: typeof window !== 'undefined' && window.innerWidth < 768 ? `${fillPercentage}%` : '2px',
                width: typeof window !== 'undefined' && window.innerWidth >= 768 ? `${fillPercentage}%` : '2px'
              }}
            />

            {/* Stages */}
            {STAGES.map((stage, index) => {
              const level = index + 1;
              const isCompleted = level < currentLevel;
              const isActive = level === currentLevel;
              const Icon = stage.icon;
              
              return (
                <div key={stage.id} className="flex flex-row md:flex-col items-center gap-4 md:gap-2 relative w-full md:w-auto">
                  {isActive ? (
                    <div className="w-12 h-12 shrink-0 rounded-full border-2 border-purple-600 bg-purple-50 flex items-center justify-center text-purple-700 shadow-sm relative z-10">
                      <Icon className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                  ) : isCompleted ? (
                    <div className="w-12 h-12 shrink-0 rounded-full border-2 border-purple-600 bg-purple-600 flex items-center justify-center text-white relative z-10">
                      <Icon className="w-5 h-5" strokeWidth={2.5} />
                    </div>
                  ) : (
                    <div className="w-12 h-12 shrink-0 rounded-full border-2 border-gray-200 bg-white flex items-center justify-center text-gray-400 relative z-10">
                      <Icon className="w-5 h-5" strokeWidth={2} />
                    </div>
                  )}

                  {isActive ? (
                    <span className="bg-purple-100 text-purple-800 text-xs font-bold px-3 py-1 rounded-full text-center">
                      {stage.label}
                    </span>
                  ) : isCompleted ? (
                    <span className="text-purple-600 text-xs font-semibold px-3 py-1 text-center">
                      {stage.label}
                    </span>
                  ) : (
                    <span className="text-gray-400 text-xs font-medium px-3 py-1 text-center">
                      {stage.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Status Details */}
          <div className="text-center border-t border-gray-100 pt-10">
            <div className="text-[15px] font-semibold text-gray-900 mb-1">État actuel :</div>
            <h2 className="font-editorial text-[#1e1035] font-extrabold text-2xl tracking-wide uppercase mb-3">
              {STAGES[currentLevel - 1].label}
            </h2>
            <p className="text-gray-600 font-medium text-sm leading-relaxed max-w-md mx-auto">
              {STAGES[currentLevel - 1].desc}
            </p>
          </div>
        </div>

        <div className="text-center mt-12">
          <Link 
            href="/shop" 
            className="inline-flex items-center justify-center bg-[#1e1035] hover:bg-[#2a1748] text-white font-bold py-3 px-8 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 active:scale-[0.98] text-sm tracking-wide uppercase"
          >
            Retour à la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
