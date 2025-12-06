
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
          
          {/* Left: Custom Logo */}
<div className="flex items-center cursor-pointer z-20 w-12" onClick={goHome}>
  <img 
    src="/assets/huzzlie-logo.png" 
    alt="Huzzlie Logo"
    className="w-10 h-10 sm:w-12 sm:h-12 object-contain"
  />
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
