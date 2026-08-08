import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, User, Sparkles, ArrowRight, PlayCircle, 
  Wind, ShieldCheck, Truck, RefreshCw, Cpu, Star, StarHalf, Heart,
  TrendingUp, Activity, CheckCircle
} from 'lucide-react';

const Navbar = () => {
  return (
    <nav className="sticky top-0 z-50 bg-[#F4F0FF]/90 backdrop-blur-md border-b border-[#D4C6FF]/30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center cursor-pointer">
            <img src="6c33ff26-91b6-4436-b56f-cde207c703bd-removebg-preview.png" alt="ZENVA Logo" className="h-8 object-contain" />
          </div>
          
          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-8 items-center">
            <a href="#" className="text-[#1E0A3C] font-medium hover:text-[#8B5CF6] transition-colors">Hair Tools</a>
            <a href="#" className="text-[#1E0A3C]/70 font-medium hover:text-[#8B5CF6] transition-colors">Accessories</a>
            <a href="#" className="text-[#1E0A3C]/50 font-medium hover:text-[#8B5CF6] transition-colors relative">
              Skincare
              <span className="absolute -top-3 -right-6 bg-[#EBE4FF] text-[#1E0A3C] text-[10px] font-bold px-2 py-0.5 rounded-full">SOON</span>
            </a>
          </div>

          {/* Icons */}
          <div className="flex items-center space-x-5">
            <button className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors">
              <Search className="h-5 w-5" />
            </button>
            <button className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors">
              <User className="h-5 w-5" />
            </button>
            <button className="text-[#1E0A3C] hover:text-[#8B5CF6] transition-colors relative">
              <ShoppingBag className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 bg-[#5C17E5] text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center">2</span>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

const HeroSection = () => {
  return (
    <section className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
      <div className="bg-[#EBE4FF]/50 rounded-3xl overflow-hidden flex flex-col lg:flex-row items-center relative">
        
        {/* Decorative element */}
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-[#8B5CF6]/20 rounded-full blur-3xl"></div>

        <div className="lg:w-1/2 p-8 lg:p-16 z-10">
          <div className="inline-flex items-center space-x-2 bg-[#F4F0FF] px-3 py-1 rounded-full mb-6 border border-[#D4C6FF]/50">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5C17E5] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#5C17E5]"></span>
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1E0A3C]">New Arrival</span>
          </div>
          <h1 className="text-4xl lg:text-6xl font-bold mb-4 leading-tight text-[#1E0A3C]">
            Salon blowouts, <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1E0A3C] to-[#8B5CF6]">zero heat damage.</span>
          </h1>
          <p className="text-[#1E0A3C]/80 text-lg mb-8 max-w-md">
            Meet the Zenva AirStyler Pro. Utilizing aerospace-grade airflow to dry and style simultaneously without extreme heat.
          </p>
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            <button className="bg-[#5C17E5] hover:bg-[#4A0BB8] text-white font-medium py-3 px-8 rounded-full transition-all duration-300 shadow-lg shadow-[#5C17E5]/30 flex items-center justify-center">
              Shop AirStyler Pro
              <ArrowRight className="ml-2 h-4 w-4" />
            </button>
            <button className="bg-[#F4F0FF] border border-[#D4C6FF] hover:border-[#1E0A3C] text-[#1E0A3C] font-medium py-3 px-8 rounded-full transition-all duration-300 flex items-center justify-center">
              Watch Demo
              <PlayCircle className="ml-2 h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="lg:w-1/2 p-8 z-10 w-full">
          <div className="relative w-full aspect-square md:aspect-[4/3] rounded-2xl overflow-hidden shadow-soft group">
            <img 
              src="https://placehold.co/800x600/8B5CF6/1E0A3C?text=AirStyler+Pro" 
              alt="AirStyler Pro" 
              className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
            />
            {/* Floating Tech Spec Badge */}
            <div className="absolute bottom-6 left-6 bg-white/80 backdrop-blur-md p-3 rounded-xl shadow-sm border border-white/50 flex items-center space-x-3">
              <div className="bg-[#EBE4FF] p-2 rounded-lg">
                <Wind className="h-5 w-5 text-[#5C17E5]" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-[#1E0A3C]/60 uppercase">Technology</p>
                <p className="text-sm font-semibold text-[#1E0A3C]">Ionic Coanda Flow</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

const TrustBanner = () => {
  return (
    <section className="bg-[#5C17E5] text-[#F4F0FF] py-10 my-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="flex flex-col items-center justify-center space-y-3">
            <ShieldCheck className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">2-Year Warranty</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <Truck className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Free Global Shipping</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <RefreshCw className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">30-Day Returns</h4>
          </div>
          <div className="flex flex-col items-center justify-center space-y-3">
            <Cpu className="h-8 w-8 text-[#A78BFA]" />
            <h4 className="font-semibold text-sm tracking-wide">Smart Heat Control</h4>
          </div>
        </div>
      </div>
    </section>
  );
};

const StatsChart = () => {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const stats = [
    { label: "Heat Damage Reduction", value: 87 },
    { label: "Customer Satisfaction", value: 96 },
    { label: "Frizz Control", value: 92 },
    { label: "Long-lasting Style", value: 89 }
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="bg-white rounded-3xl p-8 lg:p-12 shadow-soft border border-[#D4C6FF]/30 flex flex-col lg:flex-row items-center gap-12">
        
        {/* Left Side: Context */}
        <div className="lg:w-1/3">
          <div className="inline-flex items-center space-x-2 bg-[#EBE4FF] px-3 py-1 rounded-full mb-4">
            <Activity className="h-4 w-4 text-[#5C17E5]" />
            <span className="text-xs font-semibold uppercase tracking-wider text-[#5C17E5]">Clinically Proven</span>
          </div>
          <h2 className="text-3xl font-bold mb-4 text-[#1E0A3C]">Why Our Tools Win</h2>
          <p className="text-[#1E0A3C]/80 mb-6">
            We don't just promise results; we measure them. Our smart sensors and ionic technology ensure your hair stays healthy, shiny, and perfectly styled.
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
              <p className="font-bold text-[#1E0A3C]">Overall Rating</p>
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
};

const FeaturedProducts = () => {
  const products = [
    { id: 1, name: "Zenva Ionic Pro Dryer", desc: "Ultra-fast drying with frizz control.", price: 195.00, rating: 128, img: "https://placehold.co/400x400/EBE4FF/1E0A3C?text=Ionic+Dryer", bestseller: false },
    { id: 2, name: "Titanium Wave Wand", desc: "Effortless beach waves in minutes.", price: 89.00, rating: 452, img: "https://placehold.co/400x400/8B5CF6/1E0A3C?text=Wave+Wand", bestseller: true },
    { id: 3, name: "SilkIPL Laser Epilator", desc: "Painless, permanent results at home.", price: 249.00, rating: 89, img: "https://placehold.co/400x400/EBE4FF/1E0A3C?text=Laser+Epilator", bestseller: false },
    { id: 4, name: "Sonic Scalp Stimulator", desc: "Boosts circulation for healthy growth.", price: 45.00, rating: 312, img: "https://placehold.co/400x400/8B5CF6/1E0A3C?text=Scalp+Massager", bestseller: false },
  ];

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row justify-between items-end mb-10">
        <div>
          <h2 className="text-3xl font-bold mb-2 text-[#1E0A3C]">Professional Hair Tools</h2>
          <p className="text-[#1E0A3C]/70">Salon-grade technology designed for your daily routine.</p>
        </div>
        
        {/* Category Tabs */}
        <div className="flex space-x-2 mt-6 md:mt-0 bg-[#EBE4FF]/50 p-1 rounded-full border border-[#D4C6FF]/30 overflow-x-auto hide-scroll">
          <button className="px-6 py-2 rounded-full bg-white shadow-sm text-sm font-semibold whitespace-nowrap border border-[#D4C6FF]/50 text-[#1E0A3C]">All Tools</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Stylers</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Dryers</button>
          <button className="px-6 py-2 rounded-full hover:bg-[#EBE4FF] text-[#1E0A3C]/70 text-sm font-medium transition-colors whitespace-nowrap">Epilators</button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map(product => (
          <div key={product.id} className="group bg-white rounded-2xl p-4 border border-[#D4C6FF]/40 hover:border-[#5C17E5]/50 transition-all duration-300 hover:shadow-soft flex flex-col h-full">
            <div className="relative aspect-square rounded-xl overflow-hidden mb-4 bg-[#EBE4FF]/50">
              {product.bestseller && (
                <div className="absolute top-3 left-3 bg-[#5C17E5] text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider z-10">Bestseller</div>
              )}
              <img src={product.img} alt={product.name} className="object-cover w-full h-full mix-blend-multiply transition-transform duration-500 group-hover:scale-110" />
              <button className="absolute top-3 right-3 p-2 bg-white/50 hover:bg-white backdrop-blur-md rounded-full text-[#1E0A3C] transition-colors z-10">
                <Heart className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-grow">
              <div className="flex items-center space-x-1 mb-1 text-[#5C17E5]">
                <Star className="h-3 w-3 fill-current" />
                <Star className="h-3 w-3 fill-current" />
                <Star className="h-3 w-3 fill-current" />
                <Star className="h-3 w-3 fill-current" />
                <StarHalf className="h-3 w-3 fill-current" />
                <span className="text-xs text-[#1E0A3C]/60 ml-1">({product.rating})</span>
              </div>
              <h3 className="font-semibold text-lg leading-tight mb-1 text-[#1E0A3C]">{product.name}</h3>
              <p className="text-sm text-[#1E0A3C]/70 mb-3">{product.desc}</p>
            </div>
            <div className="flex items-center justify-between mt-auto pt-4 border-t border-[#D4C6FF]/30">
              <span className="font-bold text-lg text-[#1E0A3C]">${product.price.toFixed(2)}</span>
              <button className="bg-[#EBE4FF] hover:bg-[#5C17E5] hover:text-white text-[#1E0A3C] h-10 w-10 rounded-full flex items-center justify-center transition-colors">
                <ShoppingBag className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-[#EBE4FF]/30 border-t border-[#D4C6FF]/40 pt-12 pb-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center mb-4 md:mb-0">
          <img src="6c33ff26-91b6-4436-b56f-cde207c703bd-removebg-preview.png" alt="ZENVA Logo" className="h-6 object-contain mr-2" />
        </div>
        <div className="flex space-x-6 mb-4 md:mb-0">
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5]">Hair Tools</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5]">Accessories</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5]">Epilators</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5]">Dryers</a>
        </div>
        <p className="text-sm text-[#1E0A3C]/60">&copy; 2026 Zenva Beauty Tech. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <div className="font-sans antialiased text-[#1E0A3C] bg-[#F4F0FF] min-h-screen flex flex-col">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700&display=swap');
        .font-sans { font-family: 'Outfit', sans-serif; }
        .hide-scroll::-webkit-scrollbar { display: none; }
        .hide-scroll { -ms-overflow-style: none; scrollbar-width: none; }
        .shadow-soft { box-shadow: 0 10px 40px -10px rgba(92, 23, 229, 0.1); }
      `}</style>
      
      <Navbar />
      
      <main className="flex-grow">
        <HeroSection />
        <TrustBanner />
        <StatsChart />
        <FeaturedProducts />
      </main>
      
      <Footer />
    </div>
  );
}