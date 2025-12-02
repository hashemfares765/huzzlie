
import React from 'react';
import { Language } from '../types';

interface HeaderProps {
  lang: Language;
  setLang: (lang: Language) => void;
  goHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({ 
  lang, 
  setLang, 
  goHome, 
}) => {
  const toggleLang = () => {
    const newLang = lang === 'en' ? 'ar' : 'en';
    setLang(newLang);
    document.documentElement.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = newLang;
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-sm shadow-sm border-b border-gray-100 h-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
        <div className="flex justify-between items-center h-full relative">
          
          {/* Left: Custom Logo from Attachment */}
          <div className="flex items-center cursor-pointer z-20 w-12" onClick={goHome}>
             {/* Recreated SVG based on the Green Arch/Star Logo */}
             <svg viewBox="0 0 100 120" fill="none" stroke="#15803d" strokeWidth="4" className="w-10 h-10 sm:w-12 sm:h-12">
                {/* Base Stand */}
                <rect x="20" y="105" width="60" height="8" rx="1" fill="none" />
                <path d="M25 105 V95 M75 105 V95" strokeLinecap="round" />
                
                {/* The Arch Frame */}
                <path d="M25 95 V45 C25 20 35 10 50 10 C65 10 75 20 75 45 V95" strokeLinecap="round" strokeLinejoin="round" />
                
                {/* The Geometric Star Pattern */}
                <g transform="translate(50, 55)">
                   {/* Outer Diamond */}
                   <rect x="-18" y="-18" width="36" height="36" transform="rotate(45)" strokeWidth="3" />
                   {/* Inner Square */}
                   <rect x="-13" y="-13" width="26" height="26" strokeWidth="3" />
                   {/* Inner Star details */}
                   <path d="M-13 0 H13 M0 -13 V13" strokeWidth="2" />
                   <circle cx="0" cy="0" r="4" fill="#15803d" />
                </g>
             </svg>
          </div>

          {/* Center: Brand Name */}
          <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 text-center z-10">
            <h1 
              onClick={goHome}
              className="text-2xl font-extrabold tracking-tight text-gray-900 cursor-pointer font-sans"
            >
              Huzzlie
            </h1>
          </div>

          {/* Right: Language Toggle */}
          <div className="flex items-center z-20 justify-end w-12">
            <button 
              onClick={toggleLang}
              className="text-primary-700 font-bold text-sm bg-primary-50 hover:bg-primary-100 border border-primary-100 px-3 py-1 rounded-full transition-all shadow-sm active:scale-95 whitespace-nowrap"
            >
              {lang === 'en' ? 'عربي' : 'En'}
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
