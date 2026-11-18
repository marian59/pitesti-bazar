import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Clock, ShieldCheck, AlertTriangle, ArrowRight, ExternalLink, MessageCircle, Phone } from 'lucide-react';
import { LocationCity } from '../types';
import { InfoPageKey } from './InfoModal';
import { getCitySlug } from '../utils/seo';

interface FooterProps {
  onSelectCity: (city: LocationCity | 'all') => void;
  onOpenInfo: (page: InfoPageKey) => void;
  onResetData?: () => void;
  cityCounts?: Record<string, number>;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCity,
  onOpenInfo,
  onResetData,
  cityCounts,
}) => {
  const coveredCities: LocationCity[] = [
    'Pitești',
    'Curtea de Argeș',
    'Câmpulung',
    'Mioveni',
    'Topoloveni',
    'Costești',
    'Ștefănești',
    'Bascov',
    'Bradu',
    'Mărăcineni',
  ];

  const infoLinks: { key: InfoPageKey; label: string; isWarning?: boolean }[] = [
    { key: 'despre-noi', label: 'Despre noi' },
    { key: 'contact', label: 'Contact' },
    { key: 'termeni', label: 'Termeni și Condiții' },
    { key: 'confidentialitate', label: 'Politică de Confidențialitate' },
    { key: 'cum-functioneaza', label: 'Cum funcționează' },
    { key: 'raporteaza-teapa', label: 'Raportează țeapă', isWarning: true },
  ];

  return (
    <footer className="w-full bg-[#002428] text-white mt-20 border-t-4 border-[#23e5db] shadow-2xl relative z-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10">
        
        {/* 4 COLUMNS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 pb-12 border-b border-white/15">
          
          {/* COLOANA 1: LOGO & DESCRIERE */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-[#23e5db] text-[#002f34] flex items-center justify-center font-black text-lg shadow-md shrink-0">
                PB
              </div>
              <div>
                <span className="text-2xl font-black tracking-tight text-white block">
                  Pitești<span className="text-[#23e5db]">Bazar</span>
                </span>
                <span className="text-[10px] text-slate-300 uppercase tracking-widest font-bold">
                  Argeș • Anunțuri Gratuite
                </span>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed font-normal">
              Pitești Bazar - Anunțuri gratuite Pitești, Mioveni și Curtea de Argeș. Cumpără și vinde simplu și rapid ca pe OLX, fără comisioane, în județul Argeș.
            </p>

            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1 bg-[#00383e] text-[#23e5db] px-2.5 py-1 rounded-md font-semibold border border-[#23e5db]/20">
                ✓ 100% Gratuit
              </span>
              <span className="inline-flex items-center gap-1 bg-[#00383e] text-emerald-300 px-2.5 py-1 rounded-md font-semibold border border-emerald-500/20">
                ✓ Fără comisioane
              </span>
            </div>
          </div>

          {/* COLOANA 2: ZONE ACOPERITE ÎN ARGEȘ */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-wider border-b border-white/15 pb-2.5 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#23e5db]" />
              <span>ZONE ACOPERITE ÎN ARGEȘ</span>
            </h3>

            <ul className="space-y-2 text-sm">
              {coveredCities.map((city) => {
                const count = cityCounts?.[city];
                const citySlug = getCitySlug(city);
                return (
                  <li key={city}>
                    <Link
                      to={citySlug ? `/anunturi/${citySlug}` : '/'}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectCity(city);
                      }}
                      className="group w-full flex items-center justify-between text-left text-slate-200 hover:text-[#23e5db] py-1 transition cursor-pointer"
                    >
                      <span className="flex items-center gap-2 font-medium group-hover:translate-x-1 transition-transform">
                        <span className="text-[#23e5db] text-xs">▸</span>
                        <span>{city}</span>
                      </span>
                      {count !== undefined && count > 0 && (
                        <span className="text-[11px] font-bold bg-[#00383e] text-slate-300 px-2 py-0.5 rounded-full group-hover:bg-[#23e5db] group-hover:text-[#002f34] transition">
                          {count}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}

              <li className="pt-2 border-t border-white/10">
                <Link
                  to="/anunturi"
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectCity('all');
                  }}
                  className="w-full flex items-center justify-between text-left text-[#23e5db] hover:text-white font-bold py-1 transition cursor-pointer text-xs"
                >
                  <span>Toate localitățile din Argeș</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </li>
            </ul>
          </div>

          {/* COLOANA 3: INFORMAȚII */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-wider border-b border-white/15 pb-2.5 flex items-center gap-2">
              <span>INFORMAȚII</span>
            </h3>

            <ul className="space-y-2.5 text-sm">
              {infoLinks.map((item) => (
                <li key={item.key}>
                  <button
                    onClick={() => onOpenInfo(item.key)}
                    className={`w-full flex items-center justify-between text-left py-1 transition cursor-pointer group ${
                      item.isWarning
                        ? 'text-rose-400 hover:text-rose-300 font-bold'
                        : 'text-slate-200 hover:text-[#23e5db] font-medium'
                    }`}
                  >
                    <span className="flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                      {item.isWarning ? (
                        <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                      ) : (
                        <span className="text-slate-400 group-hover:text-[#23e5db] text-xs">▸</span>
                      )}
                      <span>{item.label}</span>
                    </span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-50 group-hover:opacity-100 transition-opacity" />
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* COLOANA 4: CONTACT */}
          <div className="space-y-4">
            <h3 className="text-sm font-black text-white uppercase tracking-wider border-b border-white/15 pb-2.5 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>CONTACT</span>
            </h3>

            <div className="space-y-3.5 text-sm text-slate-200">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#23e5db] shrink-0 mt-0.5" />
                <div>
                  <span className="block font-semibold text-white">Oraș Pitești, Județul Argeș</span>
                  <span className="text-xs text-slate-400">România</span>
                </div>
              </div>

              {/* Big Green WhatsApp Button */}
              <div className="pt-1">
                <a
                  href="https://wa.me/40759586183"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20ba5a] active:scale-95 text-white font-black py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2.5 transition-all text-sm group"
                >
                  <MessageCircle className="w-5 h-5 fill-current" />
                  <span>Scrie-ne pe WhatsApp - +40759586183</span>
                </a>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-[#25D366] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs text-slate-400">Număr WhatsApp oficial:</span>
                  <a
                    href="https://wa.me/40759586183"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-white hover:text-[#25D366] font-mono text-sm tracking-wide transition"
                  >
                    +40759586183
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-[#23e5db] shrink-0 mt-0.5" />
                <div>
                  <span className="block text-xs text-slate-400">Program suport:</span>
                  <span className="font-semibold text-white text-xs leading-snug block">
                    Luni - Duminică 08:00 - 22:00
                  </span>
                  <span className="text-[11px] text-emerald-300 font-medium">
                    Răspundem rapid pe WhatsApp
                  </span>
                </div>
              </div>

              {/* Text: Toate anunturile sunt verificate manual */}
              <div className="pt-1">
                <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-emerald-200">
                  <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold block text-emerald-300">
                      Toate anunțurile sunt verificate manual
                    </span>
                    <span className="text-[11px] text-emerald-400/80">
                      Protejăm argeșenii împotriva tentativelor de fraudă.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* BOTTOM COPYRIGHT LINE */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between text-xs text-slate-400 gap-4 text-center md:text-left">
          <p className="font-medium text-slate-300">
            © 2026 Pitești Bazar - Toate drepturile rezervate. Anunțuri gratuite în județul Argeș. Pitești - Mioveni - Curtea de Argeș - Topoloveni - Costești - Ștefănești
          </p>

          <div className="flex items-center gap-4 text-slate-400 flex-wrap justify-center">
            {onResetData && (
              <button
                onClick={onResetData}
                className="hover:text-white underline text-[11px] cursor-pointer"
                title="Resetează anunțurile la setul implicit"
              >
                Reîncarcă date
              </button>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};
