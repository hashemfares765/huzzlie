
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
      <div className={`transition-transform duration-900 ease-in-out ${
  isLoading ? 'scale-100' : 'scale-50'
}`}>

   {/* Custom PNG Logo */}
   <img
     src="/assets/huzzlie-logo.png"
     alt="Huzzlie Logo"
     className="w-32 h-32 sm:w-40 sm:h-40 drop-shadow-xl object-contain animate-pulse"
   />

</div>

      
      <h1 className={`mt-8 text-4xl font-extrabold text-gray-900 font-sans tracking-tight transition-all duration-700 delay-100 ${
         isLoading ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}>
        Huzzlie
      </h1>
    </div>
  );
};
