import { ChangeEvent, useRef } from 'react';
import { Bell, Camera, ChevronDown, Mic, Search, Sparkles, X } from 'lucide-react';
import { Currency, Language } from '../types';
import { KASPI_LANGUAGE_LABELS, KASPI_TEXT, tr } from '../data/kaspiData';

interface KaspiTopBarProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  currency: Currency;
  onCurrencyChange: (curr: Currency) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  ordersCount: number;
  onBrandClick: () => void;
  onNotificationsClick: () => void;
  onOpenVoiceSearch: () => void;
  onOpenVisualSearch: (photoData?: { previewUrl: string; fileName: string }) => void;
  onOpenAiChat: () => void;
}

const LANGUAGES: Language[] = ['kk', 'ru', 'en'];
const CURRENCIES: Currency[] = ['KZT', 'USD', 'EUR'];

export function KaspiTopBar({
  language,
  onLanguageChange,
  currency,
  onCurrencyChange,
  searchQuery,
  onSearchChange,
  ordersCount,
  onBrandClick,
  onNotificationsClick,
  onOpenVoiceSearch,
  onOpenVisualSearch,
  onOpenAiChat,
}: KaspiTopBarProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const handlePhotoSelected = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onOpenVisualSearch({ previewUrl: reader.result, fileName: file.name });
      }
    };
    reader.onerror = () => {
      const objectUrl = URL.createObjectURL(file);
      onOpenVisualSearch({ previewUrl: objectUrl, fileName: file.name });
    };
    reader.readAsDataURL(file);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-[#E5E7EB] dark:border-slate-800">
      <div className="max-w-5xl mx-auto px-3 sm:px-5 py-2 sm:py-0 sm:h-14 flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-2.5">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={onBrandClick}
          className="flex items-center gap-2 shrink-0 min-h-[40px] order-1"
          aria-label="PAYGO.WORLD"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white font-extrabold text-sm flex items-center justify-center shadow-sm">
            P
          </span>
          <span className="font-extrabold text-base tracking-tight text-[#1A1A1A] dark:text-slate-100 whitespace-nowrap">
            PAYGO<span className="text-[#2563EB]">.WORLD</span>
          </span>
        </button>

        {/* Zone 2: Wide Centered Search Bar */}
        <div className="relative w-full sm:w-auto sm:flex-1 min-w-0 order-3 sm:order-2">
          <Search
            className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={tr(KASPI_TEXT.searchPlaceholder, language)}
            aria-label={tr(KASPI_TEXT.searchPlaceholder, language)}
            className={`w-full h-10 pl-10 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 placeholder-[#6B7280] dark:placeholder-slate-400 text-sm font-medium border border-[#E5E7EB]/70 dark:border-slate-700/70 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 focus:outline-none transition-colors ${
              searchQuery ? 'pr-28' : 'pr-20'
            }`}
          />

          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelected}
            className="sr-only"
            aria-label={
              language === 'kk'
                ? 'Фото бойынша іздеу үшін сурет таңдау'
                : language === 'ru'
                  ? 'Выбрать фото для поиска товара'
                  : 'Choose photo to search products'
            }
          />

          <div className="absolute right-1 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-slate-100"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              aria-label={language === 'kk' ? 'Фото бойынша іздеу' : language === 'ru' ? 'Поиск по фото' : 'Search by photo'}
              title={language === 'kk' ? 'Фото бойынша іздеу' : language === 'ru' ? 'Поиск по фото' : 'Search by photo'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#2563EB] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenVoiceSearch}
              aria-label={language === 'kk' ? 'Дауыспен іздеу' : language === 'ru' ? 'Голосовой поиск' : 'Voice search'}
              title={language === 'kk' ? 'Дауыспен іздеу' : language === 'ru' ? 'Голосовой поиск' : 'Voice search'}
              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#6B7280] hover:text-[#2563EB] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
            >
              <Mic className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Zone 3: PAYGO AI + Language + Currency + Notifications */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 order-2 sm:order-3">
          <button
            type="button"
            onClick={onOpenAiChat}
            aria-label="PAYGO AI"
            className="h-9 px-2.5 sm:px-3 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-xs whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>PAYGO AI</span>
          </button>

          <div className="relative shrink-0">
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="appearance-none h-9 pl-2 pr-5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 text-xs font-bold border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] cursor-pointer whitespace-nowrap focus:outline-none focus:border-[#2563EB]"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {KASPI_LANGUAGE_LABELS[lang]}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
          </div>

          <div className="relative shrink-0 hidden xs:block sm:block">
            <select
              aria-label="Currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value as Currency)}
              className="appearance-none h-9 pl-2 pr-5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 text-xs font-mono font-bold border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] cursor-pointer whitespace-nowrap focus:outline-none focus:border-[#2563EB]"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3 h-3 text-[#6B7280] pointer-events-none absolute right-1 top-1/2 -translate-y-1/2" />
          </div>

          <button
            type="button"
            onClick={onNotificationsClick}
            aria-label={tr(KASPI_TEXT.nav.messages, language)}
            className="relative h-9 w-9 sm:min-h-[40px] sm:min-w-[40px] rounded-xl flex items-center justify-center text-[#1A1A1A] dark:text-slate-100 hover:bg-[#F5F5F7] dark:hover:bg-slate-800 shrink-0"
          >
            <Bell className="w-5 h-5" strokeWidth={2} />
            {ordersCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#2563EB] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                {ordersCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
