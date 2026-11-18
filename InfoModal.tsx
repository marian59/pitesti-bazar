import React, { useState, useEffect } from 'react';
import { X, ShieldAlert, Phone, MessageCircle, Clock, MapPin, CheckCircle2, AlertTriangle, FileText, HelpCircle, Info, ShieldCheck } from 'lucide-react';

export type InfoPageKey =
  | 'despre-noi'
  | 'contact'
  | 'termeni'
  | 'confidentialitate'
  | 'cum-functioneaza'
  | 'raporteaza-teapa';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPage?: InfoPageKey;
}

export const InfoModal: React.FC<InfoModalProps> = ({
  isOpen,
  onClose,
  initialPage = 'despre-noi',
}) => {
  const [activeTab, setActiveTab] = useState<InfoPageKey>(initialPage);

  useEffect(() => {
    if (initialPage) {
      setActiveTab(initialPage);
    }
  }, [initialPage, isOpen]);

  if (!isOpen) return null;

  const tabs: { key: InfoPageKey; label: string; icon: React.ReactNode }[] = [
    { key: 'despre-noi', label: 'Despre noi', icon: <Info className="w-4 h-4" /> },
    { key: 'contact', label: 'Contact', icon: <Phone className="w-4 h-4" /> },
    { key: 'termeni', label: 'Termeni și Condiții', icon: <FileText className="w-4 h-4" /> },
    { key: 'confidentialitate', label: 'Confidențialitate', icon: <ShieldCheck className="w-4 h-4" /> },
    { key: 'cum-functioneaza', label: 'Cum funcționează', icon: <HelpCircle className="w-4 h-4" /> },
    { key: 'raporteaza-teapa', label: 'Raportează țeapă', icon: <AlertTriangle className="w-4 h-4 text-rose-500" /> },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/75 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden border border-slate-200 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#002f34] text-white px-5 py-4 flex items-center justify-between border-b border-[#002327]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#23e5db] text-[#002f34] flex items-center justify-center font-black text-sm">
              PB
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-white leading-tight">
                Pitești Bazar • Informații Utile
              </h2>
              <p className="text-xs text-slate-300">
                Ghid, siguranță și detalii pentru utilizatorii din județul Argeș
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition cursor-pointer"
            title="Închide fereastra"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 overflow-x-auto bg-slate-100 p-2 border-b border-slate-200 scrollbar-none">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#002f34] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/80'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content Area */}
        <div className="p-5 sm:p-7 overflow-y-auto space-y-6 text-slate-700 leading-relaxed text-sm">
          {/* 1. DESPRE NOI */}
          {activeTab === 'despre-noi' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-black text-slate-900">Despre Pitești Bazar</h3>
                <p className="text-xs text-slate-500">Comunitatea de vânzări locale a județului Argeș</p>
              </div>

              <p className="text-base font-semibold text-[#002f34]">
                Pitești Bazar - Anunțuri gratuite Pitești, Mioveni și Curtea de Argeș. Cumpără și vinde simplu și rapid ca pe OLX, fără comisioane, în județul Argeș.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                  <div className="flex items-center gap-2 font-bold text-emerald-900 text-sm mb-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    <span>100% Gratuit & Fără Comisioane</span>
                  </div>
                  <p className="text-xs text-emerald-800">
                    Oricine poate adăuga anunțuri cu poze, preț și telefon fără să plătească nimic.
                  </p>
                </div>

                <div className="p-4 bg-teal-50 border border-teal-200 rounded-xl">
                  <div className="flex items-center gap-2 font-bold text-teal-900 text-sm mb-1">
                    <ShieldCheck className="w-4 h-4 text-teal-600" />
                    <span>Verificare Manuală Argeș</span>
                  </div>
                  <p className="text-xs text-teal-800">
                    Fiecare anunț este verificat cu atenție înainte de publicare pentru a elimina tentativele de fraudă.
                  </p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <h4 className="font-bold text-slate-900">Misiunea noastră:</h4>
                <p className="text-xs text-slate-600">
                  Am creat Pitești Bazar ca alternativă dedicată locuitorilor din Pitești, Mioveni, Curtea de Argeș, Topoloveni, Costești și Ștefănești. Fără conturi fantomă, fără formulare complicate și fără intermediari: cumperi și vinzi direct, față în față, în siguranță deplină.
                </p>
              </div>
            </div>
          )}

          {/* 2. CONTACT */}
          {activeTab === 'contact' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-black text-slate-900">Contact & Asistență</h3>
                <p className="text-xs text-slate-500">Suntem mereu aproape de comunitatea argeșeană</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <MapPin className="w-4 h-4 text-[#23e5db]" />
                    <span>Locație fizică</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Oraș Pitești, Județul Argeș, România
                  </p>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-950 font-bold text-sm">
                    <MessageCircle className="w-4 h-4 text-[#25D366]" />
                    <span>WhatsApp Asistență & Administrator</span>
                  </div>
                  <a
                    href="https://wa.me/40759586183?text=Salut%20Pite%C8%99ti%20Bazar!"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#25D366] hover:bg-[#20ba5a] text-white font-black text-xs shadow-xs transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5 fill-current" />
                    <span>Scrie-ne pe WhatsApp - +40759586183</span>
                  </a>
                  <p className="text-[11px] text-emerald-800 font-medium">
                    Număr WhatsApp: +40759586183
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                    <Clock className="w-4 h-4 text-[#23e5db]" />
                    <span>Program Suport & Verificare</span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Luni - Duminică: 08:00 - 22:00
                  </p>
                </div>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Garanția Siguranței</span>
                  </div>
                  <p className="text-xs text-emerald-800 font-semibold">
                    Toate anunțurile sunt verificate manual de administrator.
                  </p>
                </div>
              </div>

              <div className="p-4 bg-emerald-50/80 border border-emerald-300 rounded-xl text-xs text-emerald-950 space-y-2">
                <p className="font-bold flex items-center gap-1.5 text-emerald-900">
                  <MessageCircle className="w-4 h-4 text-[#25D366]" />
                  <span>Ai o întrebare sau ai nevoie de ajutor la postarea unui anunț?</span>
                </p>
                <p className="text-emerald-900/90 leading-relaxed">
                  Trimite-ne un mesaj direct pe WhatsApp la <strong>+40759586183</strong> sau folosește butonul de raportare direct din pagina oricărui anunț. Răspundem prompt în timpul programului de lucru.
                </p>
                <a
                  href="https://wa.me/40759586183?text=Salut%20Pite%C8%99ti%20Bazar!"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-[#25D366] hover:bg-[#20ba5a] text-white font-black rounded-lg text-xs transition shadow-sm"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                  <span>Deschide WhatsApp: +40759586183</span>
                </a>
              </div>
            </div>
          )}

          {/* 3. TERMENI SI CONDITII */}
          {activeTab === 'termeni' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-black text-slate-900">Termeni și Condiții de Utilizare</h3>
                <p className="text-xs text-slate-500">Reguli pentru o platformă cinstită și curată în Argeș</p>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <div className="p-3 bg-slate-50 border-l-4 border-[#002f34] rounded-r-lg">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">1. Gratuitatea Serviciilor</h4>
                  <p>
                    Postarea și căutarea anunțurilor pe platforma Pitești Bazar este complet gratuită pentru toți utilizatorii din județul Argeș.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border-l-4 border-[#002f34] rounded-r-lg">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">2. Verificarea Anunțurilor & SMS</h4>
                  <p>
                    Pentru a descuraja fraudele, conturile sunt validate prin verificare SMS pe număr real de telefon (un număr de telefon = un singur cont). Toate anunțurile noi intră în verificare manuală înainte de afișarea publică.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border-l-4 border-rose-600 rounded-r-lg">
                  <h4 className="font-bold text-rose-900 text-sm mb-1">3. Conținut Interzis & Toleranță Zero Fraudă</h4>
                  <p>
                    Sunt strict interzise produsele contrafăcute, substanțele ilegale, anunțurile cu date false sau cererile de plată în avans prin transferuri suspecte. Orice utilizator suspectat de tentativă de înșelăciune este blocat definitiv pe bază de număr de telefon și IP.
                  </p>
                </div>

                <div className="p-3 bg-slate-50 border-l-4 border-[#002f34] rounded-r-lg">
                  <h4 className="font-bold text-slate-900 text-sm mb-1">4. Răspunderea Tranzacțiilor</h4>
                  <p>
                    Tranzacțiile au loc direct între cumpărător și vânzător. Recomandăm întotdeauna întâlnirea față în față în locuri publice din Pitești, Mioveni, Curtea de Argeș sau celelalte localități argeșene pentru predarea personală a bunurilor.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 4. CONFIDENTIALITATE */}
          {activeTab === 'confidentialitate' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-black text-slate-900">Politică de Confidențialitate</h3>
                <p className="text-xs text-slate-500">Datele tale sunt respectate și protejate</p>
              </div>

              <div className="space-y-3 text-xs text-slate-600">
                <p>
                  Platforma Pitești Bazar respectă intimitatea utilizatorilor săi și respectă legislația europeană privind protecția datelor (GDPR).
                </p>

                <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-emerald-950 text-sm">Ce date colectăm:</h4>
                  <ul className="list-disc list-inside space-y-1 text-emerald-900">
                    <li>Numele ales pentru afișarea pe anunțuri</li>
                    <li>Numărul de telefon pentru contactul direct cu cumpărătorii</li>
                    <li>Orașul din județul Argeș pentru filtrare locală</li>
                  </ul>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5">
                  <h4 className="font-bold text-slate-900 text-sm">Garanțiile noastre:</h4>
                  <ul className="list-disc list-inside space-y-1">
                    <li>Nu vindem și nu înstrăinăm datele tale către nicio companie terță de publicitate.</li>
                    <li>Nu trimitem mesaje comerciale nesolicitate (fără spam).</li>
                    <li>Poți oricând să editezi sau să ștergi anunțurile tale direct din secțiunea „Anunțurile mele”.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* 5. CUM FUNCTIONEAZA */}
          {activeTab === 'cum-functioneaza' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-slate-200 pb-3">
                <h3 className="text-xl font-black text-slate-900">Cum funcționează Pitești Bazar</h3>
                <p className="text-xs text-slate-500">Simplu ca pe OLX, conceput pentru toți argeșenii</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#002f34] text-white flex items-center justify-center font-black text-base">
                    1
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Cauți sau filtrezi</h4>
                  <p className="text-slate-600">
                    Scrii ce cauți în bara mare de căutare sau apeși pe orașul tău (Pitești, Mioveni, Curtea de Argeș etc.). Nu e nevoie de cont pentru a vedea anunțurile!
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-[#23e5db] text-[#002f34] flex items-center justify-center font-black text-base">
                    2
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Publici anunț gratis</h4>
                  <p className="text-slate-600">
                    Apeși butonul mare verde „Adaugă anunț gratis”, pui titlul, poza, prețul și telefonul. Te autentifici simplu prin SMS și anunțul intră în verificare.
                  </p>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex flex-col items-center text-center space-y-2">
                  <div className="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-black text-base">
                    3
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">Vânzare directă</h4>
                  <p className="text-slate-600">
                    Cumpărătorul te sună direct la numărul tău de telefon. Vă întâlniți local în Argeș, verificați produsul și faceți schimbul fără comisioane.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 6. RAPORTEAZA TEAPA */}
          {activeTab === 'raporteaza-teapa' && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="border-b border-rose-200 pb-3">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="w-6 h-6 text-rose-600" />
                  <h3 className="text-xl font-black text-rose-950">Sistem Anti-Țeapă Pitești Bazar</h3>
                </div>
                <p className="text-xs text-rose-700 font-semibold">
                  Protecție activă pentru toți argeșenii • Intervenție în maxim 10 minute
                </p>
              </div>

              <div className="p-4 bg-rose-50 border-2 border-rose-200 rounded-xl space-y-3">
                <h4 className="font-black text-rose-900 text-sm flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Cum raportezi un anunț suspect sau un hoț:
                </h4>
                <ol className="list-decimal list-inside space-y-2 text-xs text-rose-950 font-medium">
                  <li>
                    Deschide anunțul pe care îl consideri suspect.
                  </li>
                  <li>
                    Apasă butonul roșu mare: <span className="font-bold text-rose-700 bg-white px-2 py-0.5 rounded border border-rose-300">⚠️ Raportează anunț fals / Țeapă</span>.
                  </li>
                  <li>
                    Selectează motivul (Preț nerealist, Vânzătorul cere bani în avans, Poze furate de pe internet etc.).
                  </li>
                  <li>
                    Raportul ajunge instant în panoul de urgență al administratorului, care verifică situația și <span className="underline font-bold">blochează definitiv</span> numărul și toate anunțurile hoțului.
                  </li>
                </ol>
              </div>

              <div className="p-4 bg-slate-900 text-white rounded-xl space-y-2">
                <h4 className="font-bold text-amber-400 text-sm">Sfaturi esențiale pentru siguranța ta:</h4>
                <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-300">
                  <li><strong>Nu trimite niciodată bani în avans</strong> (garanții sau transfer bancar).</li>
                  <li>Întâlnește-te întotdeauna într-un loc public circulat din Pitești, Mioveni, Curtea de Argeș etc.</li>
                  <li>Testează și inspectează produsul înainte de a cumpăra.</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Pitești Bazar • Creat pentru comunitatea din Argeș
          </span>
          <button
            onClick={onClose}
            className="bg-[#002f34] hover:bg-[#001f22] text-white px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer"
          >
            Am înțeles / Închide
          </button>
        </div>
      </div>
    </div>
  );
};
