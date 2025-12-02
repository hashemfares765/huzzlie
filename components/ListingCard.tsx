
import React from 'react';
import { Listing, Language } from '../types';
import { CITIES, TEXTS } from '../constants';

interface ListingCardProps {
  listing: Listing;
  lang: Language;
  onClick: () => void;
  isSaved: boolean;
  onToggleSave: () => void;
}

export const ListingCard: React.FC<ListingCardProps> = ({ listing, lang, onClick, isSaved, onToggleSave }) => {
  const cityName = CITIES.find(c => c.id === listing.location);
  const displayCity = lang === 'en' ? cityName?.nameEn : cityName?.nameAr;

  const handleWhatsAppClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (listing.phoneNumber) {
      const cleanNumber = listing.phoneNumber.replace(/\D/g, '');
      window.open(`https://wa.me/${cleanNumber}`, '_blank');
    }
  };

  return (
    <div 
      onClick={onClick}
      className="group bg-white border border-gray-100 rounded-xl overflow-hidden hover:shadow-xl transition-all duration-300 cursor-pointer flex flex-col h-full relative"
    >
      <div className="relative h-48 overflow-hidden">
        <img 
          src={listing.imageUrl} 
          alt={listing.title} 
          className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
        />
        
        <button 
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave();
          }}
          className="absolute top-3 right-3 rtl:left-3 rtl:right-auto z-10 p-2 rounded-full bg-white/90 hover:bg-white shadow-sm transition-all focus:outline-none active:scale-90"
          aria-label={isSaved ? "Unsave" : "Save"}
        >
          <svg 
            className={`w-5 h-5 transition-colors ${isSaved ? 'text-red-500 fill-current' : 'text-gray-400 hover:text-red-500'}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>

        {listing.featured && (
          <span className="absolute top-3 left-3 rtl:right-3 rtl:left-auto bg-yellow-400 text-yellow-900 text-xs font-bold px-2 py-1 rounded">
            {TEXTS.featured[lang]}
          </span>
        )}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/50 to-transparent"></div>
        <div className="absolute bottom-3 left-3 rtl:right-3 rtl:left-auto text-white text-xs flex items-center">
           <svg className="w-3 h-3 mr-1 rtl:ml-1 rtl:mr-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
           {displayCity}
        </div>
      </div>

      <div className="p-4 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-gray-800 text-lg line-clamp-1 group-hover:text-primary-600 transition-colors">
            {listing.title}
          </h3>
        </div>
        
        <div className="text-primary-700 font-bold text-xl mb-2">
          {listing.price.toLocaleString()} <span className="text-sm font-medium">{TEXTS.syrianPounds[lang]}</span>
        </div>

        <p className="text-gray-500 text-sm line-clamp-2 mb-4 flex-grow">
          {listing.description}
        </p>

        <div className="pt-4 border-t border-gray-50 flex justify-between items-center">
          <div className="text-xs text-gray-400 flex flex-col">
            <span>{listing.postedAt}</span>
            <span className="text-primary-600 font-semibold bg-primary-50 px-2 py-1 rounded-md w-fit mt-1">
              {listing.category}
            </span>
          </div>

          {/* WhatsApp Icon Button */}
          <button 
            onClick={handleWhatsAppClick}
            className="p-2 rounded-full bg-green-100 text-green-600 hover:bg-green-500 hover:text-white transition-all"
            title="Chat on WhatsApp"
          >
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
          </button>
        </div>
      </div>
    </div>
  );
};
