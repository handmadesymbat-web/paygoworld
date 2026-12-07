import { Briefcase, ChevronRight, Eye, EyeOff, PlusCircle, QrCode, ShieldCheck, ShoppingBag, Sparkles } from 'lucide-react';
import {
  ActiveModule,
  Currency,
  Language,
  MobileOperatorId,
  SuperAppCategory,
  WalletBalances,
} from '../types';
import {
  FOOD_MENU_ITEMS,
  KASPI_TEXT,
  MAIN_GRID_TILES,
  MARKETPLACE_PRODUCTS,
  MOBILE_OPERATORS,
  PROMO_BANNERS,
  tr,
} from '../data/kaspiData';
import { SUPER_APP_CATEGORIES } from '../data/categories';
import { GOV_SERVICES } from '../data/govData';
import { MEDICINE_PRODUCTS, PHARMACY_TEXT } from '../data/pharmacyData';
import { convertCurrency, convertFromKzt, formatMoney } from '../utils/currency';
import { matchesSmartSearch } from '../utils/searchMatch';
import { KaspiTileIcon, OperatorLogo } from './KaspiIcons';

interface KaspiHomeViewProps {
  language: Language;
  currency: Currency;
  balances: WalletBalances;
  showBalance: boolean;
  onToggleShowBalance: () => void;
  onOpenTopUp: () => void;
  searchQuery: string;
  businessMode: boolean;
  todayRevenueKzt: number;
  onToggleBusinessMode: (enabled: boolean) => void;
  onOpenAiChat: () => void;
  onOpenModule: (mod: ActiveModule) => void;
  onSelectOperator: (opId: MobileOperatorId) => void;
  onSelectCategory: (cat: SuperAppCategory) => void;
}

export function KaspiHomeView({
  language,
  currency,
  balances,
  showBalance,
  onToggleShowBalance,
  onOpenTopUp,
  searchQuery,
  businessMode,
  todayRevenueKzt,
  onToggleBusinessMode,
  onOpenAiChat,
  onOpenModule,
  onSelectOperator,
  onSelectCategory,
}: KaspiHomeViewProps) {
  const totalBalance =
    convertCurrency(balances.KZT, 'KZT', currency) +
    convertCurrency(balances.USD, 'USD', currency) +
    convertCurrency(balances.EUR, 'EUR', currency);

  const normalized = searchQuery.trim().toLowerCase();

  const matchingOperators = normalized
    ? MOBILE_OPERATORS.filter((op) =>
        matchesSmartSearch(
          `${op.name} ${op.tagline.kk} ${op.tagline.ru} ${op.tagline.en} мобильная связь ұялы байланыс оплата мобильного mobile top-up`,
          normalized
        )
      )
    : [];

  const matchingCategories = normalized
    ? SUPER_APP_CATEGORIES.filter((cat) =>
        matchesSmartSearch(
          `${cat.title.kk} ${cat.title.ru} ${cat.title.en} ${cat.subtitle.kk} ${cat.subtitle.ru} ${cat.subtitle.en}`,
          normalized
        )
      )
    : [];

  const matchingGovServices = normalized
    ? GOV_SERVICES.filter((srv) =>
        matchesSmartSearch(
          `${srv.title.kk} ${srv.title.ru} ${srv.title.en} ${srv.subtitle.kk} ${srv.subtitle.ru} ${srv.subtitle.en} ${srv.provider} госуслуги мемқызметтер egov`,
          normalized
        )
      )
    : [];

  const matchingProducts = normalized
    ? MARKETPLACE_PRODUCTS.filter((p) =>
        matchesSmartSearch(
          `${p.title.kk} ${p.title.ru} ${p.title.en} ${p.subtitle.kk} ${p.subtitle.ru} ${p.subtitle.en} ${p.brand} ${p.category}`,
          normalized
        )
      )
    : [];

  const matchingMedicines = normalized
    ? MEDICINE_PRODUCTS.filter((m) =>
        matchesSmartSearch(
          `${m.title.kk} ${m.title.ru} ${m.title.en} ${m.formAndPack.kk} ${m.formAndPack.ru} ${m.formAndPack.en} ${m.manufacturer} аптека лекарства`,
          normalized
        )
      )
    : [];

  const matchingFood = normalized
    ? FOOD_MENU_ITEMS.filter((f) =>
        matchesSmartSearch(
          `${f.title.kk} ${f.title.ru} ${f.title.en} ${f.subtitle.kk} ${f.subtitle.ru} ${f.subtitle.en} ${f.restaurant} еда тағам`,
          normalized
        )
      )
    : [];

  const matchingServices = normalized
    ? MAIN_GRID_TILES.filter((t) =>
        matchesSmartSearch(
          `${t.title.kk} ${t.title.ru} ${t.title.en} ${t.subtitle.kk} ${t.subtitle.ru} ${t.subtitle.en}`,
          normalized
        )
      )
    : [];

  if (normalized) {
    const totalCount =
      matchingServices.length +
      matchingOperators.length +
      matchingGovServices.length +
      matchingCategories.length +
      matchingProducts.length +
      matchingMedicines.length +
      matchingFood.length;

    return (
      <div className="space-y-4 pb-24">
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#6B7280] dark:text-slate-400">
            «{searchQuery}» — {totalCount}
          </h2>

          {matchingServices.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#2563EB]">PAYGO.WORLD</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingServices.map((tile) => (
                  <button
                    key={tile.id}
                    type="button"
                    onClick={() => onOpenModule(tile.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <KaspiTileIcon module={tile.id} />
                      <div>
                        <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">{tr(tile.title, language)}</p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(tile.subtitle, language)}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingGovServices.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#2563EB]">
                {language === 'kk' ? 'Мемқызметтер (eGov / ЖСН)' : language === 'ru' ? 'Госуслуги (eGov / ИИН)' : 'Gov Services (eGov / IIN)'}
              </p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingGovServices.slice(0, 6).map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => onOpenModule('gov')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                        <ShieldCheck className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 truncate">{tr(srv.title, language)}</p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">{tr(srv.subtitle, language)}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingOperators.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">{tr(KASPI_TEXT.payments.mobileSection, language)}</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingOperators.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => onSelectOperator(op.id)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <OperatorLogo id={op.id} />
                      <div>
                        <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">{op.name}</p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(op.tagline, language)}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingCategories.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">{tr(KASPI_TEXT.nav.services, language)}</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onSelectCategory(cat)}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">{tr(cat.title, language)}</p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(cat.subtitle, language)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingProducts.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">{tr(KASPI_TEXT.shop.title, language)}</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingProducts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => onOpenModule('shop')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden shrink-0 border border-[#E5E7EB]/60 dark:border-slate-700/60">
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={tr(p.title, language)}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#2563EB]">
                            <ShoppingBag className="w-4 h-4" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 truncate">{tr(p.title, language)}</p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                          {p.brand} · {tr(p.deliveryEta, language)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-xs font-extrabold text-[#2563EB] tabular-nums">
                        {formatMoney(convertFromKzt(p.priceKzt, currency), currency, false)}
                      </span>
                      <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingFood.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#EA580C]">{tr(KASPI_TEXT.food.title, language)}</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingFood.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => onOpenModule('food')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">{tr(f.title, language)}</p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">{f.restaurant} · {formatMoney(f.priceKzt, 'KZT', false)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {matchingMedicines.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-[#16A34A]">{tr(PHARMACY_TEXT.title, language)}</p>
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {matchingMedicines.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onOpenModule('pharmacy')}
                    className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 rounded-xl px-2 cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">{tr(m.title, language)}</p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">{m.manufacturer} · {formatMoney(m.priceKzt, 'KZT', false)}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {totalCount === 0 && (
            <p className="py-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {language === 'kk'
                ? 'Сұрау бойынша ештеңе табылмады.'
                : language === 'ru'
                  ? 'Ничего не найдено.'
                  : 'No results found.'}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* 1. PAYGO Pay (Для бизнеса) Switcher Bar + PAYGO AI Quick Trigger */}
      <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-white/15 text-white flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold truncate">
                {language === 'kk'
                  ? 'PAYGO Pay (Бизнес үшін)'
                  : language === 'ru'
                    ? 'PAYGO Pay (Для бизнеса)'
                    : 'PAYGO Pay (Business Mode)'}
              </h2>
              {businessMode && (
                <span className="text-[11px] font-mono font-bold text-blue-200 tabular-nums">
                  · {formatMoney(todayRevenueKzt, 'KZT', false)}
                </span>
              )}
            </div>
            <p className="text-xs text-blue-100/90 truncate">
              {language === 'kk'
                ? 'QR төлем қабылдау, тауарлар мен түсім есебі'
                : language === 'ru'
                  ? 'Приём оплаты по PAYGO QR, учёт выручки и витрина товаров'
                  : 'Accept QR payments, track daily revenue & store catalog'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenAiChat}
            className="min-h-[40px] px-3 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>PAYGO AI</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!businessMode) onToggleBusinessMode(true);
              onOpenModule('business');
            }}
            className="min-h-[40px] px-3.5 rounded-xl bg-white text-[#1D4ED8] hover:bg-blue-50 text-xs font-extrabold flex items-center gap-1.5 shadow-xs"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>
              {language === 'kk' ? 'Ашу' : language === 'ru' ? 'Кабинет' : 'Open'}
            </span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={businessMode}
            aria-label="PAYGO Pay (Для бизнеса)"
            onClick={() => {
              const next = !businessMode;
              onToggleBusinessMode(next);
            }}
            className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
              businessMode ? 'bg-[#38BDF8]' : 'bg-white/25'
            }`}
          >
            <span
              className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                businessMode ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* 2. Main Kaspi-style Rounded Square Grid (14 balanced tiles: 4 cols mobile, 5 cols sm, 7 cols desktop) */}
      <section
        aria-label="PAYGO.WORLD Main Services"
        className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-3.5 sm:p-5 shadow-sm"
      >
        <div className="grid grid-cols-4 sm:grid-cols-5 lg:grid-cols-7 gap-y-3 gap-x-1.5 sm:gap-x-3">
          {MAIN_GRID_TILES.map((tile) => (
            <button
              key={tile.id}
              type="button"
              onClick={() => onOpenModule(tile.id)}
              className="flex flex-col items-center text-center group rounded-2xl p-2 hover:bg-gradient-to-b hover:from-[#EFF6FF] hover:to-[#F8FAFC] dark:hover:from-slate-800/70 dark:hover:to-slate-800/40 min-h-[44px] active:scale-[0.96] transition-all"
            >
              <div className="group-hover:-translate-y-0.5 transition-transform">
                <KaspiTileIcon module={tile.id} />
              </div>
              <span className="mt-2 text-[11px] sm:text-xs font-bold text-[#1A1A1A] dark:text-slate-100 leading-tight line-clamp-2">
                {tr(tile.title, language)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 2. Horizontal Banner Carousel */}
      <section aria-label="Promotions" className="-mx-3 sm:mx-0">
        <div className="flex sm:grid sm:grid-cols-3 gap-3 overflow-x-auto sm:overflow-visible snap-x snap-mandatory no-scrollbar px-3 sm:px-0 pb-1">
          {PROMO_BANNERS.map((banner) => (
            <button
              key={banner.id}
              type="button"
              onClick={() => onOpenModule(banner.targetModule)}
              className={`snap-start shrink-0 w-[82%] sm:w-auto rounded-2xl p-4 sm:p-5 text-left flex flex-col justify-between min-h-[124px] shadow-xs hover:-translate-y-0.5 transition-transform ${banner.bgClass} ${banner.textClass}`}
            >
              <div>
                <h2 className="text-base sm:text-lg font-extrabold leading-snug">
                  {tr(banner.title, language)}
                </h2>
                <p className="text-xs opacity-85 mt-1 line-clamp-2">
                  {tr(banner.subtitle, language)}
                </p>
              </div>
              <div className="mt-3">
                <span className={`inline-block px-3 py-1.5 rounded-xl text-xs font-bold ${banner.accentClass}`}>
                  {tr(banner.cta, language)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Менің Банкім (Balance Card with Eye Toggle + Top Up) + Quick Mobile Operators */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 flex flex-col justify-between shadow-xs">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                {tr(KASPI_TEXT.bank.title, language)} · PAYGO Gold
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onToggleShowBalance}
                  aria-label={showBalance ? 'Hide balance' : 'Show balance'}
                  className="w-8 h-8 rounded-lg bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#6B7280] dark:text-slate-300 flex items-center justify-center transition-colors"
                >
                  {showBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModule('bank')}
                  className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-0.5 min-h-[36px]"
                >
                  <span>{tr(KASPI_TEXT.bank.accountsTitle, language).split(' ')[0]}</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenModule('bank')}
              className="w-full text-left mt-2 rounded-xl hover:opacity-85 transition-opacity cursor-pointer"
            >
              <div className="font-mono text-3xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {showBalance ? formatMoney(totalBalance, currency, true) : '•••••• ₸'}
              </div>
              <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-1">
                {tr(KASPI_TEXT.common.realZeroNote, language)}
              </p>
            </button>
          </div>

          <div className="mt-4 pt-3 border-t border-[#E5E7EB] dark:border-slate-800 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={onOpenTopUp}
              className="min-h-[44px] px-2 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs flex items-center justify-center gap-1"
            >
              <PlusCircle className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">
                {language === 'kk' ? 'Толтыру' : language === 'ru' ? 'Пополнить' : 'Top up'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('qr')}
              className="min-h-[44px] px-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs"
            >
              PAYGO QR
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('transfers')}
              className="min-h-[44px] px-2 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 font-bold text-xs truncate"
            >
              {tr(KASPI_TEXT.transfers.title, language)}
            </button>
          </div>
        </section>

        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 flex flex-col justify-between shadow-xs">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(KASPI_TEXT.payments.mobileSection, language)}
            </h2>
            <button
              type="button"
              onClick={() => onOpenModule('payments')}
              className="text-xs font-bold text-[#2563EB] hover:underline flex items-center gap-0.5 min-h-[36px]"
            >
              <span>{tr(KASPI_TEXT.payments.title, language)}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2">
            {MOBILE_OPERATORS.map((op) => (
              <button
                key={op.id}
                type="button"
                onClick={() => onSelectOperator(op.id)}
                className="flex flex-col items-center p-2 rounded-xl hover:bg-[#F5F5F7] dark:hover:bg-slate-800 min-h-[44px] active:scale-[0.97]"
              >
                <OperatorLogo id={op.id} />
                <span className="mt-1.5 text-xs font-bold text-[#1A1A1A] dark:text-slate-100">{op.name}</span>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
