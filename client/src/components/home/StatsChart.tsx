'use client';

import { useState, useEffect } from 'react';
import { Activity, Star, CheckCircle } from 'lucide-react';

export default function StatsChart() {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const stats = [
    { label: "Réduction des dommages thermiques", value: 87 },
    { label: "Satisfaction client", value: 96 },
    { label: "Contrôle des frisottis", value: 92 },
    { label: "Tenue longue durée", value: 89 }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 animate-fade-up">
      <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-soft border border-[#D4C6FF]/30 flex flex-col lg:flex-row items-center gap-12">
        
        {/* Left Side: Context */}
        <div className="lg:w-1/3">
          <div className="inline-flex items-center space-x-2 bg-[#EBE4FF] px-3 py-1 rounded-full mb-4">
            <Activity className="h-4 w-4 text-[#5C17E5]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C17E5]">Prouvé cliniquement</span>
          </div>
          <h2 className="text-3xl font-bold mb-4 text-[#1E0A3C] leading-[1.15]">Pourquoi nos appareils se distinguent</h2>
          <p className="text-[#4A4A4A] mb-6 leading-relaxed text-[15px]">
            Nous ne faisons pas que promettre des résultats, nous les mesurons. Nos capteurs intelligents et notre technologie ionique garantissent des cheveux sains, brillants et parfaitement coiffés.
          </p>
          
          {/* Progress Ring */}
          <div className="flex items-center gap-4 bg-[#F4F0FF] p-4 rounded-2xl border border-[#D4C6FF]/50">
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-[#D4C6FF]"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#5C17E5] transition-all duration-1000 ease-out"
                  strokeWidth="3"
                  strokeDasharray={isLoaded ? "98, 100" : "0, 100"}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-sm font-bold text-[#1E0A3C]">4.9</span>
              </div>
            </div>
            <div>
              <p className="font-bold text-[#1E0A3C]">Note globale</p>
              <div className="flex text-[#5C17E5]">
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
                <Star className="w-4 h-4 fill-current" />
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Animated Bars */}
        <div className="lg:w-2/3 w-full space-y-6">
          {stats.map((stat, index) => (
            <div key={index} className="w-full">
              <div className="flex justify-between text-sm font-semibold mb-2 text-[#1E0A3C]">
                <span className="flex items-center">
                  <CheckCircle className="w-4 h-4 mr-2 text-[#5C17E5]" />
                  {stat.label}
                </span>
                <span className="text-[#5C17E5]">{isLoaded ? stat.value : 0}%</span>
              </div>
              <div className="h-3 w-full bg-[#EBE4FF] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-[#8B5CF6] to-[#5C17E5] transition-all duration-1000 ease-out rounded-full"
                  style={{ width: isLoaded ? `${stat.value}%` : '0%' }}
                ></div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
