
import React, { useState, useEffect } from 'react';
import { Language } from '../types';
import { TEXTS, REGIONAL_SPECS, PROPERTY_TYPES, MOBILE_BRANDS } from '../constants';

interface FilterBarProps {
  lang: Language;
  category: string;
  filters: any;
  onChange: (key: string, value: any) => void;
  onClear: () => void;
}

export const FilterBar: React.FC<FilterBarProps> = ({ lang, category, filters, onChange, onClear }) => {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 41 }, (_, i) => currentYear - i);
  
  // --- Constants & State for Sliders ---
  const MAX_SLIDER_PRICE = 500000000; // 500M SYP
  const MIN_GAP_PRICE = 1000000;

  const MIN_YEAR = years[years.length - 1];
  const MAX_YEAR = years[0];
  const MIN_GAP_YEAR = 1;

  const MAX_SLIDER_KM = 300000; // 300k KM
  const MIN_GAP_KM = 5000;

  // Derived Values
  const minPriceVal = filters.minPrice === '' ? 0 : Number(filters.minPrice);
  const maxPriceVal = filters.maxPrice === '' ? MAX_SLIDER_PRICE : Number(filters.maxPrice);

  const minYearVal = filters.minYear === '' ? MIN_YEAR : Number(filters.minYear);
  const maxYearVal = filters.maxYear === '' ? MAX_YEAR : Number(filters.maxYear);

  const minKMVal = filters.minKM === '' ? 0 : Number(filters.minKM);
  const maxKMVal = filters.maxKM === '' ? MAX_SLIDER_KM : Number(filters.maxKM);

  // --- Helpers ---
  const getPricePercent = (value: number) => Math.min(100, Math.max(0, (value / MAX_SLIDER_PRICE) * 100));
  const getYearPercent = (value: number) => ((value - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
  const getKMPercent = (value: number) => Math.min(100, Math.max(0, (value / MAX_SLIDER_KM) * 100));

  // --- Handlers ---
  const handlePriceSliderChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
    const val = Number(e.target.value);
    if (type === 'min') {
      if (val > maxPriceVal - MIN_GAP_PRICE) return;
      onChange('minPrice', val.toString());
    } else {
      if (val < minPriceVal + MIN_GAP_PRICE) return;
      onChange('maxPrice', val.toString());
    }
  };

  const handleYearSliderChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
    const val = Number(e.target.value);
    if (type === 'min') {
      if (val > maxYearVal - MIN_GAP_YEAR) return;
      onChange('minYear', val.toString());
    } else {
      if (val < minYearVal + MIN_GAP_YEAR) return;
      onChange('maxYear', val.toString());
    }
  };

  const handleKMSliderChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
    const val = Number(e.target.value);
    if (type === 'min') {
      if (val > maxKMVal - MIN_GAP_KM) return;
      onChange('minKM', val.toString());
    } else {
      if (val < minKMVal + MIN_GAP_KM) return;
      onChange('maxKM', val.toString());
    }
  };

  const isActive = (key: string) => {
    if (activeFilter === key) return true;
    if (key === 'price') return filters.minPrice || filters.maxPrice;
    if (key === 'year') return filters.minYear || filters.maxYear;
    if (key === 'km') return filters.minKM || filters.maxKM;
    if (key === 'specs') return filters.specs && filters.specs.length > 0;
    if (key === 'seller') return filters.sellerType && filters.sellerType.length > 0;
    if (key === 'rooms') return filters.bedrooms || filters.bathrooms;
    if (key === 'propType') return filters.propertyType;
    if (key === 'brand') return filters.brand;
    return false;
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.filter-container')) {
        setActiveFilter(null);
      }
    };
    if (activeFilter) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [activeFilter]);

  const renderDropdownContent = () => {
    if (!activeFilter) return null;

    return (
      <div className="absolute top-full left-0 right-0 sm:left-auto sm:right-auto mt-2 z-50 w-full sm:w-80 bg-white rounded-xl shadow-2xl border border-gray-100 p-5 animate-in fade-in slide-in-from-top-2">
        <button 
            onClick={() => setActiveFilter(null)}
            className="absolute top-2 right-2 sm:hidden p-2 text-gray-400"
        >
            ✕
        </button>

        {activeFilter === 'price' && (
          <div className="space-y-4">
             <h4 className="font-bold text-gray-800">{TEXTS.price[lang]}</h4>
             
             {/* Price Slider UI */}
             <div className="mb-6 relative h-6 w-full">
                 <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 rounded-full transform -translate-y-1/2"></div>
                 <div 
                    className="absolute top-1/2 h-1 bg-primary-500 rounded-full transform -translate-y-1/2"
                    style={{ 
                      left: `${getPricePercent(minPriceVal)}%`, 
                      width: `${getPricePercent(maxPriceVal) - getPricePercent(minPriceVal)}%` 
                    }}
                  ></div>
                  <input type="range" min="0" max={MAX_SLIDER_PRICE} step="100000" value={minPriceVal} onChange={(e) => handlePriceSliderChange(e, 'min')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
                  <input type="range" min="0" max={MAX_SLIDER_PRICE} step="100000" value={maxPriceVal} onChange={(e) => handlePriceSliderChange(e, 'max')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
             </div>

             <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <input type="number" inputMode="numeric" placeholder={TEXTS.min[lang]} value={filters.minPrice || ''} onChange={(e) => onChange('minPrice', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
                <span className="text-gray-400">-</span>
                <input type="number" inputMode="numeric" placeholder={TEXTS.max[lang]} value={filters.maxPrice || ''} onChange={(e) => onChange('maxPrice', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
             </div>
          </div>
        )}

        {activeFilter === 'year' && (
          <div className="space-y-4">
             <h4 className="font-bold text-gray-800">{TEXTS.year[lang]}</h4>

             {/* Year Slider UI */}
             <div className="mb-6 relative h-6 w-full">
                 <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 rounded-full transform -translate-y-1/2"></div>
                 <div 
                    className="absolute top-1/2 h-1 bg-primary-500 rounded-full transform -translate-y-1/2"
                    style={{ 
                      left: `${getYearPercent(minYearVal)}%`, 
                      width: `${getYearPercent(maxYearVal) - getYearPercent(minYearVal)}%` 
                    }}
                  ></div>
                  <input type="range" min={MIN_YEAR} max={MAX_YEAR} step="1" value={minYearVal} onChange={(e) => handleYearSliderChange(e, 'min')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
                  <input type="range" min={MIN_YEAR} max={MAX_YEAR} step="1" value={maxYearVal} onChange={(e) => handleYearSliderChange(e, 'max')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
             </div>

             <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <select value={filters.minYear || ''} onChange={(e) => onChange('minYear', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base bg-white text-gray-900">
                  <option value="">{TEXTS.min[lang]}</option>
                  {years.map(y => <option key={`min-${y}`} value={y}>{y}</option>)}
                </select>
                <span className="text-gray-400">-</span>
                <select value={filters.maxYear || ''} onChange={(e) => onChange('maxYear', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base bg-white text-gray-900">
                  <option value="">{TEXTS.max[lang]}</option>
                  {years.map(y => <option key={`max-${y}`} value={y}>{y}</option>)}
                </select>
             </div>
          </div>
        )}

        {activeFilter === 'brand' && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
                <h4 className="font-bold text-gray-800 mb-2">{TEXTS.mobileBrand[lang]}</h4>
                {MOBILE_BRANDS.map(brand => (
                    <label key={brand} className="flex items-center px-2 py-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input 
                            type="radio" 
                            name="brand"
                            checked={filters.brand === brand}
                            onChange={() => onChange('brand', filters.brand === brand ? '' : brand)}
                            className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500 bg-white"
                        />
                        <span className="ml-3 rtl:mr-3 text-sm text-gray-700">{brand}</span>
                    </label>
                ))}
            </div>
        )}

        {activeFilter === 'propType' && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
                 <h4 className="font-bold text-gray-800 mb-2">{TEXTS.propertyType[lang]}</h4>
                {PROPERTY_TYPES.map(type => (
                    <label key={type.id} className="flex items-center px-2 py-2 hover:bg-gray-50 rounded cursor-pointer">
                        <input 
                            type="radio" 
                            name="propType"
                            checked={filters.propertyType === type.id}
                            onChange={() => onChange('propertyType', filters.propertyType === type.id ? '' : type.id)}
                            className="h-4 w-4 text-primary-600 border-gray-300 focus:ring-primary-500 bg-white"
                        />
                        <span className="ml-3 rtl:mr-3 text-sm text-gray-700">{lang === 'en' ? type.en : type.ar}</span>
                    </label>
                ))}
            </div>
        )}

        {activeFilter === 'rooms' && (
            <div className="space-y-4">
                 <h4 className="font-bold text-gray-800">{TEXTS.bedrooms[lang]}</h4>
                 <div className="flex gap-2 overflow-x-auto pb-2">
                    {[1,2,3,4,5].map(num => (
                        <button 
                            key={num}
                            onClick={() => onChange('bedrooms', filters.bedrooms === num ? '' : num)}
                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${filters.bedrooms === num ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50 bg-white'}`}
                        >
                            {num}+
                        </button>
                    ))}
                 </div>
                 <h4 className="font-bold text-gray-800 pt-2">{TEXTS.bathrooms[lang]}</h4>
                  <div className="flex gap-2 overflow-x-auto pb-2">
                    {[1,2,3,4].map(num => (
                        <button 
                            key={num}
                            onClick={() => onChange('bathrooms', filters.bathrooms === num ? '' : num)}
                            className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center border transition-colors ${filters.bathrooms === num ? 'bg-primary-600 text-white border-primary-600' : 'border-gray-300 text-gray-600 hover:bg-gray-50 bg-white'}`}
                        >
                            {num}+
                        </button>
                    ))}
                 </div>
            </div>
        )}

        {activeFilter === 'km' && (
             <div className="space-y-4">
                <h4 className="font-bold text-gray-800">{TEXTS.kilometers[lang]}</h4>

                {/* KM Slider UI */}
                <div className="mb-6 relative h-6 w-full">
                 <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 rounded-full transform -translate-y-1/2"></div>
                 <div 
                    className="absolute top-1/2 h-1 bg-primary-500 rounded-full transform -translate-y-1/2"
                    style={{ 
                      left: `${getKMPercent(minKMVal)}%`, 
                      width: `${getKMPercent(maxKMVal) - getKMPercent(minKMVal)}%` 
                    }}
                  ></div>
                  <input type="range" min="0" max={MAX_SLIDER_KM} step="1000" value={minKMVal} onChange={(e) => handleKMSliderChange(e, 'min')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
                  <input type="range" min="0" max={MAX_SLIDER_KM} step="1000" value={maxKMVal} onChange={(e) => handleKMSliderChange(e, 'max')} className="range-slider-input absolute top-1/2 left-0 w-full h-1 bg-transparent pointer-events-none appearance-none transform -translate-y-1/2 z-20 focus:outline-none"/>
             </div>

                <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <input type="number" inputMode="numeric" placeholder={TEXTS.min[lang]} value={filters.minKM || ''} onChange={(e) => onChange('minKM', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
                  <span className="text-gray-400">-</span>
                  <input type="number" inputMode="numeric" placeholder={TEXTS.max[lang]} value={filters.maxKM || ''} onChange={(e) => onChange('maxKM', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-base focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
              </div>
            </div>
        )}
        
        {activeFilter === 'specs' && (
             <div className="space-y-2 max-h-60 overflow-y-auto">
                <h4 className="font-bold text-gray-800 mb-2">{TEXTS.regionalSpecs[lang]}</h4>
                {REGIONAL_SPECS.map((spec) => (
                <label key={spec} className="flex items-center px-2 py-2 hover:bg-gray-50 cursor-pointer rounded">
                  <input
                    type="checkbox"
                    checked={(filters.specs || []).includes(spec)}
                    onChange={() => {
                        const current = filters.specs || [];
                        const updated = current.includes(spec) ? current.filter((i:string) => i !== spec) : [...current, spec];
                        onChange('specs', updated);
                    }}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded bg-white"
                  />
                  <span className="ml-3 rtl:mr-3 text-sm text-gray-700">{spec}</span>
                </label>
              ))}
             </div>
        )}

      </div>
    );
  };

  const renderFilterButton = (key: string, label: string, icon?: boolean) => (
    <button
      onClick={() => setActiveFilter(activeFilter === key ? null : key)}
      className={`flex-shrink-0 flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap select-none shadow-sm
        ${isActive(key)
          ? 'border-primary-500 bg-primary-50 text-primary-700 ring-1 ring-primary-200' 
          : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-300'}`}
    >
      {label}
      {icon && <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === key ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>}
    </button>
  );

  return (
    <div className="mb-6 relative filter-container">
        <style>{`
        .range-slider-input::-webkit-slider-thumb {
          -webkit-appearance: none;
          pointer-events: auto;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: white;
          border: 2px solid #10b981;
          cursor: pointer;
          margin-top: -8px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
          z-index: 50;
          position: relative;
        }
        .range-slider-input::-moz-range-thumb {
          pointer-events: auto;
          height: 20px;
          width: 20px;
          border: 2px solid #10b981;
          border-radius: 50%;
          background: white;
          cursor: pointer;
          box-shadow: 0 1px 3px rgba(0,0,0,0.3);
          z-index: 50;
          position: relative;
        }
        .range-slider-input {
          -webkit-appearance: none; 
          appearance: none;
        }
        .range-slider-input::-webkit-slider-runnable-track {
          -webkit-appearance: none;
          height: 4px;
        }
        `}</style>

        {/* SCROLLABLE LIST CONTAINER - Ensures horizontal scrolling */}
        <div className="flex items-center space-x-3 overflow-x-auto pb-4 px-1 rtl:space-x-reverse no-scrollbar touch-pan-x">
            {/* Only show Price Filter if a category is selected. Main page (category='') hides it. */}
            {category && renderFilterButton('price', TEXTS.price[lang], true)}
            
            {category === 'motors' && (
                <>
                    {renderFilterButton('year', TEXTS.year[lang], true)}
                    {renderFilterButton('km', TEXTS.kilometers[lang], true)}
                    {renderFilterButton('specs', TEXTS.regionalSpecs[lang], true)}
                </>
            )}

            {category === 'properties' && (
                <>
                    {renderFilterButton('propType', TEXTS.propertyType[lang], true)}
                    {renderFilterButton('rooms', `${TEXTS.bedrooms[lang]} / ${TEXTS.bathrooms[lang]}`, true)}
                </>
            )}

            {category === 'mobile' && (
                <>
                    {renderFilterButton('brand', TEXTS.mobileBrand[lang], true)}
                </>
            )}
        </div>

        {/* Dropdown Panel */}
        {renderDropdownContent()}
    </div>
  );
};