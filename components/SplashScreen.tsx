
import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  isLoading: boolean;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ isLoading }) => {
  const [shouldRender, setShouldRender] = useState(true);

  useEffect(() => {
    if (!isLoading) {
      // Wait for animation to finish before removing from DOM
      const timer = setTimeout(() => setShouldRender(false), 700);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  if (!shouldRender) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] bg-gray-50 flex flex-col items-center justify-center transition-all duration-700 ease-in-out ${
        isLoading ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className={`transition-transform duration-700 ease-in-out ${
        isLoading ? 'scale-100' : 'scale-50'
      }`}>
         {/* Recreated SVG based on the Green Arch/Star Logo */}
         <svg viewBox="0 0 100 120" fill="none" stroke="#15803d" strokeWidth="3" className="w-32 h-32 sm:w-40 sm:h-40 drop-shadow-xl">
            {/* Base Stand */}
            <rect x="20" y="105" width="60" height="8" rx="1" fill="none" />
            <path d="M25 105 V95 M75 105 V95" strokeLinecap="round" />
            
            {/* The Arch Frame */}
            <path d="M25 95 V45 C25 20 35 10 50 10 C65 10 75 20 75 45 V95" strokeLinecap="round" strokeLinejoin="round" />
            
            {/* The Geometric Star Pattern */}
            <g transform="translate(50, 55)">
               {/* Outer Diamond */}
               <rect x="-18" y="-18" width="36" height="36" transform="rotate(45)" strokeWidth="2.5" />
               {/* Inner Square */}
               <rect x="-13" y="-13" width="26" height="26" strokeWidth="2.5" />
               {/* Inner Star details */}
               <path d="M-13 0 H13 M0 -13 V13" strokeWidth="2" />
               <circle cx="0" cy="0" r="4" fill="#15803d" />
            </g>
         </svg>
      </div>
      
      <h1 className={`mt-8 text-4xl font-extrabold text-gray-900 font-sans tracking-tight transition-all duration-700 delay-100 ${
         isLoading ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}>
        Huzzlie
      </h1>
    </div>
  );
};
