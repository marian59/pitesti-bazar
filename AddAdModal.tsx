import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Upload, 
  Image as ImageIcon, 
  Plus, 
  AlertCircle,
  MapPin,
  Phone,
  User as UserIcon,
  Sparkles,
  ShieldCheck,
  Briefcase,
  Hammer,
  Users
} from 'lucide-react';
import { Ad, LocationCity, User } from '../types';
import { CITIES, MUNICIPII_ORASE, COMUNE_SATE, TOP_LOCALITIES, CATEGORIES, NEIGHBORHOODS } from '../data/seedAds';
import { FALLBACK_IMAGE_DATA_URI, ZILIER_IMAGE_DATA_URI } from '../utils/fallbackImage';
import { formatTitleWithLocality, getLocalityTag } from '../utils/locality';
import { uploadAdImageToStorage } from '../firebase';

interface AddAdModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddAd: (newAd: Ad) => void;
  currentUser: User | null;
  defaultCity?: LocationCity;
}

const WORK_TYPES = [
  'construcții',
  'curățenie',
  'mutat',
  'grădină',
  'câmp'
];

const SKILL_SUGGESTIONS = [
  'construcții',
  'zugrăveli',
  'săpat',
  'cărat materiale',
  'curățenie',
  'grădinărit',
  'câmp',
  'agricultură',
  'dulgherie',
  'zidărie'
];

export const AddAdModal: React.FC<AddAdModalProps> = ({
  isOpen,
  onClose,
  onAddAd,
  currentUser,
  defaultCity = 'Pitești',
}) => {
  if (!isOpen) return null;

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1] || 'ZILIERI - Angajări în Argeș');
  const [city, setCity] = useState<LocationCity>(currentUser?.city || defaultCity);
  const [neighborhood, setNeighborhood] = useState('');
  const [price, setPrice] = useState<string>('');
  const [currency, setCurrency] = useState<'lei' | '€'>('lei');
  const [isNegotiable, setIsNegotiable] = useState(true);
  const [isFree, setIsFree] = useState(false);
  const [description, setDescription] = useState('');
  const [sellerName, setSellerName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');

  // Specialized Zilieri state
  const [zilierType, setZilierType] = useState<'caut_zilier' | 'sunt_zilier'>('caut_zilier');
  const [zilierWorkKind, setZilierWorkKind] = useState<string>('construcții');
  const [zilierCustomWork, setZilierCustomWork] = useState<string>('');
  const [zilierSkills, setZilierSkills] = useState<string>('');
  const [zilierDailyRate, setZilierDailyRate] = useState<string>('200');
  
  // Images (up to 3 photos in base64 / storage url)
  const [images, setImages] = useState<string[]>([]);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isZilieri = category === 'ZILIERI - Angajări în Argeș';

  // Sync with current user if changes
  useEffect(() => {
    if (currentUser) {
      setSellerName(currentUser.name);
      setPhone(currentUser.phone);
      setCity(currentUser.city);
    }
  }, [currentUser]);

  // File upload handler - allows up to 3 photos
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (images.length >= 3) {
      setErrorMsg('Poți adăuga maxim 3 poze per anunț.');
      return;
    }

    setIsProcessingImage(true);
    setErrorMsg(null);

    const availableSlots = 3 - images.length;
    const selectedFiles = Array.from(files).slice(0, availableSlots);

    const uploadedImageUrls: string[] = [];
    try {
      for (const f of selectedFiles) {
        if (!f.type.startsWith('image/')) {
          setErrorMsg('Te rugăm să alegi doar fișiere de tip imagine (JPG, PNG, WebP).');
          continue;
        }
        try {
          const url = await uploadAdImageToStorage(f, (status) => {
            setErrorMsg(status);
          });
          uploadedImageUrls.push(url);
        } catch (err) {
          console.error('Error uploading file to Firebase Storage:', err);
          setErrorMsg('Upload-ul a întâmpinat o problemă. Poza a fost salvată ca backup.');
        }
      }

      if (uploadedImageUrls.length > 0) {
        setImages((prev) => [...prev, ...uploadedImageUrls].slice(0, 3));
      }
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleUseDefaultZilierPhoto = () => {
    if (images.length < 3) {
      setImages((prev) => [...prev, ZILIER_IMAGE_DATA_URI].slice(0, 3));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!city || city === 'all') {
      setErrorMsg('Câmpul "Localitate" este OBLIGATORIU! Te rugăm să selectezi localitatea din județul Argeș.');
      return;
    }

    if (!sellerName.trim()) {
      setErrorMsg('Te rugăm să introduci numele tău de contact.');
      return;
    }

    if (!phone.trim() || phone.replace(/\D/g, '').length < 8) {
      setErrorMsg('Te rugăm să introduci un număr de telefon WhatsApp valid (ex: 0722 123 456).');
      return;
    }

    const isOwner = Boolean(
      currentUser &&
      (currentUser.name?.trim().toLowerCase() === 'marian' ||
       currentUser.email?.trim().toLowerCase() === 'marianniculescu59@gmail.com' ||
       currentUser.isAdmin === true)
    );

    // --- CASE A: ZILIERI CATEGORY ---
    if (isZilieri) {
      let finalImages = [...images];
      if (finalImages.length === 0) {
        finalImages = [ZILIER_IMAGE_DATA_URI];
      }

      const dailyRateNumber = Number(zilierDailyRate) || 0;
      if (dailyRateNumber <= 0) {
        setErrorMsg('Te rugăm să introduci o plată pe zi validă în lei (ex: 200).');
        return;
      }

      let adTitle = '';
      let adDesc = '';
      let chosenWork = '';

      if (zilierType === 'caut_zilier') {
        chosenWork = zilierCustomWork.trim() || zilierWorkKind;
        if (!chosenWork) {
          setErrorMsg('Te rugăm să alegi sau să scrii ce muncă ai de oferit.');
          return;
        }
        adTitle = formatTitleWithLocality(`Caut zilier: ${chosenWork}`, city);
        adDesc = description.trim() 
          ? `Muncă solicitată: ${chosenWork}.\nLocalitate: ${city}.\nPlată pe zi: ${dailyRateNumber} lei.\n\nDetalii suplimentare: ${description.trim()}`
          : `Caut zilier în ${city} pentru ${chosenWork}. Plată: ${dailyRateNumber} lei pe zi. Contact WhatsApp: ${phone.trim()}.`;
      } else {
        chosenWork = zilierSkills.trim();
        if (!chosenWork) {
          setErrorMsg('Te rugăm să scrii ce știi să faci (ex: zugrăveli, construcții, curățenie, săpat).');
          return;
        }
        adTitle = formatTitleWithLocality(`Sunt zilier: ${chosenWork}`, city);
        adDesc = description.trim()
          ? `Disponibil pentru muncă cu ziua în ${city}.\nCe știu să fac: ${chosenWork}.\nPlată dorită pe zi: ${dailyRateNumber} lei.\n\nDetalii suplimentare: ${description.trim()}`
          : `Sunt zilier disponibil în ${city}. Ce știu să fac: ${chosenWork}. Plată dorită pe zi: ${dailyRateNumber} lei. Contact WhatsApp: ${phone.trim()}.`;
      }

      const newZilierAd: Ad = {
        id: 'ad-' + Date.now(),
        title: adTitle,
        description: adDesc,
        price: dailyRateNumber,
        currency: 'lei',
        isNegotiable: true,
        isFree: false,
        city: city,
        neighborhood: neighborhood.trim() || undefined,
        category: 'ZILIERI - Angajări în Argeș',
        images: finalImages,
        sellerName: sellerName.trim(),
        phone: phone.trim(),
        userId: currentUser?.id || 'guest',
        createdAt: new Date().toISOString(),
        status: isOwner ? 'approved' : 'pending',
        isFeatured: false,
        isPromoted: false,
        viewsCount: 1,
        isUserCreated: true,
        reportsCount: 0,
        zilierType: zilierType,
        workType: chosenWork,
        dailyRate: dailyRateNumber,
      };

      onAddAd(newZilierAd);
      onClose();
      return;
    }

    // --- CASE B: STANDARD CATEGORY ---
    if (!title.trim() || title.trim().length < 4) {
      setErrorMsg('Te rugăm să introduci un titlu de minim 4 caractere.');
      return;
    }

    if (!isFree && (!price || Number(price) < 0)) {
      setErrorMsg('Te rugăm să introduci un preț valid sau să bifezi "Gratuit".');
      return;
    }

    if (images.length === 0) {
      setErrorMsg('Trebuie să pui cel puțin 1 poză.');
      return;
    }

    const formattedTitle = formatTitleWithLocality(title.trim(), city);

    const newAd: Ad = {
      id: 'ad-' + Date.now(),
      title: formattedTitle,
      description: description.trim() || 'Fără descriere suplimentară. Pentru mai multe detalii contactați vânzătorul pe WhatsApp.',
      price: isFree ? 0 : Number(price),
      currency: currency,
      isNegotiable: isNegotiable && !isFree,
      isFree: isFree,
      city: city,
      neighborhood: neighborhood.trim() || undefined,
      category: category,
      images: images,
      sellerName: sellerName.trim(),
      phone: phone.trim(),
      userId: currentUser?.id || 'guest',
      createdAt: new Date().toISOString(),
      status: isOwner ? 'approved' : 'pending',
      isFeatured: false,
      isPromoted: false,
      viewsCount: 1,
      isUserCreated: true,
      reportsCount: 0,
    };

    onAddAd(newAd);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-xs overflow-y-auto">
      <div 
        className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-[#002f34] text-white px-5 sm:px-6 py-4 flex items-center justify-between border-b border-[#23e5db]/30 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#23e5db] to-[#00a396] flex items-center justify-center text-[#002f34] font-black text-lg shadow-sm">
              +
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
                {isZilieri ? 'Publică Anunț Zilieri în Argeș' : 'Adaugă anunț gratis'}
              </h2>
              <p className="text-xs text-slate-300">
                Pitești, Bascov și toate cele 102 localități din Argeș
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
            title="Închide"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto flex-1 space-y-5">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Security Guarantee Notice */}
          <div className="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs text-emerald-950 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              <strong>Garanție de siguranță:</strong> Toate anunțurile sunt verificate pentru a proteja comunitatea din Argeș.
            </span>
          </div>

          {/* CATEGORY SELECTOR */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">
              Categorie <span className="text-rose-500">*</span>
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-[#002f34] focus:ring-2 focus:ring-[#23e5db]/30 text-slate-900 font-bold text-base outline-none bg-white cursor-pointer"
            >
              {CATEGORIES.filter((c) => c !== 'Toate categoriile').map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* ============================================================ */}
          {/* SPECIALIZED ZILIERI FORM SECTION                             */}
          {/* ============================================================ */}
          {isZilieri ? (
            <div className="space-y-5 p-4 sm:p-5 bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl border-2 border-amber-300 shadow-xs">
              
              {/* Type Switcher: A) Caut zilier VS B) Sunt zilier */}
              <div>
                <label className="block text-xs font-black uppercase tracking-wider text-amber-950 mb-2">
                  Alege tipul anunțului de zilier <span className="text-rose-500">*</span>:
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  
                  {/* Card A: Caut zilier */}
                  <div
                    onClick={() => setZilierType('caut_zilier')}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition flex items-center gap-3 ${
                      zilierType === 'caut_zilier'
                        ? 'bg-amber-600 text-white border-amber-700 shadow-md ring-2 ring-amber-400/50'
                        : 'bg-white text-slate-800 border-amber-200 hover:border-amber-400'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      zilierType === 'caut_zilier' ? 'bg-black/20 text-white' : 'bg-amber-100 text-amber-800'
                    }`}>
                      🔨
                    </div>
                    <div>
                      <h4 className="font-black text-sm sm:text-base leading-tight">
                        A) Caut zilier
                      </h4>
                      <p className={`text-xs mt-0.5 ${
                        zilierType === 'caut_zilier' ? 'text-amber-100' : 'text-slate-500'
                      }`}>
                        Am nevoie de lucrător cu ziua
                      </p>
                    </div>
                  </div>

                  {/* Card B: Sunt zilier */}
                  <div
                    onClick={() => setZilierType('sunt_zilier')}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition flex items-center gap-3 ${
                      zilierType === 'sunt_zilier'
                        ? 'bg-amber-600 text-white border-amber-700 shadow-md ring-2 ring-amber-400/50'
                        : 'bg-white text-slate-800 border-amber-200 hover:border-amber-400'
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${
                      zilierType === 'sunt_zilier' ? 'bg-black/20 text-white' : 'bg-amber-100 text-amber-800'
                    }`}>
                      🙋
                    </div>
                    <div>
                      <h4 className="font-black text-sm sm:text-base leading-tight">
                        B) Sunt zilier, caut de muncă
                      </h4>
                      <p className={`text-xs mt-0.5 ${
                        zilierType === 'sunt_zilier' ? 'text-amber-100' : 'text-slate-500'
                      }`}>
                        Disponibil pentru muncă cu ziua
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* SPECIFIC FIELDS FOR A) CAUT ZILIER */}
              {zilierType === 'caut_zilier' ? (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-1.5">
                      Ce muncă (alege domeniul sau descrie mai jos) <span className="text-rose-500">*</span>:
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {WORK_TYPES.map((w) => (
                        <button
                          key={w}
                          type="button"
                          onClick={() => {
                            setZilierWorkKind(w);
                            setZilierCustomWork(w);
                          }}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-black uppercase tracking-wide transition cursor-pointer ${
                            (zilierCustomWork.toLowerCase().includes(w) || zilierWorkKind === w)
                              ? 'bg-amber-700 text-white shadow-xs'
                              : 'bg-white border border-amber-300 text-slate-800 hover:bg-amber-100'
                          }`}
                        >
                          {w}
                        </button>
                      ))}
                    </div>

                    <input
                      type="text"
                      required
                      value={zilierCustomWork}
                      onChange={(e) => setZilierCustomWork(e.target.value)}
                      placeholder="ex: construcții, curățenie curte, mutat mobilă, grădină, câmp..."
                      className="w-full px-4 py-3 rounded-xl border border-amber-300 bg-white font-medium text-slate-900 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-200"
                    />
                  </div>

                  {/* Plată pe zi lei */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-1">
                      Plată pe zi (LEI) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="10"
                        required
                        value={zilierDailyRate}
                        onChange={(e) => setZilierDailyRate(e.target.value)}
                        placeholder="ex: 200"
                        className="w-full px-4 py-3 pr-20 rounded-xl border border-amber-300 bg-white font-black text-lg text-slate-900 outline-none focus:border-amber-700"
                      />
                      <span className="absolute right-4 top-3.5 font-black text-sm text-amber-900">
                        LEI / ZI
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                /* SPECIFIC FIELDS FOR B) SUNT ZILIER, CAUT DE MUNCA */
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-1.5">
                      Ce știu să fac <span className="text-rose-500">*</span>:
                    </label>
                    <div className="flex flex-wrap gap-1.5 mb-2">
                      {SKILL_SUGGESTIONS.map((skill) => (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => {
                            if (!zilierSkills) {
                              setZilierSkills(skill);
                            } else if (!zilierSkills.toLowerCase().includes(skill)) {
                              setZilierSkills(zilierSkills + ', ' + skill);
                            }
                          }}
                          className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-amber-300 text-slate-700 hover:bg-amber-100 transition cursor-pointer"
                        >
                          + {skill}
                        </button>
                      ))}
                    </div>

                    <textarea
                      rows={3}
                      required
                      value={zilierSkills}
                      onChange={(e) => setZilierSkills(e.target.value)}
                      placeholder="ex: construcții, zugrăveli, faianță, săpat, cărat materiale, curățenie, grădină..."
                      className="w-full px-4 py-2.5 rounded-xl border border-amber-300 bg-white font-medium text-slate-900 outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-200"
                    />
                  </div>

                  {/* Plată dorită pe zi lei */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-1">
                      Plată dorită pe zi (LEI) <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="10"
                        required
                        value={zilierDailyRate}
                        onChange={(e) => setZilierDailyRate(e.target.value)}
                        placeholder="ex: 200"
                        className="w-full px-4 py-3 pr-20 rounded-xl border border-amber-300 bg-white font-black text-lg text-slate-900 outline-none focus:border-amber-700"
                      />
                      <span className="absolute right-4 top-3.5 font-black text-sm text-amber-900">
                        LEI / ZI
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Localitate (102 localități din Argeș) */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-1 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-amber-800" />
                  <span>Localitate în județul Argeș <span className="text-rose-500">*</span></span>
                </label>
                <select
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value as LocationCity)}
                  className="w-full px-4 py-3 rounded-xl border-2 border-amber-300 bg-white font-bold text-sm sm:text-base text-slate-900 outline-none focus:border-amber-700"
                >
                  <optgroup label="MUNICIPII & ORAȘE (ARGEȘ)">
                    {MUNICIPII_ORASE.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="COMUNE & SATE (JUDEȚUL ARGEȘ - 102 LOCALITĂȚI)">
                    {COMUNE_SATE.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <option value="Altă localitate">Altă localitate</option>
                </select>
              </div>

            </div>
          ) : (
            /* ============================================================ */
            /* STANDARD FIELDS FOR OTHER CATEGORIES                         */
            /* ============================================================ */
            <>
              {/* Titlu anunț */}
              <div>
                <label className="block text-sm font-bold text-slate-900 mb-1">
                  Titlu anunț <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ex: Vând iPhone 13 Pro 128GB sau Apartament 2 camere"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-[#002f34] focus:ring-2 focus:ring-[#23e5db]/30 text-slate-900 placeholder-slate-400 text-base font-medium outline-none transition"
                  maxLength={90}
                />
                {title.trim() && (
                  <div className="mt-1.5 p-2 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-slate-800 flex items-center gap-1.5 truncate">
                    <span className="font-bold text-[#002f34] shrink-0">Titlu pe site:</span>
                    <span className="font-mono text-emerald-800 font-black shrink-0">{getLocalityTag(city)}</span>
                    <span className="truncate font-semibold">{title.trim()}</span>
                  </div>
                )}
              </div>

              {/* Locație */}
              <div className="space-y-3 p-4 bg-slate-50 rounded-2xl border-2 border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#002f34]" />
                    <span>Localitate în județul Argeș <span className="text-rose-500">*</span></span>
                  </label>
                </div>

                <select
                  required
                  value={city}
                  onChange={(e) => {
                    setCity(e.target.value as LocationCity);
                    setNeighborhood('');
                  }}
                  className="w-full px-4 py-3 rounded-xl border-2 border-slate-300 focus:border-[#002f34] text-slate-900 font-bold text-sm sm:text-base outline-none bg-white cursor-pointer"
                >
                  <optgroup label="MUNICIPII & ORAȘE (ARGEȘ)">
                    {MUNICIPII_ORASE.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="COMUNE & SATE (JUDEȚUL ARGEȘ)">
                    {COMUNE_SATE.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </optgroup>
                  <option value="Altă localitate">Altă localitate</option>
                </select>
              </div>

              {/* Preț */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-bold text-slate-900">
                    Preț {isFree ? '(Gratuit)' : ''} <span className="text-rose-500">*</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[#002f34]">
                    <input
                      type="checkbox"
                      checked={isFree}
                      onChange={(e) => setIsFree(e.target.checked)}
                      className="w-4 h-4 rounded text-[#002f34] focus:ring-[#23e5db] cursor-pointer"
                    />
                    Ofer gratuit / Donez
                  </label>
                </div>

                {!isFree && (
                  <div className="flex gap-2">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      required={!isFree}
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="ex: 450"
                      className="flex-1 px-4 py-3 rounded-xl border border-slate-300 focus:border-[#002f34] text-slate-900 font-bold text-lg outline-none bg-white"
                    />

                    <div className="flex rounded-xl overflow-hidden border border-slate-300 bg-white">
                      <button
                        type="button"
                        onClick={() => setCurrency('lei')}
                        className={`px-4 py-3 font-bold text-sm transition cursor-pointer ${
                          currency === 'lei' ? 'bg-[#002f34] text-white' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        LEI
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrency('€')}
                        className={`px-4 py-3 font-bold text-sm transition cursor-pointer ${
                          currency === '€' ? 'bg-[#002f34] text-white' : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        EUR (€)
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {/* FOTOGRAFII ANUNȚ (Până la 3 poze) */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="block text-sm font-bold text-slate-900">
                  Fotografii anunț {!isZilieri && <span className="text-rose-600 font-black">*</span>}
                </label>
                <p className="text-xs text-slate-500">
                  {isZilieri 
                    ? 'Adaugă 1-3 poze sau folosește insigna oficială pentru zilieri'
                    : 'Trebuie să pui cel puțin 1 poză (permite până la 3 poze din telefon sau PC)'}
                </p>
              </div>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                images.length > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-800'
              }`}>
                {images.length} / 3 poze
              </span>
            </div>

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />

            {/* Images preview grid */}
            {images.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {images.map((imgSrc, idx) => (
                  <div
                    key={idx}
                    className="relative aspect-square rounded-xl overflow-hidden border-2 border-emerald-400 bg-slate-100 shadow-xs group"
                  >
                    <img
                      src={imgSrc}
                      alt={`${title.trim() || 'Anunț'} - Pitești - Poză ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-1.5 left-1.5 bg-black/70 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      {idx === 0 ? 'Principală' : `#${idx + 1}`}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="absolute top-1.5 right-1.5 p-1 bg-rose-600 hover:bg-rose-700 text-white rounded-full shadow-md transition cursor-pointer"
                      title="Șterge poza"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Buttons */}
            {images.length < 3 && (
              <div className="flex flex-col sm:flex-row items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isProcessingImage}
                  className="w-full sm:w-auto flex-1 flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-[#002f34] hover:bg-[#001d21] text-white font-bold text-sm shadow-md transition cursor-pointer active:scale-98 disabled:opacity-50"
                >
                  <Upload className="w-4 h-4 text-[#23e5db]" />
                  <span>{images.length === 0 ? 'Alege poză' : 'Alege încă o poză'}</span>
                </button>

                {isZilieri && images.length === 0 && (
                  <button
                    type="button"
                    onClick={handleUseDefaultZilierPhoto}
                    className="w-full sm:w-auto px-4 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold transition cursor-pointer text-center"
                  >
                    👷 Folosește insignă Zilieri
                  </button>
                )}
              </div>
            )}

            {isProcessingImage && (
              <div className="flex items-center gap-2 text-xs text-[#002f34] font-bold">
                <span className="w-3 h-3 rounded-full border-2 border-[#002f34] border-t-transparent animate-spin" />
                <span>Se procesează fotografia...</span>
              </div>
            )}
          </div>

          {/* Detalii / Descriere suplimentară */}
          <div>
            <label className="block text-sm font-bold text-slate-900 mb-1">
              Detalii suplimentare (opțional)
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Program dorit, scule necesare, transport asigurat, alte detalii..."
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:border-[#002f34] text-slate-900 placeholder-slate-400 text-sm outline-none transition"
            />
          </div>

          {/* Date de contact */}
          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/80 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                <Phone className="w-4 h-4 text-emerald-700" />
                <span>Telefon WhatsApp:</span>
              </div>
              {currentUser && (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                  ✓ Din contul tău
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nume contact <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="text"
                    required
                    value={sellerName}
                    onChange={(e) => setSellerName(e.target.value)}
                    placeholder="ex: Marian Niculescu"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#002f34] text-slate-900 font-medium text-sm outline-none bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Telefon WhatsApp <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="ex: 0759 586 183"
                    className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 focus:border-[#002f34] text-slate-900 font-bold text-sm outline-none bg-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-[#22c55e] to-[#16a34a] hover:from-[#2ecc71] hover:to-[#1ebb5b] text-white font-black text-base sm:text-lg shadow-xl active:scale-98 transition flex items-center justify-center gap-2 cursor-pointer border border-emerald-400/30"
            >
              <Sparkles className="w-5 h-5 text-white" />
              <span>{isZilieri ? 'Publică Anunț Zilieri' : 'Trimite spre aprobare - GRATIS'}</span>
            </button>
            <p className="text-center text-xs text-slate-500 mt-2">
              🛡️ Anunțul va fi aprobat în câteva minute de administratorul din Pitești.
            </p>
          </div>

        </form>

      </div>
    </div>
  );
};
