import { ActiveModule, MobileOperatorId } from '../types';

export function KaspiTileIcon({ module }: { module: ActiveModule }) {
  const base =
    'w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-white flex items-center justify-center shadow-sm ring-1 ring-inset ring-white/20 transition-shadow group-hover:shadow-md';

  switch (module) {
    case 'qr':
      return (
        <div className={`${base} bg-gradient-to-br from-[#3B82F6] via-[#2563EB] to-[#1D4ED8]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            <rect x="7.5" y="7.5" width="3.5" height="3.5" rx="0.6" fill="currentColor" />
            <rect x="13" y="7.5" width="3.5" height="3.5" rx="0.6" fill="currentColor" />
            <rect x="7.5" y="13" width="3.5" height="3.5" rx="0.6" fill="currentColor" />
            <path d="M13 13h2v2h-2v-2Zm2 2h2v2h-2v-2Zm-2 2h2v2h-2v-2Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'bank':
      return (
        <div className={`${base} bg-gradient-to-br from-[#1E3A8A] via-[#1E293B] to-[#0F172A]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5.5" width="18" height="13" rx="2.5" stroke="#60A5FA" strokeWidth="2" />
            <path d="M3 10h18" stroke="#60A5FA" strokeWidth="2" />
            <rect x="6" y="13.5" width="5" height="2" rx="1" fill="#F5B731" />
          </svg>
        </div>
      );
    case 'payments':
      return (
        <div className={`${base} bg-gradient-to-br from-[#38BDF8] via-[#0284C7] to-[#0369A1]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 3h12a1 1 0 0 1 1 1v17l-2.5-1.6L14 21l-2-1.6L10 21l-2.5-1.6L5 21V4a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M9 9h6M9 13h4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'transfers':
      return (
        <div className={`${base} bg-gradient-to-br from-[#60A5FA] via-[#2563EB] to-[#1E40AF]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );
    case 'shop':
      return (
        <div className={`${base} bg-gradient-to-br from-[#3B82F6] via-[#1D4ED8] to-[#1E3A8A]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M6 8h12l1 12H5L6 8Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M9 8V6a3 3 0 0 1 6 0v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'pharmacy':
      return (
        <div className={`${base} bg-gradient-to-br from-[#2DD4BF] via-[#0D9488] to-[#0F766E]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'food':
      return (
        <div className={`${base} bg-gradient-to-br from-[#60A5FA] via-[#3B82F6] to-[#2563EB]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 13h16a8 8 0 0 1-16 0Z" fill="currentColor" />
            <path d="M8 9c0-1.5 1-2 1-3.5M12 9c0-1.5 1-2 1-3.5M16 9c0-1.5 1-2 1-3.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <path d="M6 19h12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'travel':
      return (
        <div className={`${base} bg-gradient-to-br from-[#38BDF8] via-[#0EA5E9] to-[#2563EB]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5l8 2.5Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'classifieds':
      return (
        <div className={`${base} bg-gradient-to-br from-[#818CF8] via-[#4F46E5] to-[#3730A3]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="4" width="7" height="7" rx="1.8" fill="currentColor" />
            <rect x="13" y="4" width="7" height="7" rx="1.8" fill="currentColor" opacity="0.7" />
            <rect x="4" y="13" width="7" height="7" rx="1.8" fill="currentColor" opacity="0.7" />
            <path d="M13 16.5h7M16.5 13v7" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'guide':
      return (
        <div className={`${base} bg-gradient-to-br from-[#38BDF8] via-[#2563EB] to-[#4338CA]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 8.5l-2.2 5.2-5.2 2.2 2.2-5.2 5.2-2.2Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'promo':
      return (
        <div className={`${base} bg-gradient-to-br from-[#60A5FA] via-[#2563EB] to-[#1D4ED8]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M19 5L5 19" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" />
            <circle cx="7.5" cy="7.5" r="2.5" stroke="currentColor" strokeWidth="2" />
            <circle cx="16.5" cy="16.5" r="2.5" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      );
    case 'jobs':
      return (
        <div className={`${base} bg-gradient-to-br from-[#6366F1] via-[#4F46E5] to-[#1E40AF]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3.5" y="7" width="17" height="12.5" rx="2.5" stroke="currentColor" strokeWidth="2" />
            <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" stroke="currentColor" strokeWidth="2" />
            <path d="M3.5 12h17" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        </div>
      );
    case 'maps':
      return (
        <div className={`${base} bg-gradient-to-br from-[#22D3EE] via-[#0284C7] to-[#1D4ED8]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 21s6.5-5.8 6.5-11a6.5 6.5 0 1 0-13 0c0 5.2 6.5 11 6.5 11Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <circle cx="12" cy="10" r="2.5" fill="currentColor" />
          </svg>
        </div>
      );
    case 'business':
      return (
        <div className={`${base} bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 10h16v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z" stroke="currentColor" strokeWidth="2" />
            <path d="M3 10l1.5-5h15L21 10" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M9 15h6" stroke="#60A5FA" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'gov':
    default:
      return (
        <div className={`${base} bg-gradient-to-br from-[#38BDF8] via-[#0EA5E9] to-[#0369A1]`}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M3 10L12 4l9 6H3Z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
            <path d="M6 10v8M10 10v8M14 10v8M18 10v8M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </div>
      );
  }
}

export function OperatorLogo({ id }: { id: MobileOperatorId }) {
  switch (id) {
    case 'altel':
      return (
        <div className="w-11 h-11 rounded-xl bg-[#E6007E] text-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M12 4L5 20h3.2l1.4-3.4h4.8L15.8 20H19L12 4Zm-1.3 10L12 10.2 13.3 14h-2.6Z" fill="currentColor" />
          </svg>
        </div>
      );
    case 'tele2':
      return (
        <div className="w-11 h-11 rounded-xl bg-[#1A1A1A] text-white flex items-center justify-center shrink-0 shadow-sm relative overflow-hidden">
          <span className="font-mono text-[10px] font-extrabold tracking-tighter">TELE2</span>
          <span className="absolute bottom-0 inset-x-0 h-1 bg-[#00B2FF]" />
        </div>
      );
    case 'beeline':
      return (
        <div className="w-11 h-11 rounded-xl bg-[#FFD000] flex items-center justify-center shrink-0 shadow-sm overflow-hidden">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="10" fill="#FFD000" stroke="#1A1A1A" strokeWidth="2" />
            <rect x="4" y="9" width="20" height="3.2" fill="#1A1A1A" />
            <rect x="4" y="15.5" width="20" height="3.2" fill="#1A1A1A" />
          </svg>
        </div>
      );
    case 'activ':
      return (
        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#6D28D9] to-[#DB2777] text-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="11.5" cy="12" r="5.5" stroke="currentColor" strokeWidth="2.8" />
            <path d="M17 7v10" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
          </svg>
        </div>
      );
    case 'kcell':
      return (
        <div className="w-11 h-11 rounded-xl bg-[#5B21B6] text-white flex items-center justify-center shrink-0 shadow-sm">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 5v14M17 5l-7.5 7L17 19" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      );
  }
}
