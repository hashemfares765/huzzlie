import React, { useState } from 'react';
import { CAR_BRANDS, TEXTS } from '../constants';
import { Language } from '../types';

interface BrandSelectorProps {
  lang: Language;
  selectedBrand: string;
  onSelectBrand: (brand: string) => void;
}

export const BrandSelector: React.FC<BrandSelectorProps> = ({ lang, selectedBrand, onSelectBrand }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Show top 7 brands + View All
  const topBrands = CAR_BRANDS.slice(0, 7);

  return (
    <div className="bg-white border-b border-gray-200 mb-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <h2 className="text-lg font-bold text-gray-800 mb-4">{TEXTS.popularBrands[lang]}</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-4">
          {topBrands.map(brand => (
            <div 
              key={brand}
              onClick={() => onSelectBrand(brand === selectedBrand ? '' : brand)}
              className={`flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer transition-all ${selectedBrand === brand ? 'bg-primary-50 border-2 border-primary-500' : 'hover:bg-gray-50 border border-gray-100'}`}
            >
              {/* Placeholder for Brand Logo - Using Text Initial for now */}
              <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center font-bold text-lg mb-2">
                {brand[0]}
              </div>
              <span className="text-xs font-medium text-center truncate w-full">{brand}</span>
            </div>
          ))}
          
          <div 
            onClick={() => setIsModalOpen(true)}
            className="flex flex-col items-center justify-center p-3 rounded-xl cursor-pointer hover:bg-gray-50 border border-gray-100"
          >
            <div className="w-10 h-10 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-lg mb-2">
              +
            </div>
            <span className="text-xs font-medium text-center text-primary-600">{TEXTS.viewAllBrands[lang]}</span>
          </div>
        </div>
      </div>

      {/* All Brands Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setIsModalOpen(false)}>
              <div className="absolute inset-0 bg-gray-900 opacity-75"></div>
            </div>
            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>
            <div className="inline-block align-bottom bg-white rounded-xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">{TEXTS.viewAllBrands[lang]}</h3>
                  <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-500">
                    <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-[60vh] overflow-y-auto">
                  {CAR_BRANDS.sort().map(brand => (
                    <button
                      key={brand}
                      onClick={() => {
                        onSelectBrand(brand);
                        setIsModalOpen(false);
                      }}
                      className={`text-left px-4 py-3 rounded-lg text-sm font-medium hover:bg-gray-50 ${selectedBrand === brand ? 'bg-primary-50 text-primary-700' : 'text-gray-700'}`}
                    >
                      {brand}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
