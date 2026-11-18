import React from 'react';
import { Link } from 'react-router-dom';
import { LocationCity, SortOption } from '../types';
import { MUNICIPII_ORASE, COMUNE_SATE, ALL_LOCALITIES, TOP_LOCALITIES, CATEGORIES } from '../data/seedAds';
import { MapPin, SlidersHorizontal, ChevronDown, Check, X, Briefcase, Users, UserCheck } from 'lucide-react';
import { getCategorySlug, getCitySlug } from '../utils/seo';

interface CityFilterProps {
  selectedCity: LocationCity | 'all';
  onCitySelect: (city: LocationCity | 'all') => void;
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  sortOption: SortOption;
  onSortChange: (sort: SortOption) => void;
  cityCounts: Record<string, number>;
  totalCount: number;
  zilierSubFilter?: 'all' | 'caut_zilier' | 'sunt_zilier';
  onZilierSubFilterChange?: (sub: 'all' | 'caut_zilier' | 'sunt_zilier') => void;
}

export const CityFilter: React.FC<CityFilterProps> = ({
  selectedCity,
  onCitySelect,
  selectedCategory,
  onCategorySelect,
  sortOption,
  onSortChange,
  cityCounts,
  totalCount,
  zilierSubFilter = 'all',
  onZilierSubFilterChange,
}) => {
  const isZilieriActive = selectedCategory === 'ZILIERI - Angajări în Argeș';

  return (
    <div className="bg-white border-b border-slate-200 py-4 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        
        {/* 1. BUTON MARE NOU CATEGORIE ZILIERI */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 sm:p-4 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-md border-2 border-amber-300">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-2xl shadow-inner shrink-0">
              👷
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-black text-base sm:text-xl tracking-tight drop-shadow-xs">
                  ZILIERI - Angajări în Argeș
                </h2>
                <span className="bg-black/30 text-amber-200 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border border-amber-300/40">
                  NOU • 102 Localități
                </span>
              </div>
              <p className="text-xs text-amber-100 font-medium">
                Găsește zilieri sau oferă-te la muncă cu ziua: construcții, curățenie, mutat, grădină, câmp
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (isZilieriActive) {
                  onCategorySelect('Toate categoriile');
                } else {
                  onCategorySelect('ZILIERI - Angajări în Argeș');
                }
              }}
              className={`w-full sm:w-auto px-5 py-2.5 rounded-xl font-black text-xs sm:text-sm shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 active:scale-95 ${
                isZilieriActive
                  ? 'bg-slate-950 text-amber-300 border-2 border-amber-300'
                  : 'bg-white text-orange-950 hover:bg-amber-50 hover:shadow-lg'
              }`}
            >
              <Briefcase className="w-4 h-4" />
              <span>{isZilieriActive ? '✓ Categorie Zilieri Activă' : 'Vezi Anunțuri Zilieri'}</span>
            </button>
          </div>
        </div>

        {/* Zilieri Sub-filter pills (when Zilieri is selected) */}
        {isZilieriActive && (
          <div className="flex flex-wrap items-center gap-2 p-2.5 bg-amber-50 border border-amber-200 rounded-xl animate-in fade-in duration-150">
            <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5 mr-1">
              <Users className="w-3.5 h-3.5 text-amber-700" />
              Filtru Zilieri:
            </span>
            <button
              type="button"
              onClick={() => onZilierSubFilterChange && onZilierSubFilterChange('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                zilierSubFilter === 'all'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              Toate anunțurile de zilieri
            </button>
            <button
              type="button"
              onClick={() => onZilierSubFilterChange && onZilierSubFilterChange('caut_zilier')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                zilierSubFilter === 'caut_zilier'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <span>🔨 Caut zilier (angajatori)</span>
            </button>
            <button
              type="button"
              onClick={() => onZilierSubFilterChange && onZilierSubFilterChange('sunt_zilier')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1.5 ${
                zilierSubFilter === 'sunt_zilier'
                  ? 'bg-amber-700 text-white shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <span>🙋 Sunt zilier, caut de muncă</span>
            </button>
          </div>
        )}

        {/* 2. Main City Tabs - Clean quick buttons & full dropdown with ALL 102 Argeș localities */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#002f34]" />
              <span>Filtru Localitate (102 Localități Județul Argeș):</span>
            </h2>

            {/* Complete dropdown with ALL 102 localities and counters */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold hidden md:inline">
                Alege oricare localitate:
              </span>
              <div className="relative">
                <select
                  value={selectedCity}
                  onChange={(e) => onCitySelect(e.target.value as LocationCity | 'all')}
                  className="bg-slate-50 hover:bg-slate-100 border-2 border-slate-300 focus:border-[#002f34] text-slate-900 font-bold text-xs sm:text-sm rounded-xl py-2 pl-3 pr-8 focus:outline-none cursor-pointer transition appearance-none"
                >
                  <option value="all">Toată Argeșul ({totalCount})</option>
                  <optgroup label="MUNICIPII & ORAȘE (ARGEȘ)">
                    {MUNICIPII_ORASE.map((city) => (
                      <option key={city} value={city}>
                        {city} ({cityCounts[city] || 0})
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="COMUNE & SATE (JUDEȚUL ARGEȘ - 102 LOCALITĂȚI)">
                    {COMUNE_SATE.map((city) => (
                      <option key={city} value={city}>
                        {city} ({cityCounts[city] || 0})
                      </option>
                    ))}
                  </optgroup>
                  <option value="Altă localitate">
                    Altă localitate ({cityCounts['Altă localitate'] || 0})
                  </option>
                </select>
                <ChevronDown className="w-4 h-4 text-slate-500 absolute right-2.5 top-3 pointer-events-none" />
              </div>
            </div>
          </div>

          {/* Quick city pills */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {/* All */}
            <button
              onClick={() => onCitySelect('all')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                selectedCity === 'all'
                  ? 'border-[#002f34] bg-[#002f34] text-white shadow-md'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>Toată Argeșul</span>
              <span
                className={`text-[11px] px-2 py-0.5 rounded-full font-bold ${
                  selectedCity === 'all'
                    ? 'bg-[#23e5db] text-[#002f34]'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {totalCount}
              </span>
            </button>

            {/* Top Localities Pills */}
            {TOP_LOCALITIES.map((city) => {
              const count = cityCounts[city] || 0;
              const isSelected = selectedCity === city;
              const citySlug = getCitySlug(city);
              return (
                <Link
                  key={city}
                  to={citySlug ? `/anunturi/${citySlug}` : '/'}
                  onClick={(e) => {
                    e.preventDefault();
                    onCitySelect(city);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 font-bold text-xs sm:text-sm whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                    isSelected
                      ? 'border-[#002f34] bg-[#002f34] text-white shadow-md'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <span>{city}</span>
                  <span
                    className={`text-[11px] px-1.5 py-0.5 rounded-full font-bold ${
                      isSelected
                        ? 'bg-[#23e5db] text-[#002f34]'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {count}
                  </span>
                </Link>
              );
            })}

            {/* If selected city is not in TOP_LOCALITIES, show it as an active pill */}
            {selectedCity !== 'all' && !TOP_LOCALITIES.includes(selectedCity as LocationCity) && (
              <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 border-[#002f34] bg-[#002f34] text-white shadow-md font-bold text-xs sm:text-sm whitespace-nowrap shrink-0">
                <Check className="w-3.5 h-3.5 text-[#23e5db]" />
                <span>{selectedCity}</span>
                <span className="text-[11px] px-1.5 py-0.5 rounded-full font-bold bg-[#23e5db] text-[#002f34]">
                  {cityCounts[selectedCity] || 0}
                </span>
                <button
                  onClick={() => onCitySelect('all')}
                  className="ml-1 p-0.5 hover:bg-white/20 rounded cursor-pointer"
                  title="Elimină filtru localitate"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Categories Bar & Sort Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <h2 className="sr-only">Categorii anunțuri în Pitești și Argeș</h2>
          {/* Category Pills (scrollable horizontally) */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-2 scrollbar-none text-xs sm:text-sm">
            {CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat;
              const catSlug = getCategorySlug(cat);
              const catHref = catSlug ? `/anunturi/${catSlug}` : '/anunturi';
              return (
                <Link
                  key={cat}
                  to={catHref}
                  onClick={(e) => {
                    e.preventDefault();
                    onCategorySelect(cat);
                  }}
                  className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition cursor-pointer ${
                    isSelected
                      ? 'bg-slate-900 text-white font-bold'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {cat}
                </Link>
              );
            })}
          </div>

          {/* Sort selector */}
          <div className="flex items-center justify-end gap-2 shrink-0">
            <span className="text-xs text-slate-500 font-medium flex items-center gap-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Sortează:
            </span>
            <select
              value={sortOption}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              className="bg-slate-100 text-slate-800 text-xs sm:text-sm font-semibold rounded-lg px-2.5 py-1.5 border border-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="newest">Cele mai recente</option>
              <option value="price_asc">Preț: crescător</option>
              <option value="price_desc">Preț: descrescător</option>
            </select>
          </div>

        </div>

      </div>
    </div>
  );
};
