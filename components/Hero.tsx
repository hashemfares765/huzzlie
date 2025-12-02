
import React from 'react';
import { Language } from '../types';
import { TEXTS, CITIES } from '../constants';

interface HeroProps {
  lang: Language;
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  selectedCity: string;
  setSelectedCity: (city: string) => void;
}

export const Hero: React.FC<HeroProps> = ({ lang, searchTerm, setSearchTerm, selectedCity, setSelectedCity }) => {
  return (
    <div className="relative pb-20 pt-10 px-4 sm:px-6 lg:px-8 bg-primary-600 rounded-b-[3rem] shadow-xl overflow-hidden min-h-[300px] flex flex-col justify-center">
      
      {/* Decorative Elements - restored for the green box aesthetic */}
      <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-white rounded-full mix-blend-overlay blur-3xl"></div>
        <div className="absolute top-1/2 right-0 w-64 h-64 bg-primary-300 rounded-full mix-blend-overlay blur-3xl"></div>
      </div>

      <div className="max-w-4xl mx-auto text-center relative z-10 mt-4">
        <h1 className="text-3xl md:text-5xl font-bold text-white mb-6 drop-shadow-md font-sans">
           {lang === 'en' ? 'Buy & Sell in Syria' : 'بيع واشترِ في سوريا'}
        </h1>
        
        <div className="bg-white/95 backdrop-blur-sm p-4 rounded-2xl shadow-2xl flex flex-col md:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-grow relative">
            <svg className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 rtl:right-3 rtl:left-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder={TEXTS.searchPlaceholder[lang]}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none rtl:pr-10 rtl:pl-4 text-gray-800"
            />
          </div>

          {/* City Selector */}
          <div className="md:w-1/3 relative">
             <svg className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 rtl:right-3 rtl:left-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <select 
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full pl-10 pr-8 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:outline-none appearance-none rtl:pr-10 rtl:pl-8 text-gray-800 cursor-pointer"
            >
              <option value="">{TEXTS.allCities[lang]}</option>
              {CITIES.map(city => (
                <option key={city.id} value={city.id}>
                  {lang === 'en' ? city.nameEn : city.nameAr}
                </option>
              ))}
            </select>
             <svg className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none rtl:left-3 rtl:right-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
};
