import React from 'react';
import { Language } from '../types';

interface AdBannerProps {
  lang: Language;
}

export const AdBanner: React.FC<AdBannerProps> = ({ lang }) => {
  const ads = [
    {
      id: 1,
      brand: 'Ferrari',
      titleEn: 'Unleash the Passion',
      titleAr: 'أطلق العنان للشغف',
      image: 'https://images.unsplash.com/photo-1592198084033-aade902d1aae?q=80&w=2952&auto=format&fit=crop',
      link: 'https://www.ferrari.com',
      overlay: 'from-red-900/80 to-transparent'
    },
    {
      id: 2,
      brand: 'Google',
      titleEn: 'Organize the World',
      titleAr: 'نظم عالمك',
      image: 'https://images.unsplash.com/photo-1572044162444-ad6021194362?q=80&w=2940&auto=format&fit=crop',
      link: 'https://about.google',
      overlay: 'from-blue-900/80 to-transparent'
    },
    {
      id: 3,
      brand: 'Syriatel',
      titleEn: 'Closer to You',
      titleAr: 'أقرب إليك',
      image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=2940&auto=format&fit=crop',
      link: 'https://www.syriatel.sy',
      overlay: 'from-red-800/80 to-transparent'
    }
  ];

  return (
    <div className="w-full mb-8">
      <div className="flex space-x-4 overflow-x-auto pb-4 no-scrollbar snap-x snap-mandatory rtl:space-x-reverse">
        {ads.map((ad) => (
          <a 
            key={ad.id}
            href={ad.link}
            target="_blank"
            rel="noopener noreferrer"
            className="relative flex-shrink-0 w-80 md:w-[30rem] h-40 md:h-48 rounded-2xl overflow-hidden snap-center group shadow-md hover:shadow-xl transition-all"
          >
            <img 
              src={ad.image} 
              alt={ad.brand} 
              className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700"
            />
            <div className={`absolute inset-0 bg-gradient-to-r ${ad.overlay} flex flex-col justify-center px-8`}>
              <span className="text-xs font-bold text-white/70 uppercase tracking-wider mb-1">
                {lang === 'en' ? 'Sponsored' : 'إعلان'}
              </span>
              <h3 className="text-2xl md:text-3xl font-bold text-white mb-1">
                {ad.brand}
              </h3>
              <p className="text-white/90 font-medium">
                {lang === 'en' ? ad.titleEn : ad.titleAr} &rarr;
              </p>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
};