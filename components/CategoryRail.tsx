import React from 'react';
import { Language, Category } from '../types';
import { CATEGORIES } from '../constants';

interface CategoryRailProps {
  lang: Language;
  selectedCategory: string;
  onSelectCategory: (id: string) => void;
}

export const CategoryRail: React.FC<CategoryRailProps> = ({ lang, selectedCategory, onSelectCategory }) => {
  // 1. All Items
  const allItem = { id: '', nameEn: 'All', nameAr: 'الكل', icon: '🌍' };
  
  // Combine "All" + First 3 categories for Row 1
  const row1 = [allItem, ...CATEGORIES.slice(0, 3)];
  // Remaining 3 categories for Row 2
  const row2 = CATEGORIES.slice(3);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
      <div className="bg-white rounded-2xl shadow-lg p-6">
        <div className="flex flex-col gap-6">
          {/* Row 1: 4 Items */}
          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {row1.map((cat) => (
              <div 
                key={cat.id} 
                onClick={() => onSelectCategory(cat.id)}
                className={`flex flex-col items-center cursor-pointer group transition-all transform hover:scale-105`}
              >
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl mb-2 transition-colors shadow-sm ${selectedCategory === cat.id ? 'bg-primary-100 text-primary-600 ring-2 ring-primary-500 ring-offset-2' : 'bg-gray-50 group-hover:bg-primary-50 text-gray-600'}`}>
                  {cat.icon}
                </div>
                <span className={`text-xs sm:text-sm font-medium text-center line-clamp-1 ${selectedCategory === cat.id ? 'text-primary-700 font-bold' : 'text-gray-600'}`}>
                  {lang === 'en' ? cat.nameEn : cat.nameAr}
                </span>
              </div>
            ))}
          </div>

          {/* Row 2: 3 Items (Centered) */}
          <div className="flex justify-center gap-2 sm:gap-4 md:gap-12">
             {row2.map((cat) => (
              <div 
                key={cat.id} 
                onClick={() => onSelectCategory(cat.id)}
                className={`flex flex-col items-center cursor-pointer group w-1/4 max-w-[100px] transition-all transform hover:scale-105`}
              >
                <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center text-2xl sm:text-3xl mb-2 transition-colors shadow-sm ${selectedCategory === cat.id ? 'bg-primary-100 text-primary-600 ring-2 ring-primary-500 ring-offset-2' : 'bg-gray-50 group-hover:bg-primary-50 text-gray-600'}`}>
                  {cat.icon}
                </div>
                <span className={`text-xs sm:text-sm font-medium text-center line-clamp-1 ${selectedCategory === cat.id ? 'text-primary-700 font-bold' : 'text-gray-600'}`}>
                  {lang === 'en' ? cat.nameEn : cat.nameAr}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};