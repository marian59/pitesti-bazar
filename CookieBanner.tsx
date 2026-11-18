import React, { useState, useEffect } from 'react';
import { Cookie } from 'lucide-react';

const COOKIE_CONSENT_KEY = 'pitesti_bazar_cookie_consent';

interface CookieBannerProps {
  onOpenPrivacyPolicy: () => void;
}

function clearAnalyticsCookies() {
  if (typeof document === 'undefined') return;
  const cookies = document.cookie.split(';');
  for (const cookie of cookies) {
    const eqPos = cookie.indexOf('=');
    const name = eqPos > -1 ? cookie.substr(0, eqPos).trim() : cookie.trim();
    if (name.startsWith('_ga') || name.startsWith('_gid') || name.startsWith('_gat')) {
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=.${window.location.hostname}`;
    }
  }
}

export const CookieBanner: React.FC<CookieBannerProps> = ({ onOpenPrivacyPolicy }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COOKIE_CONSENT_KEY);
      if (saved !== 'accepted' && saved !== 'rejected') {
        setIsVisible(true);
      }
    } catch {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  const handleAccept = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'accepted');
    } catch {
      // ignore storage errors
    }

    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['ga-disable-G-3N79N33JPE'] = false;
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          analytics_storage: 'granted',
        });
        gtag('config', 'G-3N79N33JPE', {
          send_page_view: true,
          cookie_flags: 'SameSite=None;Secure',
        });
      }
    }

    setIsVisible(false);
  };

  const handleReject = () => {
    try {
      localStorage.setItem(COOKIE_CONSENT_KEY, 'rejected');
    } catch {
      // ignore storage errors
    }

    if (typeof window !== 'undefined') {
      (window as unknown as Record<string, unknown>)['ga-disable-G-3N79N33JPE'] = true;
      const gtag = (window as unknown as { gtag?: (...args: unknown[]) => void }).gtag;
      if (typeof gtag === 'function') {
        gtag('consent', 'update', {
          analytics_storage: 'denied',
          ad_storage: 'denied',
        });
      }
    }
    clearAnalyticsCookies();
    setIsVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Consimțământ cookie-uri"
      className="fixed bottom-0 left-0 right-0 z-50 bg-[#002327] text-white border-t-2 border-[#23e5db]/40 shadow-2xl px-4 py-3 sm:px-6 sm:py-3.5"
    >
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200 leading-snug">
          <Cookie className="w-5 h-5 text-[#23e5db] shrink-0 mt-0.5 hidden sm:block" />
          <div>
            <span>
              Acest site folosește cookie-uri pentru funcționare, statistici (Google Analytics) și pentru a-ți arăta anunțuri locale. Apăsând Accept, ești de acord cu Politica de Confidențialitate.
            </span>{' '}
            <button
              type="button"
              onClick={onOpenPrivacyPolicy}
              className="text-[#23e5db] hover:underline font-semibold underline-offset-2 cursor-pointer inline"
            >
              Vezi Politica de Confidențialitate
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto shrink-0">
          <button
            type="button"
            onClick={handleAccept}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs sm:text-sm shadow-md transition active:scale-95 cursor-pointer"
          >
            Accept
          </button>
          <button
            type="button"
            onClick={handleReject}
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-slate-600 hover:bg-slate-500 text-white font-bold text-xs sm:text-sm shadow-md transition active:scale-95 cursor-pointer"
          >
            Refuz
          </button>
        </div>
      </div>
    </div>
  );
};
