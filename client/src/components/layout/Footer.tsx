'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <footer className="bg-[#EBE4FF]/30 border-t border-[#D4C6FF]/40 pt-12 pb-8 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center mb-4 md:mb-0">
          <Image 
            src="/logo.png" 
            alt="Logo" 
            width={100} 
            height={30} 
            className="h-6 object-contain mr-2 w-auto" 
          />
        </div>
        <div className="flex space-x-6 mb-4 md:mb-0">
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5] transition-colors">Hair Tools</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5] transition-colors">Accessories</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5] transition-colors">Epilators</a>
          <a href="#" className="text-sm text-[#1E0A3C]/80 hover:text-[#5C17E5] transition-colors">Dryers</a>
        </div>
        <p className="text-sm text-[#1E0A3C]/60">&copy; {new Date().getFullYear()} Zenva. All rights reserved.</p>
      </div>
    </footer>
  );
}
