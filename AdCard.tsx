import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Clock, Sparkles, ShieldCheck, AlertTriangle } from 'lucide-react';
import { Ad } from '../types';
import { formatPrice, formatTimeAgo } from '../utils/storage';
import { FALLBACK_IMAGE_DATA_URI } from '../utils/fallbackImage';
import { getAdSlugUrl } from '../utils/seo';

interface AdCardProps {
  ad: Ad;
  isFavorite: boolean;
  onToggleFavorite: (id: string, e: React.MouseEvent) => void;
  onSelect?: (ad: Ad) => void;
  onReportAd?: (ad: Ad, e: React.MouseEvent) => void;
  isSellerVerified?: boolean;
}

export const AdCard: React.FC<AdCardProps> = ({
  ad,
  isFavorite,
  onToggleFavorite,
  onSelect,
  onReportAd,
  isSellerVerified,
}) => {
  const navigate = useNavigate();
  const mainImage = ad.images && ad.images.length > 0 && ad.images[0]?.trim()
    ? ad.images[0] 
    : FALLBACK_IMAGE_DATA_URI;

  const adUrl = getAdSlugUrl(ad);

  const handleCardNavigation = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    if (onSelect) {
      onSelect(ad);
    } else {
      navigate(adUrl);
    }
  };

  return (
    <div
      onClick={handleCardNavigation}
      className={`group bg-white rounded-xl border transition-all flex flex-col overflow-hidden cursor-pointer relative ${
        ad.isPromoted
          ? 'border-amber-400 shadow-md ring-1 ring-amber-400/50 hover:shadow-lg'
          : 'border-slate-200 hover:border-slate-300 shadow-xs hover:shadow-md'
      }`}
    >
      {/* Promoted highlight ribbon on card top if promoted */}
      {ad.isPromoted && (
        <div className="bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[10px] tracking-wider uppercase px-3 py-1 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-slate-950 fill-current" />
            Anunț Promovat
          </span>
          <span className="text-[9px] font-bold opacity-80">Recomandat</span>
        </div>
      )}

      {/* Image container */}
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <a
          href={adUrl}
          onClick={handleCardNavigation}
          className="block w-full h-full"
          tabIndex={-1}
        >
          <img
            src={mainImage}
            alt={`${ad.title} - Pitești`}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              (e.target as HTMLImageElement).src = FALLBACK_IMAGE_DATA_URI;
            }}
          />
        </a>

        {/* Badges on image */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10 pointer-events-none">
          {ad.zilierType === 'caut_zilier' && (
            <span className="bg-amber-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded shadow-sm">
              🔨 Caut zilier
            </span>
          )}
          {ad.zilierType === 'sunt_zilier' && (
            <span className="bg-orange-600 text-white text-[10px] font-black uppercase px-2 py-0.5 rounded shadow-sm">
              🙋 Sunt zilier
            </span>
          )}
          {ad.isUserCreated && (
            <span className="bg-[#23e5db] text-[#002f34] text-[11px] font-black uppercase px-2 py-0.5 rounded shadow-sm">
              Anunțul Tău
            </span>
          )}
          {ad.status === 'pending' && (
            <span className="bg-amber-500 text-slate-950 text-[10px] font-black uppercase px-2 py-0.5 rounded shadow-sm">
              În așteptare
            </span>
          )}
        </div>

        {/* Favorite heart button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleFavorite(ad.id, e);
          }}
          className="absolute top-2.5 right-2.5 p-2 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-rose-500 shadow-md backdrop-blur-sm transition-all z-10 cursor-pointer"
          title={isFavorite ? 'Elimină din favorite' : 'Salvează la favorite'}
        >
          <Heart
            className={`w-5 h-5 transition-colors ${
              isFavorite ? 'fill-rose-500 text-rose-500' : 'text-slate-600'
            }`}
          />
        </button>

        {/* Category tag */}
        <div className="absolute bottom-2 left-2 z-10 pointer-events-none">
          <span className="bg-black/60 backdrop-blur-md text-white text-[11px] font-medium px-2 py-0.5 rounded">
            {ad.category}
          </span>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between">
        <div>
          {/* Title */}
          <h3 className="font-semibold text-slate-900 text-sm sm:text-base line-clamp-2 leading-snug group-hover:text-teal-700 transition-colors mb-1.5">
            <a href={adUrl} onClick={handleCardNavigation} className="hover:underline">
              {ad.title}
            </a>
          </h3>

          {/* Price */}
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-lg sm:text-xl font-black text-[#002f34]">
              {ad.category === 'ZILIERI - Angajări în Argeș' || ad.zilierType
                ? `${ad.price} lei / zi`
                : formatPrice(ad.price, ad.currency, ad.isFree)}
            </span>
            {ad.isNegotiable && !ad.isFree && (
              <span className="text-xs text-slate-500 font-medium bg-slate-100 px-1.5 py-0.5 rounded">
                Negociabil
              </span>
            )}
          </div>

          {/* Seller Verified Badge */}
          <div className="flex items-center gap-1 text-[11px] font-bold mb-2">
            {isSellerVerified ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Verificat de Pitești Bazar</span>
              </span>
            ) : (
              <span className="text-slate-500 text-[11px]">
                Vânzător: {ad.sellerName}
              </span>
            )}
          </div>
        </div>

        {/* Card Footer: Location & Date */}
        <div>
          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1 font-medium truncate mr-2">
              <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="truncate">
                {ad.city}
                {ad.neighborhood ? `, ${ad.neighborhood}` : ''}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[11px] text-slate-400 shrink-0">
              <Clock className="w-3 h-3" />
              <span>{formatTimeAgo(ad.createdAt)}</span>
            </div>
          </div>

          {/* Red Scam Report Button right on card */}
          {onReportAd && (
            <div className="mt-2 pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onReportAd(ad, e);
                }}
                className="text-[11px] font-bold text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2 py-1 rounded transition flex items-center gap-1 cursor-pointer"
                title="Raportează acest anunț ca fiind fals sau suspect"
              >
                <AlertTriangle className="w-3 h-3 text-rose-500" />
                <span>Raportează țeapă</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
