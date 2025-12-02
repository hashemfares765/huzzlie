
import React, { useState, useEffect, useRef } from 'react';
import { Language } from '../types';
import { TEXTS, REGIONAL_SPECS } from '../constants';

interface MotorsFiltersProps {
  lang: Language;
  filters: {
    minPrice: string;
    maxPrice: string;
    minYear: string;
    maxYear: string;
    minKM: string;
    maxKM: string;
    specs: string[];
    sellerType: string[];
  };
  onChange: (key: string, value: any) => void;
  onClear: () => void;
}

export const MotorsFilters: React.FC<MotorsFiltersProps> = ({ lang, filters, onChange, onClear }) => {
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 41 }, (_, i) => currentYear - i);
  
  // Constants for Sliders
  const MAX_SLIDER_PRICE = 500000000; // 500 Million SYP Cap
  const MIN_GAP_PRICE = 1000000;
  
  const MIN_YEAR = years[years.length - 1];
  const MAX_YEAR = years[0];
  const MIN_GAP_YEAR = 1;

  // --- Price Slider State ---
  const minPriceVal = filters.minPrice === '' ? 0 : Number(filters.minPrice);
  const maxPriceVal = filters.maxPrice === '' ? MAX_SLIDER_PRICE : Number(filters.maxPrice);

  // --- Year Slider State ---
  const minYearVal = filters.minYear === '' ? MIN_YEAR : Number(filters.minYear);
  const maxYearVal = filters.maxYear === '' ? MAX_YEAR : Number(filters.maxYear);

  // --- Handlers ---

  const handlePriceSliderChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'min' | 'max') => {
    const val = Number(e.target.value);
    
    if (type === 'min') {
      if (val > maxPriceVal - MIN_GAP_PRICE) {
         // Prevent crossing
      } else {
        onChange('minPrice', val.toString());
      }
    } else {
      if (val < minPriceVal + MIN_GAP_PRICE) {
        // Prevent crossing
      } else {
        onChange('maxPrice', val.toString());
      }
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

  const handleCheckboxChange = (key: 'specs' | 'sellerType', value: string) => {
    const current = filters[key];
    const updated = current.includes(value)
      ? current.filter(item => item !== value)
      : [...current, value];
    onChange(key, updated);
  };

  // Calculate progress bar positions
  const getPricePercent = (value: number) => Math.min(100, Math.max(0, (value / MAX_SLIDER_PRICE) * 100));
  
  const getYearPercent = (value: number) => {
    return ((value - MIN_YEAR) / (MAX_YEAR - MIN_YEAR)) * 100;
  };

  // Formatting helpers for button labels
  const formatPriceLabel = () => {
    if (!filters.minPrice && !filters.maxPrice) return TEXTS.price[lang];
    const min = filters.minPrice ? (Number(filters.minPrice)/1000000).toFixed(0) + 'M' : '0';
    const max = filters.maxPrice ? (Number(filters.maxPrice)/1000000).toFixed(0) + 'M' : 'Max';
    return `${min} - ${max}`;
  };

  const formatYearLabel = () => {
    if (!filters.minYear && !filters.maxYear) return TEXTS.year[lang];
    const min = filters.minYear || 'Any';
    const max = filters.maxYear || 'Any';
    return `${min} - ${max}`;
  };

  const hasFilter = (key: string) => {
    if (key === 'price') return !!filters.minPrice || !!filters.maxPrice;
    if (key === 'year') return !!filters.minYear || !!filters.maxYear;
    if (key === 'km') return !!filters.minKM || !!filters.maxKM;
    if (key === 'specs') return filters.specs.length > 0;
    if (key === 'seller') return filters.sellerType.length > 0;
    return false;
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('.filter-dropdown-container')) {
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


  return (
    <div className="mb-6 relative z-40">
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

      <div className="flex flex-wrap items-center gap-3 pb-2">
        
        {/* Clear All Button (Visible if any filter active) */}
        {(hasFilter('price') || hasFilter('year') || hasFilter('km') || hasFilter('specs') || hasFilter('seller')) && (
          <button 
            onClick={onClear}
            className="flex-shrink-0 text-sm font-semibold text-red-500 hover:bg-red-50 px-3 py-2 rounded-full transition-colors order-last sm:order-first"
          >
            {TEXTS.clearFilters[lang]}
          </button>
        )}

        {/* PRICE FILTER */}
        <div className="relative filter-dropdown-container">
          <button
            onClick={() => setActiveFilter(activeFilter === 'price' ? null : 'price')}
            className={`flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap
              ${activeFilter === 'price' || hasFilter('price') 
                ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-100' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {formatPriceLabel()}
            <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === 'price' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>

          {activeFilter === 'price' && (
            <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 p-5 z-50 rtl:left-auto rtl:right-0">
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
                <input type="number" placeholder={TEXTS.min[lang]} value={filters.minPrice} onChange={(e) => onChange('minPrice', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
                <span className="text-gray-400">-</span>
                <input type="number" placeholder={TEXTS.max[lang]} value={filters.maxPrice} onChange={(e) => onChange('maxPrice', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
              </div>
            </div>
          )}
        </div>

        {/* YEAR FILTER */}
        <div className="relative filter-dropdown-container">
          <button
            onClick={() => setActiveFilter(activeFilter === 'year' ? null : 'year')}
            className={`flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap
              ${activeFilter === 'year' || hasFilter('year') 
                ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-100' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {formatYearLabel()}
            <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === 'year' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>

          {activeFilter === 'year' && (
            <div className="absolute top-full left-0 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-100 p-5 z-50 rtl:left-auto rtl:right-0">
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
                <select value={filters.minYear} onChange={(e) => onChange('minYear', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900">
                  <option value="">{TEXTS.min[lang]}</option>
                  {years.map(y => <option key={`min-${y}`} value={y}>{y}</option>)}
                </select>
                <span className="text-gray-400">-</span>
                <select value={filters.maxYear} onChange={(e) => onChange('maxYear', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900">
                  <option value="">{TEXTS.max[lang]}</option>
                  {years.map(y => <option key={`max-${y}`} value={y}>{y}</option>)}
                </select>
              </div>
            </div>
          )}
        </div>

        {/* KILOMETERS FILTER */}
        <div className="relative filter-dropdown-container">
           <button
            onClick={() => setActiveFilter(activeFilter === 'km' ? null : 'km')}
            className={`flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap
              ${activeFilter === 'km' || hasFilter('km') 
                ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-100' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {TEXTS.kilometers[lang]}
            <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === 'km' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          
          {activeFilter === 'km' && (
            <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-xl shadow-xl border border-gray-100 p-5 z-50 rtl:left-auto rtl:right-0">
               <div className="flex items-center space-x-2 rtl:space-x-reverse">
                  <input type="number" placeholder={TEXTS.min[lang]} value={filters.minKM} onChange={(e) => onChange('minKM', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
                  <span className="text-gray-400">-</span>
                  <input type="number" placeholder={TEXTS.max[lang]} value={filters.maxKM} onChange={(e) => onChange('maxKM', e.target.value)} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-1 focus:ring-primary-500 bg-white text-gray-900" />
              </div>
            </div>
          )}
        </div>

        {/* REGIONAL SPECS FILTER */}
        <div className="relative filter-dropdown-container">
           <button
            onClick={() => setActiveFilter(activeFilter === 'specs' ? null : 'specs')}
            className={`flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap
              ${activeFilter === 'specs' || hasFilter('specs') 
                ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-100' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {TEXTS.regionalSpecs[lang]}
            <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === 'specs' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          
          {activeFilter === 'specs' && (
            <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-50 max-h-60 overflow-y-auto rtl:left-auto rtl:right-0">
              {REGIONAL_SPECS.map((spec) => (
                <label key={spec} className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer rounded-lg">
                  <input
                    type="checkbox"
                    checked={filters.specs.includes(spec)}
                    onChange={() => handleCheckboxChange('specs', spec)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded bg-white"
                  />
                  <span className="ml-3 rtl:mr-3 text-sm text-gray-700">{spec}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* SELLER TYPE FILTER */}
        <div className="relative filter-dropdown-container">
           <button
            onClick={() => setActiveFilter(activeFilter === 'seller' ? null : 'seller')}
            className={`flex items-center px-4 py-2 rounded-full border text-sm font-medium transition-all whitespace-nowrap
              ${activeFilter === 'seller' || hasFilter('seller') 
                ? 'border-primary-500 bg-primary-50 text-primary-700 ring-2 ring-primary-100' 
                : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'}`}
          >
            {TEXTS.sellerType[lang]}
            <svg className={`w-4 h-4 ml-2 rtl:mr-2 transition-transform ${activeFilter === 'seller' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </button>
          
          {activeFilter === 'seller' && (
            <div className="absolute top-full right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 p-2 z-50 rtl:right-auto rtl:left-0">
               {['Dealer', 'Owner'].map((type) => (
                <label key={type} className="flex items-center px-4 py-3 hover:bg-gray-50 cursor-pointer rounded-lg">
                  <input
                    type="checkbox"
                    checked={filters.sellerType.includes(type)}
                    onChange={() => handleCheckboxChange('sellerType', type)}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded bg-white"
                  />
                  <span className="ml-3 rtl:mr-3 text-sm text-gray-700">
                    {type === 'Dealer' ? TEXTS.dealer[lang] : TEXTS.owner[lang]}
                  </span>
                </label>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
