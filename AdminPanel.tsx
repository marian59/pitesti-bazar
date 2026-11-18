import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  Users, 
  Package, 
  DollarSign, 
  Eye, 
  Trash2, 
  Sparkles, 
  Lock, 
  Mail, 
  Phone, 
  CheckCircle, 
  X, 
  AlertTriangle,
  Settings,
  Search,
  ExternalLink,
  Ban,
  UserCheck,
  RefreshCw,
  Clock,
  ShieldCheck,
  CheckCircle2,
  AlertOctagon,
  FileText,
  Edit3
} from 'lucide-react';
import { User, Ad, AdminConfig, DailyStats, AdReport, BlacklistedPhone } from '../types';
import { formatPrice, formatTimeAgo, cleanPhone } from '../utils/storage';
import { approveAdInFirestore, deleteAdFromFirestore } from '../services/adsService';
import { FALLBACK_IMAGE_DATA_URI } from '../utils/fallbackImage';
import { setGAMeasurementId } from '../utils/analytics';

interface AdminPanelProps {
  adminConfig: AdminConfig;
  onUpdateAdminConfig: (cfg: AdminConfig) => void;
  isAdminLoggedIn: boolean;
  currentUser?: User | null;
  onAdminLogin: () => void;
  onAdminLogout: () => void;
  users: User[];
  onUpdateUsers: (users: User[]) => void;
  ads: Ad[];
  onUpdateAds: (ads: Ad[]) => void;
  reports: AdReport[];
  onUpdateReports: (reports: AdReport[]) => void;
  blacklistedPhones: BlacklistedPhone[];
  onUpdateBlacklist: (list: BlacklistedPhone[]) => void;
  dailyStats: DailyStats;
  onClose: () => void;
  onResetAllData: () => void;
  onEditAd?: (ad: Ad) => void;
  isPasswordAuthenticated?: boolean;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  adminConfig,
  onUpdateAdminConfig,
  isAdminLoggedIn,
  currentUser,
  onAdminLogin,
  onAdminLogout,
  users,
  onUpdateUsers,
  ads,
  onUpdateAds,
  reports,
  onUpdateReports,
  blacklistedPhones,
  onUpdateBlacklist,
  dailyStats,
  onClose,
  onResetAllData,
  onEditAd,
  isPasswordAuthenticated,
}) => {
  // First time configuration state
  const [setupEmail, setSetupEmail] = useState(adminConfig.email || 'MarianNiculescu59@gmail.com');
  const [setupPhone, setSetupPhone] = useState(adminConfig.phone || '0722123456');
  const [setupPassword, setSetupPassword] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTime, setLockoutTime] = useState<number | null>(null);

  // Dashboard active tab
  const [activeTab, setActiveTab] = useState<'pending' | 'users' | 'reports' | 'ads' | 'blacklist' | 'settings'>('pending');
  const [adsSearchQuery, setAdsSearchQuery] = useState('');
  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [actionSuccessNotice, setActionSuccessNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setActionSuccessNotice(msg);
    setTimeout(() => setActionSuccessNotice(null), 3500);
  };

  // Password strength helper
  const getPasswordStrength = (pass: string) => {
    if (!pass) return { score: 0, text: 'Lipsă', color: 'text-slate-400' };
    if (pass.length < 8) return { score: 1, text: 'Prea scurtă (minim 8 caractere)', color: 'text-rose-500' };
    const hasNum = /\d/.test(pass);
    const hasLetter = /[a-zA-Z]/.test(pass);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(pass);

    if (hasNum && hasLetter && hasSpecial) return { score: 3, text: 'Foarte puternică (sigură)', color: 'text-emerald-500' };
    if (hasNum && hasLetter) return { score: 2, text: 'Medie (acceptabilă)', color: 'text-amber-500' };
    return { score: 1, text: 'Slabă (adaugă cifre și litere)', color: 'text-rose-400' };
  };

  const [setupError, setSetupError] = useState<string | null>(null);

  // Setup handler with strict 8+ chars and complexity check
  const handleCompleteSetup = (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError(null);
    if (!setupPassword || setupPassword.length < 8) {
      setSetupError('Securitate Admin: Parola trebuie să aibă cel puțin 8 caractere pentru a proteja panoul.');
      return;
    }
    const hasNum = /\d/.test(setupPassword);
    const hasLetter = /[a-zA-Z]/.test(setupPassword);
    if (!hasNum || !hasLetter) {
      setSetupError('Securitate Admin: Parola trebuie să conțină atât litere, cât și cifre.');
      return;
    }

    const updatedConfig: AdminConfig = {
      isConfigured: true,
      email: setupEmail.trim(),
      phone: setupPhone.trim(),
      password: setupPassword,
      promoPrice: 0,
      totalRevenue: 0,
    };

    onUpdateAdminConfig(updatedConfig);
    onAdminLogin();
  };

  // Login handler with owner check and lockout protection
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    const inputId = loginEmail.trim().toLowerCase();
    if (inputId !== 'marianniculescu59@gmail.com' && inputId !== 'marian') {
      setLoginError('Acces interzis. Doar proprietarul are acces.');
      return;
    }

    // Check if locked out
    if (lockoutTime && Date.now() < lockoutTime) {
      const remainingSec = Math.ceil((lockoutTime - Date.now()) / 1000);
      setLoginError(`Panou blocat temporar pentru protecție anti-atac. Reîncearcă în ${remainingSec} secunde.`);
      return;
    }

    if (!adminConfig.password || loginPassword === adminConfig.password) {
      if (!adminConfig.password) {
        onUpdateAdminConfig({ ...adminConfig, password: loginPassword, isConfigured: true });
      }
      setFailedAttempts(0);
      setLockoutTime(null);
      onAdminLogin();
      showNotice('Autentificare ca Proprietar Marian Niculescu reușită!');
    } else {
      const nextFailed = failedAttempts + 1;
      setFailedAttempts(nextFailed);
      if (nextFailed >= 5) {
        setLockoutTime(Date.now() + 60 * 1000); // 1 minute lockout
        setLoginError('Ai greșit parola de 5 ori! Panoul a fost blocat timp de 1 minut pentru securitate.');
      } else {
        setLoginError(`Parolă de administrator incorectă. Încercări rămase: ${5 - nextFailed}`);
      }
    }
  };

  // UNLOCK ADMIN: Unconditional recovery for owner Marian Niculescu
  const handleUnlockAdmin = () => {
    const cleanAdminPhone = cleanPhone(adminConfig.phone || '+40759586183');
    const updatedBlacklist = blacklistedPhones.filter(
      (b) => cleanPhone(b.phone) !== cleanAdminPhone && b.phone.toLowerCase() !== 'marianniculescu59@gmail.com'
    );
    onUpdateBlacklist(updatedBlacklist);

    const updatedUsers = users.map((u) => {
      if (cleanPhone(u.phone) === cleanAdminPhone || u.email?.toLowerCase() === 'marianniculescu59@gmail.com') {
        return { ...u, isBlocked: false, blockReason: undefined };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);

    setLockoutTime(null);
    setFailedAttempts(0);
    onAdminLogin();
    showNotice('🔓 Administratorul Marian Niculescu a fost deblocat complet! Ai acces total fără nicio restricție.');
  };

  // DELETE SINGLE AD
  const handleDeleteAd = (adId: string) => {
    deleteAdFromFirestore(adId).catch((err) => console.error('Error deleting ad from Firestore:', err));
    const updatedAds = ads.filter((a) => a.id !== adId);
    onUpdateAds(updatedAds);
    showNotice('Anunțul a fost șters definitiv din Firestore.');
  };

  // BLOCK USER
  const handleBlockUser = (phoneToBlock: string, userName?: string) => {
    handleBlockDefinitively(phoneToBlock, userName);
  };

  // UNBLOCK USER
  const handleUnblockUser = (phoneToUnblock: string) => {
    handleUnblacklist(phoneToUnblock);
  };

  // DELETE USER ACCOUNT
  const handleDeleteUser = (userId: string, phone: string) => {
    const clean = cleanPhone(phone);
    const updatedUsers = users.filter((u) => u.id !== userId && cleanPhone(u.phone) !== clean);
    onUpdateUsers(updatedUsers);
    showNotice(`Contul utilizatorului (${phone}) a fost șters!`);
  };

  // WARN USER FROM REPORT
  const handleWarnUser = (reportId: string, phone: string) => {
    const updatedReports = reports.map((r) =>
      r.id === reportId ? { ...r, isResolved: true, details: (r.details || '') + ' [AVERTISMENT TRIMIS DE ADMIN]' } : r
    );
    onUpdateReports(updatedReports);
    showNotice(`Avertisment oficial expediat utilizatorului (${phone})!`);
  };

  // BLOCK USER 7 DAYS
  const handleBlock7Days = (phoneToBlock: string, userName?: string, reportId?: string) => {
    const clean = cleanPhone(phoneToBlock);
    const updatedUsers = users.map((u) => {
      if (cleanPhone(u.phone) === clean) {
        return {
          ...u,
          isBlocked: true,
          blockReason: 'Cont blocat temporar 7 zile de administrator pentru investigație țeapă.',
        };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);

    if (reportId) {
      const updatedReports = reports.map((r) => (r.id === reportId ? { ...r, isResolved: true } : r));
      onUpdateReports(updatedReports);
    }
    showNotice(`Utilizatorul ${phoneToBlock} a fost BLOCAT PENTRU 7 ZILE.`);
  };

  // ANTI-SCAM ACTION: BLOCK DEFINITIVELY
  const handleBlockDefinitively = (phoneToBlock: string, userName?: string, reportId?: string) => {
    const clean = cleanPhone(phoneToBlock);

    // 1. Add to blacklist
    const isAlreadyBlacklisted = blacklistedPhones.some((b) => cleanPhone(b.phone) === clean);
    let updatedBlacklist = [...blacklistedPhones];
    if (!isAlreadyBlacklisted) {
      updatedBlacklist = [
        {
          phone: phoneToBlock,
          name: userName || 'Utilizator raportat ca hoț',
          reason: 'Blocat definitiv de administrator pentru anunțuri false / tentativă de țeapă',
          blockedAt: new Date().toISOString(),
        },
        ...blacklistedPhones,
      ];
      onUpdateBlacklist(updatedBlacklist);
    }

    // 2. Mark user as blocked
    const updatedUsers = users.map((u) => {
      if (cleanPhone(u.phone) === clean) {
        return {
          ...u,
          isBlocked: true,
          blockReason: 'Cont blocat de administrator pentru anunțuri false.',
        };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);

    // 3. Mark report as resolved if clicked from reports
    if (reportId) {
      const updatedReports = reports.map((r) => (r.id === reportId ? { ...r, isResolved: true } : r));
      onUpdateReports(updatedReports);
    }

    showNotice(`Numărul ${phoneToBlock} a fost BLOCAT DEFINITIV și trecut pe Lista Neagră!`);
  };

  // ANTI-SCAM ACTION: DELETE ALL ADS OF SCAMMER
  const handleDeleteAllAdsOfUser = (phoneToDelete: string) => {
    const clean = cleanPhone(phoneToDelete);
    const count = ads.filter((a) => cleanPhone(a.phone) === clean).length;

    const updatedAds = ads.filter((a) => cleanPhone(a.phone) !== clean);
    onUpdateAds(updatedAds);
    showNotice(`Toate cele ${count} anunțuri ale acestui utilizator au fost șterse definitiv!`);
  };

  // APPROVE PENDING AD (Real-time Firestore: status -> 'approved')
  const handleApproveAd = (adId: string) => {
    approveAdInFirestore(adId).catch((err) => console.error('Error approving ad in Firestore:', err));
    const updatedAds = ads.map((a) => (a.id === adId ? { ...a, status: 'approved' as const } : a));
    onUpdateAds(updatedAds);
    showNotice('Anunțul a fost aprobat în Firestore și este acum vizibil pe toate dispozitivele!');
  };

  // REJECT / DELETE AD (Real-time Firestore deletion)
  const handleRejectAd = (adId: string) => {
    deleteAdFromFirestore(adId).catch((err) => console.error('Error rejecting/deleting ad in Firestore:', err));
    const updatedAds = ads.filter((a) => a.id !== adId);
    onUpdateAds(updatedAds);
    showNotice('Anunțul a fost respins și șters definitiv din Firestore.');
  };

  // Toggle Promote on an Ad
  const handleTogglePromote = (adId: string) => {
    const updated = ads.map((a) => {
      if (a.id === adId) {
        return { ...a, isPromoted: !a.isPromoted };
      }
      return a;
    });
    onUpdateAds(updated);
    showNotice('Starea de promovare a fost actualizată!');
  };

  // Mark Report as Resolved / False alarm
  const handleResolveReport = (reportId: string) => {
    const updatedReports = reports.map((r) => (r.id === reportId ? { ...r, isResolved: true } : r));
    onUpdateReports(updatedReports);
    showNotice('Raportul a fost marcat ca rezolvat.');
  };

  // Unblock from blacklist
  const handleUnblacklist = (phone: string) => {
    const clean = cleanPhone(phone);
    const updatedBlacklist = blacklistedPhones.filter((b) => cleanPhone(b.phone) !== clean);
    onUpdateBlacklist(updatedBlacklist);

    const updatedUsers = users.map((u) => {
      if (cleanPhone(u.phone) === clean) {
        return { ...u, isBlocked: false };
      }
      return u;
    });
    onUpdateUsers(updatedUsers);
    showNotice(`Numărul ${phone} a fost deblocat din Lista Neagră.`);
  };

  // First time setup prompt (skip if authenticated with password)
  if (!isPasswordAuthenticated && !adminConfig.isConfigured) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
        <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden border-2 border-red-500 my-auto">
          <div className="bg-red-700 text-white p-6">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-yellow-300" />
              <div>
                <h2 className="text-xl font-black">Configurare Administrator Suprem</h2>
                <p className="text-xs text-red-100">Protejează Pitești Bazar de hoți și anunțuri false.</p>
              </div>
            </div>
          </div>

          <form onSubmit={handleCompleteSetup} className="p-6 space-y-4">
            {setupError && (
              <div className="p-3 bg-rose-50 text-rose-800 text-xs font-semibold rounded-lg border border-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{setupError}</span>
              </div>
            )}
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Email Administrator
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Telefon Administrator
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="tel"
                  required
                  value={setupPhone}
                  onChange={(e) => setSetupPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Alege Parola Secretă de Administrator (minim 8 caractere)
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  placeholder="minim 8 caractere (litere și cifre)"
                  className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-slate-300 font-semibold text-sm outline-none focus:border-red-600"
                />
              </div>
              {setupPassword && (
                <div className="mt-1 flex items-center justify-between text-[11px]">
                  <span>Complexitate: <strong className={getPasswordStrength(setupPassword).color}>{getPasswordStrength(setupPassword).text}</strong></span>
                  <span className="text-slate-400">{setupPassword.length} caractere</span>
                </div>
              )}
            </div>

            <div className="pt-3">
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-red-700 hover:bg-red-800 text-white font-black text-base shadow-lg transition active:scale-98 cursor-pointer"
              >
                Salvează și intră în Panoul de Control
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isOwner = Boolean(
    isPasswordAuthenticated ||
    isAdminLoggedIn ||
    (currentUser &&
     (currentUser.name?.trim().toLowerCase() === 'marian' ||
      currentUser.email?.trim().toLowerCase() === 'marianniculescu59@gmail.com' ||
      currentUser.isAdmin === true))
  );

  // Requirement 5: If someone tries to guess the /admin link without being owner, bounce to main page
  useEffect(() => {
    if (!isOwner) {
      if (window.location.hash) window.location.hash = '';
      if (window.location.pathname.endsWith('/admin')) {
        window.history.replaceState(null, '', '/');
      }
      onClose();
    }
  }, [isOwner, onClose]);

  if (!isOwner) {
    return null;
  }

  // --- FULL SUPREME ADMIN DASHBOARD ---
  const pendingAds = ads.filter((a) => a.status === 'pending');
  const unresolvedReports = reports.filter((r) => !r.isResolved);
  const promotedCount = ads.filter((a) => a.isPromoted).length;

  return (
    <div className="fixed inset-0 z-50 bg-[#001417] text-slate-100 flex flex-col overflow-hidden">
      
      {/* Top Admin Navbar with prominent text: "Ești logat ca PROPRIETAR - Marian Niculescu - Control total" */}
      <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 shadow-xl border-b-2 border-red-400 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-black/25 flex items-center justify-center text-2xl shadow-inner border border-white/20">
            👑
          </div>
          <div>
            <h2 className="text-base sm:text-xl font-black tracking-tight text-white drop-shadow">
              Ești logat ca PROPRIETAR - Marian Niculescu - Control total
            </h2>
            <p className="text-xs text-red-100 font-medium flex items-center gap-1.5 flex-wrap">
              <span>Panou unic de administrare • Pitești, Bascov și tot județul Argeș</span>
              <span className="bg-black/30 px-2 py-0.5 rounded text-[10px] font-black text-emerald-200 border border-emerald-400/40">
                ⚡ Firebase Firestore Live (Colecția „anunturi”)
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Button 'Deblochează admin' */}
          <button
            onClick={handleUnlockAdmin}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-black text-xs sm:text-sm transition cursor-pointer shadow-md border border-emerald-400"
            title="Deblochează orice restricție pentru contul de administrator"
          >
            <span>🔓</span>
            <span>Deblochează admin</span>
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/30 hover:bg-black/50 active:scale-95 text-white font-bold text-xs sm:text-sm transition cursor-pointer border border-white/20"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Mergi pe site</span>
          </button>
        </div>
      </div>

      {/* Action Notification Toast */}
      {actionSuccessNotice && (
        <div className="bg-emerald-600 text-white py-2 px-4 text-center text-xs font-black shadow-md flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>{actionSuccessNotice}</span>
        </div>
      )}

      {/* Scrollable Main Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 max-w-7xl mx-auto w-full">
        
        {/* Urgent Action Banner if there are pending reports or unapproved ads */}
        {(unresolvedReports.length > 0 || pendingAds.length > 0) && (
          <div className="bg-gradient-to-r from-emerald-950/90 via-amber-950/90 to-rose-950/90 border-2 border-emerald-500/80 rounded-2xl p-4.5 flex flex-wrap items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <AlertOctagon className="w-7 h-7 text-emerald-400 shrink-0 animate-pulse" />
              <div>
                <h4 className="font-black text-white text-sm sm:text-base">
                  Acțiuni necesare în Panoul de Control:
                </h4>
                <p className="text-xs text-slate-300">
                  {unresolvedReports.length > 0 && `• ${unresolvedReports.length} sesizări de țeapă `}
                  {pendingAds.length > 0 && `• ${pendingAds.length} anunțuri noi în așteptare`}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {unresolvedReports.length > 0 && (
                <button
                  onClick={() => setActiveTab('reports')}
                  className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-lg transition cursor-pointer"
                >
                  Vezi Raportările ({unresolvedReports.length})
                </button>
              )}
              {pendingAds.length > 0 && (
                <button
                  onClick={() => setActiveTab('pending')}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-black rounded-lg transition cursor-pointer"
                >
                  Aprobă Anunțurile ({pendingAds.length})
                </button>
              )}
            </div>
          </div>
        )}

        {/* Dashboard: total anunțuri, anunțuri în așteptare, utilizatori, raportări */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* 1. Total Anunțuri */}
          <div 
            onClick={() => setActiveTab('ads')}
            className="bg-[#00252a] hover:bg-[#002d33] p-4 rounded-2xl border border-[#004149] flex items-center justify-between cursor-pointer transition"
          >
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Total Anunțuri
              </span>
              <span className="text-2xl sm:text-3xl font-black text-[#23e5db] mt-1 block">
                {ads.length}
              </span>
              <span className="text-[11px] text-slate-400">
                Toate anunțurile pe site
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-[#23e5db] flex items-center justify-center">
              <Package className="w-6 h-6" />
            </div>
          </div>

          {/* 2. Anunțuri în Așteptare */}
          <div 
            onClick={() => setActiveTab('pending')}
            className="bg-[#00252a] hover:bg-[#002d33] p-4 rounded-2xl border border-[#004149] flex items-center justify-between cursor-pointer transition"
          >
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Anunțuri în Așteptare
              </span>
              <span className="text-2xl sm:text-3xl font-black text-amber-400 mt-1 block">
                {pendingAds.length}
              </span>
              <span className="text-[11px] text-amber-300">
                Necesită verificare manuală
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock className="w-6 h-6" />
            </div>
          </div>

          {/* 3. Utilizatori */}
          <div 
            onClick={() => setActiveTab('users')}
            className="bg-[#00252a] hover:bg-[#002d33] p-4 rounded-2xl border border-[#004149] flex items-center justify-between cursor-pointer transition"
          >
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Utilizatori
              </span>
              <span className="text-2xl sm:text-3xl font-black text-white mt-1 block">
                {users.length}
              </span>
              <span className="text-[11px] text-slate-400">
                Conturi înregistrate
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
          </div>

          {/* 4. Raportări Țepe */}
          <div 
            onClick={() => setActiveTab('reports')}
            className="bg-[#00252a] hover:bg-[#002d33] p-4 rounded-2xl border border-[#004149] flex items-center justify-between cursor-pointer transition"
          >
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Raportări Țepe
              </span>
              <span className="text-2xl sm:text-3xl font-black text-rose-400 mt-1 block">
                {reports.length}
              </span>
              <span className="text-[11px] text-rose-300">
                {unresolvedReports.length} nerezolvate
              </span>
            </div>
            <div className="w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>
          </div>
        </div>

        {/* Sub-row: Lista Neagră */}
        <div className="grid grid-cols-1 gap-3 sm:gap-4">
          <div 
            onClick={() => setActiveTab('blacklist')}
            className="bg-[#00252a] hover:bg-[#002d33] p-3.5 rounded-2xl border border-red-500/40 flex items-center justify-between cursor-pointer transition"
          >
            <div>
              <span className="text-xs font-bold text-red-400 uppercase tracking-wider block">
                🚫 Hoți pe Lista Neagră
              </span>
              <span className="text-xl font-black text-white mt-0.5 block">
                {blacklistedPhones.length} numere blocate definitiv
              </span>
            </div>
            <button className="px-3 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold">
              Vezi Lista Neagră
            </button>
          </div>
        </div>

        {/* Navigation Tabs - Exactly ordered as requested */}
        <div className="flex border-b border-[#003d42] gap-2 overflow-x-auto scrollbar-none pb-1">
          {/* 1. Anunțuri în așteptare */}
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'pending'
                ? 'border-amber-400 text-amber-300 bg-amber-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Clock className="w-4 h-4 text-amber-400" />
            <span>Anunțuri în așteptare ({pendingAds.length})</span>
            {pendingAds.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black">
                {pendingAds.length}
              </span>
            )}
          </button>

          {/* 2. Toți utilizatorii */}
          <button
            onClick={() => setActiveTab('users')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'users'
                ? 'border-blue-400 text-blue-300 bg-blue-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Users className="w-4 h-4 text-blue-400" />
            <span>Toți utilizatorii ({users.length})</span>
          </button>

          {/* 3. Raportări țepe */}
          <button
            onClick={() => setActiveTab('reports')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'reports'
                ? 'border-rose-500 text-rose-400 bg-rose-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-rose-500" />
            <span>Raportări țepe ({reports.length})</span>
            {unresolvedReports.length > 0 && (
              <span className="ml-1 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-black">
                {unresolvedReports.length}
              </span>
            )}
          </button>

          {/* 5. Toate Anunțurile */}
          <button
            onClick={() => setActiveTab('ads')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'ads'
                ? 'border-[#23e5db] text-[#23e5db] bg-teal-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Package className="w-4 h-4" />
            <span>Toate Anunțurile ({ads.length})</span>
          </button>

          {/* 6. Lista Neagră */}
          <button
            onClick={() => setActiveTab('blacklist')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'blacklist'
                ? 'border-red-500 text-red-400 bg-red-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Ban className="w-4 h-4 text-red-400" />
            <span>Lista Neagră ({blacklistedPhones.length})</span>
          </button>

          {/* 7. Setări */}
          <button
            onClick={() => setActiveTab('settings')}
            className={`py-3 px-4 font-bold text-xs sm:text-sm border-b-2 transition cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'settings'
                ? 'border-[#23e5db] text-[#23e5db] bg-teal-500/10 rounded-t-lg'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Setări</span>
          </button>
        </div>

        {/* TAB 1: REPORTS (RAPORTARI TEPE) */}
        {activeTab === 'reports' && (
          <div className="space-y-4">
            <div className="bg-[#00252a] p-4 rounded-xl border border-[#004149] flex items-center justify-between">
              <div>
                <h3 className="font-black text-white text-base">
                  Sesizări de la vizitatori despre anunțuri false sau tentative de țeapă
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Verifică sesizările și folosește butoanele roșii pentru a bloca definitiv numerele suspecte.
                </p>
              </div>
            </div>

            {reports.length > 0 ? (
              <div className="space-y-3">
                {reports.map((rep) => {
                  const reportedAd = ads.find((a) => a.id === rep.adId);
                  const isBlocked = blacklistedPhones.some((b) => cleanPhone(b.phone) === cleanPhone(rep.sellerPhone));

                  return (
                    <div
                      key={rep.id}
                      className={`p-4 rounded-2xl border-2 transition ${
                        rep.isResolved
                          ? 'bg-[#001d21] border-slate-700 opacity-70'
                          : 'bg-[#00282e] border-rose-500/80 shadow-lg'
                      }`}
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-black uppercase flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-yellow-300" />
                              Motiv: {rep.reason}
                            </span>
                            <span className="text-xs text-slate-400">
                              {formatTimeAgo(rep.createdAt)}
                            </span>
                            {isBlocked && (
                              <span className="px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-700 text-[10px] font-black uppercase">
                                Număr deja blocat
                              </span>
                            )}
                          </div>

                          <h4 className="font-bold text-white text-base">
                            Anunț: {rep.adTitle}
                          </h4>

                          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                            <span>Vânzător suspect: <strong className="text-white">{rep.sellerName}</strong></span>
                            <span>•</span>
                            <span>Telefon: <strong className="font-mono text-[#23e5db]">{rep.sellerPhone}</strong></span>
                            {rep.reporterPhone && (
                              <>
                                <span>•</span>
                                <span>Raportat de tel: <span className="font-mono text-slate-400">{rep.reporterPhone}</span></span>
                              </>
                            )}
                          </div>

                          {rep.details && (
                            <div className="p-2.5 bg-black/40 rounded-xl border border-white/10 text-xs text-slate-200 italic mt-2">
                              „{rep.details}”
                            </div>
                          )}
                        </div>

                        {/* Direct Anti-Scam Admin Actions */}
                        <div className="flex flex-wrap lg:flex-col items-end gap-2 shrink-0">
                          {/* 1. Avertizează */}
                          <button
                            onClick={() => handleWarnUser(rep.id, rep.sellerPhone)}
                            className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-slate-950 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                            title="Trimite avertisment oficial de conduită"
                          >
                            <span>⚠️</span>
                            <span>Avertizează</span>
                          </button>

                          {/* 2. Blochează 7 zile */}
                          <button
                            onClick={() => handleBlock7Days(rep.sellerPhone, rep.sellerName, rep.id)}
                            className="px-3 py-1.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                            title="Suspendă contul pentru 7 zile"
                          >
                            <span>⏳</span>
                            <span>Blochează 7 zile</span>
                          </button>

                          {/* 3. Blochează permanent */}
                          <button
                            onClick={() => handleBlockDefinitively(rep.sellerPhone, rep.sellerName, rep.id)}
                            className="px-3.5 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black rounded-xl shadow transition cursor-pointer flex items-center gap-1.5"
                            title="Trece numărul pe Lista Neagră definitiv"
                          >
                            <Ban className="w-4 h-4" />
                            <span>Blochează permanent</span>
                          </button>

                          {/* Delete all ads of scammer */}
                          <button
                            onClick={() => handleDeleteAllAdsOfUser(rep.sellerPhone)}
                            className="px-3 py-1.5 bg-rose-950 hover:bg-rose-900 border border-rose-600 text-rose-200 text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Șterge toate anunțurile</span>
                          </button>

                          {/* Resolve / False alarm */}
                          {!rep.isResolved && (
                            <button
                              onClick={() => handleResolveReport(rep.id)}
                              className="px-3 py-1 bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-semibold rounded-lg transition cursor-pointer"
                            >
                              Marchează ca rezolvat
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 bg-[#00252a] rounded-2xl border border-[#004149]">
                <ShieldCheck className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="font-bold text-white text-base">Nicio sesizare activă</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Comunitatea Pitești Bazar este curată și sigură.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PENDING ADS (APROBARE ANUNTURI NOI) */}
        {activeTab === 'pending' && (
          <div className="space-y-4">
            <div className="bg-[#00252a] p-4 rounded-xl border border-[#004149] flex items-center justify-between">
              <div>
                <h3 className="font-black text-white text-base">
                  Anunțuri în așteptare de aprobare ({pendingAds.length})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Toate anunțurile noi stau în așteptare până le verifici tu. Doar cele aprobate apar vizitatorilor.
                </p>
              </div>
            </div>

            {pendingAds.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {pendingAds.map((ad) => (
                  <div
                    key={ad.id}
                    className="bg-[#00252a] rounded-2xl border-2 border-amber-500/50 p-4 flex flex-col justify-between space-y-4"
                  >
                    <div className="flex gap-3">
                      <img
                        src={ad.images[0] || FALLBACK_IMAGE_DATA_URI}
                        alt={`${ad.title} - Pitești`}
                        className="w-24 h-20 rounded-xl object-cover bg-slate-900 shrink-0"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = FALLBACK_IMAGE_DATA_URI;
                        }}
                      />
                      <div className="flex-1">
                        <span className="text-[11px] font-bold text-amber-400 uppercase block">
                          {ad.category} • {ad.city}
                        </span>
                        <h4 className="font-bold text-white text-base line-clamp-1">
                          {ad.title}
                        </h4>
                        <span className="font-black text-lg text-[#23e5db] block mt-0.5">
                          {formatPrice(ad.price, ad.currency, ad.isFree)}
                        </span>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {ad.description}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-[#003d42] flex items-center justify-between gap-2 flex-wrap">
                      <div className="text-xs text-slate-300">
                        <span>Vânzător: <strong className="text-white">{ad.sellerName}</strong></span>
                        <div className="font-mono text-[#23e5db]">{ad.phone}</div>
                      </div>

                      {/* Anunțuri în așteptare: 2 butoane - Aprobă și Respinge / Șterge */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleApproveAd(ad.id)}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white rounded-xl text-xs font-black shadow-md transition cursor-pointer flex items-center gap-1.5"
                          title="Aprobă - schimbă status în approved și anunțul apare pe site"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Aprobă</span>
                        </button>

                        <button
                          onClick={() => handleRejectAd(ad.id)}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-500 active:scale-95 text-white rounded-xl text-xs font-black shadow-md transition cursor-pointer flex items-center gap-1.5"
                          title="Respinge / Șterge - șterge anunțul din sistem"
                        >
                          <Trash2 className="w-4 h-4" />
                          <span>Respinge / Șterge</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-[#00252a] rounded-2xl border border-[#004149]">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="font-bold text-white text-base">Toate anunțurile au fost verificate!</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Nu există anunțuri în așteptare de aprobare în acest moment.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: BLACKLIST (LISTA NEAGRA HOȚI) */}
        {activeTab === 'blacklist' && (
          <div className="space-y-4">
            <div className="bg-[#00252a] p-4 rounded-xl border border-[#004149]">
              <h3 className="font-black text-white text-base">
                Lista Neagră – Numere de telefon blocate definitiv ({blacklistedPhones.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Utilizatorii de pe această listă nu se mai pot autentifica și nu pot crea conturi noi cu aceste numere.
              </p>
            </div>

            {blacklistedPhones.length > 0 ? (
              <div className="bg-[#002024] rounded-2xl border border-[#00383e] overflow-hidden">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-[#00171a] text-slate-400 uppercase text-[11px] font-bold border-b border-[#00383e]">
                    <tr>
                      <th className="p-3.5">Număr Telefon Blocat</th>
                      <th className="p-3.5">Nume / Identificare</th>
                      <th className="p-3.5">Motiv Blocare</th>
                      <th className="p-3.5">Data Blocării</th>
                      <th className="p-3.5 text-right">Acțiune</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#00383e]">
                    {blacklistedPhones.map((b) => (
                      <tr key={b.phone} className="hover:bg-white/5">
                        <td className="p-3.5 font-mono font-black text-red-400">
                          {b.phone}
                        </td>
                        <td className="p-3.5 font-semibold text-white">
                          {b.name || 'Utilizator raportat'}
                        </td>
                        <td className="p-3.5 text-xs text-slate-300">
                          {b.reason}
                        </td>
                        <td className="p-3.5 text-xs text-slate-400">
                          {formatTimeAgo(b.blockedAt)}
                        </td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => handleUnblacklist(b.phone)}
                            className="px-2.5 py-1 bg-white/10 hover:bg-emerald-600 hover:text-white text-slate-300 text-xs font-bold rounded-lg transition cursor-pointer"
                          >
                            Deblochează
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-12 bg-[#00252a] rounded-2xl border border-[#004149]">
                <Ban className="w-12 h-12 text-slate-500 mx-auto mb-2" />
                <h4 className="font-bold text-white text-base">Lista neagră este goală</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Când identifici un hoț sau anunț fals, folosește butonul „BLOCHEAZĂ DEFINITIV”.
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: ALL ADS */}
        {activeTab === 'ads' && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 bg-[#002024] p-3 rounded-xl border border-[#00383e]">
              <Search className="w-5 h-5 text-slate-400 shrink-0 ml-1" />
              <input
                type="text"
                value={adsSearchQuery}
                onChange={(e) => setAdsSearchQuery(e.target.value)}
                placeholder="Caută în anunțuri după titlu, oraș, vânzător sau telefon..."
                className="w-full bg-transparent text-sm text-white placeholder-slate-400 outline-none"
              />
            </div>

            <div className="bg-[#002024] rounded-2xl border border-[#00383e] overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#00171a] text-slate-400 uppercase text-[11px] font-bold border-b border-[#00383e]">
                  <tr>
                    <th className="p-3.5">Anunț</th>
                    <th className="p-3.5">Preț</th>
                    <th className="p-3.5">Oraș</th>
                    <th className="p-3.5">Vânzător</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Acțiuni Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#00383e]">
                  {ads
                    .filter((a) => !adsSearchQuery || a.title.toLowerCase().includes(adsSearchQuery.toLowerCase()) || a.phone.includes(adsSearchQuery))
                    .map((ad) => (
                      <tr key={ad.id} className="hover:bg-white/5">
                        <td className="p-3.5">
                          <div className="flex items-center gap-3">
                            <img
                              src={ad.images[0] || FALLBACK_IMAGE_DATA_URI}
                              alt={`${ad.title} - Pitești`}
                              className="w-12 h-10 rounded-lg object-cover bg-slate-900 shrink-0"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = FALLBACK_IMAGE_DATA_URI;
                              }}
                            />
                            <div>
                              <span className="font-bold text-white block line-clamp-1">{ad.title}</span>
                              <span className="text-[11px] text-slate-400">{ad.category}</span>
                            </div>
                          </div>
                        </td>
                        <td className="p-3.5 font-bold text-[#23e5db] whitespace-nowrap">
                          {formatPrice(ad.price, ad.currency, ad.isFree)}
                        </td>
                        <td className="p-3.5 text-slate-300 whitespace-nowrap">
                          {ad.city}
                        </td>
                        <td className="p-3.5 text-slate-300">
                          <div className="font-semibold text-white">{ad.sellerName}</div>
                          <div className="text-[11px] text-slate-400 font-mono">{ad.phone}</div>
                        </td>
                        <td className="p-3.5 whitespace-nowrap">
                          {ad.status === 'pending' ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[11px] border border-amber-500/40">
                              În așteptare
                            </span>
                          ) : ad.isPromoted ? (
                            <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-bold text-[11px] border border-amber-500/40">
                              ★ Promovat
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 text-[11px]">
                              Aprobat
                            </span>
                          )}
                        </td>
                        <td className="p-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            {ad.status === 'pending' && (
                              <button
                                onClick={() => handleApproveAd(ad.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold"
                              >
                                Aprobă
                              </button>
                            )}

                            {/* 1. Editează */}
                            <button
                              onClick={() => onEditAd && onEditAd(ad)}
                              className="px-2.5 py-1 bg-teal-500/20 hover:bg-teal-500 text-[#23e5db] hover:text-[#002f34] rounded text-xs font-bold transition cursor-pointer flex items-center gap-1"
                              title="Editează conținutul anunțului"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Editează</span>
                            </button>

                            {/* 2. Promovează */}
                            <button
                              onClick={() => handleTogglePromote(ad.id)}
                              className={`px-2.5 py-1 rounded text-xs font-bold transition cursor-pointer ${
                                ad.isPromoted
                                  ? 'bg-amber-600 text-white'
                                  : 'bg-white/10 hover:bg-white/20 text-yellow-300'
                              }`}
                            >
                              {ad.isPromoted ? 'Scoate Promovare' : 'Promovează'}
                            </button>

                            {/* 3. Șterge */}
                            <button
                              onClick={() => handleDeleteAd(ad.id)}
                              className="px-2.5 py-1 rounded bg-rose-600/30 hover:bg-rose-600 text-rose-300 hover:text-white transition cursor-pointer text-xs font-bold flex items-center gap-1"
                              title="Șterge anunțul"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Șterge</span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 5: USERS */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="bg-[#002024] rounded-2xl border border-[#00383e] overflow-hidden">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-[#00171a] text-slate-400 uppercase text-[11px] font-bold border-b border-[#00383e]">
                  <tr>
                    <th className="p-3.5">Utilizator</th>
                    <th className="p-3.5">Telefon</th>
                    <th className="p-3.5">Parolă</th>
                    <th className="p-3.5">Oraș</th>
                    <th className="p-3.5">Status</th>
                    <th className="p-3.5 text-right">Acțiuni Utilizator</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#00383e]">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/5">
                      <td className="p-3.5 font-bold text-white">
                        {u.name}
                      </td>
                      <td className="p-3.5 font-mono text-[#23e5db] font-bold">
                        {u.phone}
                      </td>
                      <td className="p-3.5 font-mono text-amber-300 bg-amber-500/10 px-2 py-1 rounded inline-block my-2">
                        {u.password}
                      </td>
                      <td className="p-3.5 text-slate-300">
                        {u.city}
                      </td>
                      <td className="p-3.5">
                        {u.isBlocked ? (
                          <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-400 font-bold text-[11px] border border-rose-500/40">
                            Blocat
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold text-[11px]">
                            Activ
                          </span>
                        )}
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5 flex-wrap">
                          {/* 1. Blochează / Deblochează */}
                          {u.isBlocked ? (
                            <button
                              onClick={() => handleUnblockUser(u.phone)}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-xs font-bold transition cursor-pointer"
                              title="Deblochează accesul utilizatorului"
                            >
                              Deblochează
                            </button>
                          ) : (
                            <button
                              onClick={() => handleBlockUser(u.phone, u.name)}
                              className="px-2.5 py-1 bg-amber-600/30 hover:bg-amber-600 text-amber-300 hover:text-white rounded text-xs font-bold transition cursor-pointer"
                              title="Blochează accesul utilizatorului"
                            >
                              Blochează
                            </button>
                          )}

                          {/* 2. Șterge cont */}
                          <button
                            onClick={() => handleDeleteUser(u.id, u.phone)}
                            className="px-2.5 py-1 bg-rose-700 hover:bg-rose-800 text-white rounded text-xs font-bold transition cursor-pointer"
                            title="Șterge contul complet"
                          >
                            Șterge cont
                          </button>

                          {/* 3. Șterge toate anunțurile lui */}
                          <button
                            onClick={() => handleDeleteAllAdsOfUser(u.phone)}
                            className="px-2.5 py-1 bg-rose-950 text-rose-300 hover:bg-rose-900 border border-rose-700 rounded text-xs font-bold transition cursor-pointer"
                            title="Șterge toate anunțurile publicate de acest utilizator"
                          >
                            Șterge toate anunțurile lui
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 6: SETTINGS */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Google Analytics 4 Setup Card */}
            <div className="bg-[#00252a] rounded-2xl p-5 border border-blue-500/40 space-y-4 md:col-span-2 shadow-lg">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2 text-white font-bold text-base">
                  <span className="text-xl">📊</span>
                  <span>Google Analytics 4 (GA4) - Măsurare Vizitatori</span>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-400/30">
                  Integrat în &lt;head&gt; (invizibil pe site)
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Măsoară automat vizitatorii din <strong>Pitești, Mioveni, Curtea de Argeș</strong> sau alte localități, dispozitivul folosit (<strong>telefon sau calculator</strong>) și anunțurile deschise. Lipește mai jos ID-ul tău de măsurare GA4 (începe cu <code>G-</code>).
              </p>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <input
                  type="text"
                  id="gaMeasurementIdInput"
                  defaultValue={typeof window !== 'undefined' ? (localStorage.getItem('pitesti_bazar_ga_id') || 'G-3N79N33JPE') : 'G-3N79N33JPE'}
                  placeholder="G-..."
                  className="flex-1 px-4 py-3 rounded-xl bg-[#00171a] border border-[#00383e] text-sm font-semibold text-white outline-none focus:border-blue-400 font-mono"
                />
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('gaMeasurementIdInput') as HTMLInputElement;
                    if (el && el.value.trim()) {
                      const id = el.value.trim();
                      setGAMeasurementId(id);
                      showNotice(`ID-ul Google Analytics (${id}) a fost salvat și activat cu succes!`);
                    }
                  }}
                  className="px-5 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 text-white font-black rounded-xl text-sm transition cursor-pointer shrink-0 shadow-md"
                >
                  Salvează ID GA4
                </button>
              </div>
            </div>

            <div className="bg-[#00252a] rounded-2xl p-5 border border-[#004149] space-y-4">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <RefreshCw className="w-5 h-5 text-amber-400" />
                <span>Resetare Sistem de Test</span>
              </div>
              <button
                type="button"
                onClick={onResetAllData}
                className="w-full py-3 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition cursor-pointer"
              >
                Resetează datele la setările inițiale (0 anunțuri)
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
