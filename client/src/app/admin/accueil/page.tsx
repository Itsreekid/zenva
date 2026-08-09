'use client';

import { useState, useEffect } from 'react';

export default function AccueilSettings() {
  const [isActive, setIsActive] = useState(false);
  const [promoText, setPromoText] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/admin/promo')
      .then(res => res.json())
      .then(data => {
        if (data && !data.error) {
          setIsActive(data.is_active);
          setPromoText(data.promo_text || '');
          if (data.end_time) {
            // Format for datetime-local: YYYY-MM-DDThh:mm
            const date = new Date(data.end_time);
            date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
            setEndTime(date.toISOString().slice(0, 16));
          }
        }
      })
      .catch(console.error);
  }, []);

  const setTimer = (hours: number) => {
    const date = new Date();
    date.setHours(date.getHours() + hours);
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    setEndTime(date.toISOString().slice(0, 16));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    try {
      const res = await fetch('/api/admin/promo', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          is_active: isActive,
          promo_text: promoText,
          end_time: new Date(endTime).toISOString(),
        })
      });
      
      if (res.ok) {
        setMessage('Paramètres mis à jour avec succès !');
      } else {
        setMessage('Erreur lors de la mise à jour.');
      }
    } catch (err) {
      setMessage('Erreur de connexion.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8 text-[#1e1035]">Paramètres de la page d'accueil</h1>
      
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-semibold mb-6 text-[#1e1035]">Bannière Promotionnelle</h2>
        
        <form onSubmit={handleSave} className="space-y-6">
          
          {/* Toggle */}
          <div className="flex items-center">
            <label className="relative inline-flex items-center cursor-pointer">
              <input 
                type="checkbox" 
                className="sr-only peer" 
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-purple-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#5C17E5]"></div>
              <span className="ml-3 text-sm font-medium text-gray-700">
                {isActive ? 'Bannière Activée' : 'Bannière Désactivée'}
              </span>
            </label>
          </div>

          {/* Text Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Texte Promotionnel</label>
            <input 
              type="text" 
              value={promoText}
              onChange={(e) => setPromoText(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-[#5C17E5] focus:border-[#5C17E5]"
              placeholder="ex: Offre 2 en 1 pour"
              required
            />
          </div>

          {/* Timer Controls */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Fin de la promotion (Compte à rebours)</label>
            
            <div className="flex flex-wrap gap-3 mb-3">
              <button 
                type="button" 
                onClick={() => setTimer(24)}
                className="bg-[#EBE4FF] text-[#5C17E5] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#D4C6FF] transition-colors"
              >
                + Démarrer 24h
              </button>
              <button 
                type="button" 
                onClick={() => setTimer(48)}
                className="bg-[#EBE4FF] text-[#5C17E5] px-4 py-2 rounded-lg text-sm font-semibold hover:bg-[#D4C6FF] transition-colors"
              >
                + Démarrer 48h
              </button>
            </div>

            <input 
              type="datetime-local" 
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-[#5C17E5] focus:border-[#5C17E5]"
              required
            />
          </div>

          {/* Submit */}
          <div className="pt-4 flex items-center justify-between">
            <button 
              type="submit" 
              disabled={loading}
              className="bg-[#1e1035] hover:bg-black text-white px-6 py-3 rounded-lg font-semibold transition-colors disabled:opacity-50"
            >
              {loading ? 'Sauvegarde...' : 'Sauvegarder les modifications'}
            </button>
            
            {message && (
              <span className={`text-sm font-medium ${message.includes('succès') ? 'text-green-600' : 'text-red-600'}`}>
                {message}
              </span>
            )}
          </div>

        </form>
      </div>
    </div>
  );
}
