
import React from 'react';
import { Language } from '../types';
import { TEXTS } from '../constants';

interface BottomNavProps {
  lang: Language;
  onPlaceAd: () => void;
  onFavorites: () => void;
  onAccount: () => void;
  onHome: () => void;
  onAuction: () => void;
  showSavedOnly: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({ 
  lang, 
  onPlaceAd, 
  onFavorites, 
  onAccount,
  onHome,
  onAuction,
  showSavedOnly
}) => {
  
  return (
    <div className="fixed bottom-0 left-0 right-0 w-full bg-white border-t border-gray-200 shadow-[0_-4px_15px_rgba(0,0,0,0.08)] z-[999] pb-safe">
      <div className="max-w-lg mx-auto px-2 sm:px-6">
        <div className="flex justify-between items-center h-16 relative">
          
          {/* Left Group */}
          <div className="flex items-center justify-start space-x-1 sm:space-x-6 w-[40%] rtl:space-x-reverse">
             {/* Home Button */}
             <button 
              onClick={onHome}
              className="flex flex-col items-center justify-center w-1/2 sm:w-16 h-full space-y-1 text-gray-400 hover:text-primary-600 transition-colors group"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
              </svg>
              <span className="text-[10px] sm:text-[11px] font-bold truncate w-full text-center">{TEXTS.home[lang]}</span>
            </button>

            {/* Account Button */}
            <button 
              onClick={onAccount}
              className="flex flex-col items-center justify-center w-1/2 sm:w-16 h-full space-y-1 text-gray-400 hover:text-primary-600 transition-colors group"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="text-[10px] sm:text-[11px] font-bold truncate w-full text-center">{TEXTS.account[lang]}</span>
            </button>
          </div>

          {/* Center - Place Ad (Floating) */}
          <div className="absolute left-1/2 top-0 transform -translate-x-1/2 -translate-y-1/2 z-10">
            <button 
              onClick={onPlaceAd}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-primary-600 text-white flex items-center justify-center shadow-lg hover:bg-primary-700 hover:scale-105 transition-all focus:outline-none ring-4 ring-gray-50"
            >
              <svg className="w-7 h-7 sm:w-8 sm:h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
            </button>
             <span className="absolute -bottom-6 sm:-bottom-7 left-1/2 transform -translate-x-1/2 text-[10px] sm:text-[11px] font-bold text-gray-600 whitespace-nowrap pt-2">
                {TEXTS.placeAd[lang]}
             </span>
          </div>

          {/* Right Group */}
          <div className="flex items-center justify-end space-x-1 sm:space-x-6 w-[40%] rtl:space-x-reverse">
            {/* Auction Button */}
            <button 
              onClick={onAuction}
              className="flex flex-col items-center justify-center w-1/2 sm:w-16 h-full space-y-1 text-gray-400 hover:text-primary-600 transition-colors group"
            >
              <svg className="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M槌1.5 22L12 2l10.5 20H1.5z" /> {/* Custom path for Gavel-ish look or generic */}
                <g strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}>
                   <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v1a2 2 0 0 0 2 2h3l2.5 3h5L17 12h3a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                   <path d="M12 15v6" />
                   <path d="M9 21h6" />
                </g>
              </svg>
              <span className="text-[10px] sm:text-[11px] font-bold truncate w-full text-center">{TEXTS.auction[lang]}</span>
            </button>

            {/* Saved Button */}
            <button 
              onClick={onFavorites}
              className={`flex flex-col items-center justify-center w-1/2 sm:w-16 h-full space-y-1 ${showSavedOnly ? 'text-red-500' : 'text-gray-400 hover:text-red-500'} transition-colors group`}
            >
              <svg className={`w-6 h-6 group-hover:scale-110 transition-transform ${showSavedOnly ? 'fill-current' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span className="text-[10px] sm:text-[11px] font-bold truncate w-full text-center">{TEXTS.saved[lang]}</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
