import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Phone,
  Heart,
  Share2,
  Check,
  MessageCircle,
  Trash2,
  Eye,
  ShieldCheck,
  AlertTriangle,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  SearchX
} from 'lucide-react';
import { Ad } from '../types';
import { formatPrice, formatTimeAgo, cleanPhoneForWhatsApp } from '../utils/storage';
import { FALLBACK_IMAGE_DATA_URI } from '../utils/fallbackImage';
import { getAdSeoMeta } from '../utils/seo';

interface AdDetailPageProps {
  ad: Ad | null;
  adId: string;
  onBack: () => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onDeleteAd?: (id: string) => void;
  onReportAd: (ad: Ad) => void;
  isSellerVerified?: boolean;
}

export const AdDetailPage: React.FC<AdDetailPageProps> = ({
  ad,
  adId,
  onBack,
  isFavorite,
  onToggleFavorite,
  onDeleteAd,
  onReportAd,
  isSellerVerified,
}) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  useEffect(() => {
    setActiveImageIndex(0);
    setShowConfirmDelete(false);
  }, [ad?.id, adId]);

  if (!ad) {
    return (
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 flex-1 w-full">
        <Helmet>
          <title>Anunțul nu a fost găsit | Pitești Bazar</title>
          <meta name="robots" content="noindex, follow" />
        </Helmet>
        <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-slate-200 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4 text-slate-400">
            <SearchX className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black text-[#002f34] mb-2">
            Anunțul nu a fost găsit
          </h1>
          <p className="text-sm text-slate-500 mb-6 max-w-md mx-auto">
            Acest anunț a fost șters, expirat sau adresa accesată (<span className="font-mono">{adId}</span>) nu mai este disponibilă.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#002f34] hover:bg-[#001d21] text-white font-bold text-sm transition cursor-pointer shadow-md"
          >
            <ArrowLeft className="w-4 h-4 text-[#23e5db]" />
            <span>Înapoi la toate anunțurile</span>
          </button>
        </div>
      </main>
    );
  }

  const validImages = (ad.images || []).filter((img) => typeof img === 'string' && img.trim().length > 0);
  const images = validImages.length > 0 ? validImages : [FALLBACK_IMAGE_DATA_URI];
  const safeIndex = activeImageIndex < images.length ? activeImageIndex : 0;

  const handlePrevImage = () => {
    setActiveImageIndex((prev) => (prev <= 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    setActiveImageIndex((prev) => (prev >= images.length - 1 ? 0 : prev + 1));
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(ad.phone);
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2500);
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: ad.title,
        text: `${ad.title} - ${formatPrice(ad.price, ad.currency, ad.isFree)} pe Pitești Bazar`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  const waPhone = cleanPhoneForWhatsApp(ad.phone);
  const waMessage = encodeURIComponent(`Bună ziua! Vă contactez în legătură cu anunțul "${ad.title}" de pe Pitești Bazar.`);
  const waUrl = `https://wa.me/${waPhone}?text=${waMessage}`;
  const seo = getAdSeoMeta(ad);

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: ad.title,
    description: seo.description,
    image: validImages.filter((u) => /^https?:\/\//i.test(u)).length > 0
      ? validImages.filter((u) => /^https?:\/\//i.test(u))
      : [seo.ogImage],
    category: ad.category,
    offers: {
      '@type': 'Offer',
      url: seo.canonical,
      price: ad.isFree ? 0 : ad.price,
      priceCurrency: ad.currency === '€' ? 'EUR' : 'RON',
      availability: 'https://schema.org/InStock',
      areaServed: `${ad.city}, Argeș, România`,
    },
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex-1 w-full space-y-6">
      <Helmet>
        <title>{seo.title}</title>
        <meta name="description" content={seo.description} />
        <link rel="canonical" href={seo.canonical} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={seo.canonical} />
        <meta property="og:title" content={seo.title} />
        <meta property="og:description" content={seo.description} />
        <meta property="og:image" content={seo.ogImage} />
        <meta name="twitter:title" content={seo.title} />
        <meta name="twitter:description" content={seo.description} />
        <meta name="twitter:image" content={seo.ogImage} />
        <script type="application/ld+json">{JSON.stringify(productSchema)}</script>
      </Helmet>
      {/* Top Navigation & Actions Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 px-4 sm:px-6 py-3.5 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#002f34] font-bold text-xs sm:text-sm transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Înapoi la anunțuri</span>
          </button>

          <nav aria-label="Breadcrumb" className="hidden md:flex items-center gap-2 text-xs sm:text-sm text-slate-500 font-medium">
            <button
              type="button"
              onClick={onBack}
              className="text-[#002f34] font-bold hover:underline cursor-pointer"
            >
              Pitești Bazar
            </button>
            <span>&gt;</span>
            <span>{ad.category}</span>
            <span>&gt;</span>
            <span className="font-semibold text-slate-800">{ad.city}</span>
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer"
            title="Distribuie anunțul"
          >
            {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
            <span className="hidden sm:inline">{copiedLink ? 'Link copiat' : 'Distribuie'}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(ad.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition cursor-pointer ${
              isFavorite
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : 'bg-slate-100 text-slate-600 hover:text-rose-500 hover:bg-slate-200'
            }`}
            title={isFavorite ? 'Elimină din favorite' : 'Salvează la favorite'}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} />
            <span className="hidden sm:inline">{isFavorite ? 'Salvat' : 'Favorite'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Photos + Description + Safety Guide (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Photos Gallery Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-3 sm:p-4 shadow-xs space-y-3">
            <div className="relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={images[safeIndex] || FALLBACK_IMAGE_DATA_URI}
                alt={`${ad.title} - Pitești`}
                decoding="async"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = FALLBACK_IMAGE_DATA_URI;
                }}
              />

              {ad.isUserCreated && (
                <span className="absolute top-3 left-3 bg-[#23e5db] text-[#002f34] text-xs font-black uppercase px-2.5 py-1 rounded shadow">
                  Adăugat de tine
                </span>
              )}
              {ad.status === 'pending' && (
                <span className="absolute top-3 right-3 bg-amber-500 text-slate-950 text-xs font-black uppercase px-2.5 py-1 rounded shadow">
                  În așteptare aprobare
                </span>
              )}

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    aria-label="Imaginea anterioară"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md transition cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    aria-label="Imaginea următoare"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 hover:bg-white text-slate-800 shadow-md transition cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                  <span className="absolute bottom-3 right-3 bg-black/65 text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    {safeIndex + 1} / {images.length}
                  </span>
                </>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative w-20 h-16 rounded-lg overflow-hidden border-2 transition shrink-0 cursor-pointer ${
                      safeIndex === idx
                        ? 'border-[#002f34] ring-2 ring-[#23e5db]'
                        : 'border-slate-200 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img}
                      alt={`${ad.title} - Pitești - foto ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = FALLBACK_IMAGE_DATA_URI;
                      }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Card */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#002f34]">Descriere anunț</h2>
            <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-200 text-slate-700 leading-relaxed whitespace-pre-line text-sm sm:text-base">
              {ad.description}
            </div>
          </section>

          {/* Safety Guide */}
          <div className="p-4 sm:p-5 bg-amber-50/80 rounded-2xl border border-amber-200/80 text-amber-950 text-xs sm:text-sm space-y-1.5">
            <div className="font-bold flex items-center gap-1.5 text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-700" />
              <span>Ghid de siguranță Pitești Bazar:</span>
            </div>
            <p className="text-xs text-amber-900/90 leading-relaxed">
              • Nu trimite niciodată bani în avans prin transfer bancar!<br />
              • Întâlnește-te personal cu vânzătorul în locuri publice din Pitești, Mioveni sau Curtea de Argeș pentru a testa produsul înainte de a-l cumpăra.<br />
              • Raportează imediat orice comportament suspect folosind butonul roșu de mai jos.
            </p>
          </div>
        </div>

        {/* Right Column: Title, Price, Location, Seller Contact, Report & Delete (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Title, Price & Location Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Clock className="w-4 h-4 text-slate-400" />
              <span>Publicat {formatTimeAgo(ad.createdAt)}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {(ad.viewsCount || 1) + 1} vizualizări
              </span>
            </div>

            <h1 className="text-xl sm:text-2xl font-black text-slate-900 leading-snug">
              {ad.title}
            </h1>

            {/* Big Price Box */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-baseline justify-between gap-2 flex-wrap">
              <div>
                <span className="text-2xl sm:text-3xl font-black text-[#002f34]">
                  {ad.category === 'ZILIERI - Angajări în Argeș' || ad.zilierType
                    ? `${ad.price} lei / zi`
                    : formatPrice(ad.price, ad.currency, ad.isFree)}
                </span>
                {ad.isNegotiable && !ad.isFree && (
                  <span className="block text-xs font-bold text-slate-500 mt-0.5">
                    {ad.category === 'ZILIERI - Angajări în Argeș' || ad.zilierType ? 'Tarif negociabil' : 'Preț negociabil'}
                  </span>
                )}
              </div>
              <span className="text-xs bg-[#23e5db]/20 text-[#002f34] font-bold px-2.5 py-1 rounded">
                {ad.category}
              </span>
            </div>

            {/* Location Box */}
            <div className="flex items-center justify-between gap-2.5 p-3.5 bg-emerald-50/90 text-emerald-950 rounded-xl border border-emerald-300 text-sm">
              <div className="flex items-center gap-2.5">
                <MapPin className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <div className="font-black text-emerald-950 text-sm sm:text-base">
                    Localitate: {ad.city}, Județul Argeș
                  </div>
                  <div className="text-xs text-emerald-800 font-medium">
                    {ad.neighborhood ? `Zonă / Cartier: ${ad.neighborhood} • ` : ''}România
                  </div>
                </div>
              </div>
              <span className="text-xs font-mono font-black bg-emerald-200 text-emerald-950 px-2 py-0.5 rounded border border-emerald-400 shrink-0">
                AG
              </span>
            </div>
          </div>

          {/* Seller Contact Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-3 pb-1">
              <div className="w-12 h-12 rounded-full bg-[#002f34] text-white flex items-center justify-center font-bold text-lg shrink-0">
                {ad.sellerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <div className="font-bold text-slate-900">{ad.sellerName}</div>
                {isSellerVerified ? (
                  <div className="text-xs font-bold text-emerald-700 flex items-center gap-1 bg-emerald-100/70 px-2 py-0.5 rounded border border-emerald-200 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>✓ Verificat de Pitești Bazar</span>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                    <span>Cont verificat prin SMS</span>
                  </div>
                )}
              </div>
            </div>

            <a
              href={`tel:${ad.phone}`}
              className="w-full flex items-center justify-center gap-2 bg-[#002f34] hover:bg-[#001d21] text-white font-bold py-3.5 px-4 rounded-xl shadow-md active:scale-98 transition text-center cursor-pointer text-base"
            >
              <Phone className="w-5 h-5 text-[#23e5db]" />
              <span>Sună vânzătorul: {ad.phone}</span>
            </a>

            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-black py-3 px-4 rounded-xl shadow-md active:scale-98 transition text-center cursor-pointer text-sm"
            >
              <MessageCircle className="w-5 h-5 fill-current" />
              <span>Contactează vânzătorul pe WhatsApp</span>
            </a>

            <a
              href="https://wa.me/40759586183"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold py-2.5 px-3 rounded-xl transition text-xs text-center cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366] fill-current" />
              <span>Scrie-ne pe WhatsApp - +40759586183</span>
            </a>

            <button
              type="button"
              onClick={handleCopyPhone}
              className="w-full text-xs text-slate-600 hover:text-slate-900 font-semibold py-1.5 rounded transition text-center cursor-pointer"
            >
              {copiedPhone ? '✓ Număr copiat în clipboard!' : 'Copiază numărul de telefon'}
            </button>
          </div>

          {/* Red Scam Report Box */}
          <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0" />
              <span className="text-xs text-rose-950 font-medium">
                Ți se pare ceva suspect la acest anunț?
              </span>
            </div>
            <button
              type="button"
              onClick={() => onReportAd(ad)}
              className="px-3.5 py-2 bg-rose-600 hover:bg-rose-700 text-white font-black text-xs rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap active:scale-95"
            >
              <AlertTriangle className="w-4 h-4 text-yellow-300" />
              <span>⚠️ Raportează anunț fals / Țeapă</span>
            </button>
          </div>

          {/* Delete action if owner */}
          <div className="bg-white rounded-2xl border border-slate-200 px-4 py-3 flex items-center justify-between gap-2">
            <div className="text-xs text-slate-400">
              ID Anunț: <span className="font-mono text-slate-600">{ad.id}</span>
            </div>

            {onDeleteAd && (
              !showConfirmDelete ? (
                <button
                  type="button"
                  onClick={() => setShowConfirmDelete(true)}
                  className="text-xs text-rose-600 hover:text-rose-800 font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Șterge acest anunț</span>
                </button>
              ) : (
                <div className="flex items-center gap-2 bg-rose-50 p-2 rounded-lg border border-rose-200">
                  <span className="text-xs text-rose-700 font-semibold">Sigur ștergi?</span>
                  <button
                    type="button"
                    onClick={() => onDeleteAd(ad.id)}
                    className="text-xs bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-1 rounded transition cursor-pointer"
                  >
                    Da, șterge
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmDelete(false)}
                    className="text-xs text-slate-600 hover:text-slate-800 px-2 py-1 cursor-pointer"
                  >
                    Anulează
                  </button>
                </div>
              )
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
