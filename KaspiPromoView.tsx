import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  Copy,
  Gift,
  Percent,
  Sparkles,
} from 'lucide-react';
import { ActiveModule, Currency, Language } from '../types';
import { PROMO_OFFERS, PromoFilterId } from '../data/ecosystemExtrasData';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';

const PROMO_COPY = {
  title: { kk: 'Акциялар мен Бонустар', ru: 'Акции и Спецпредложения', en: 'Deals & Cashback' },
  subtitle: {
    kk: '0-0-12 бөліп төлеу, жоғары кэшбэк және серіктес жеңілдіктері',
    ru: 'Скидки партнёров, повышенный кэшбэк до 15% и рассрочка 0-0-12',
    en: 'Partner discounts, up to 15% cashback, and 0-0-12 installments',
  },
  filters: {
    all: { kk: 'Барлығы', ru: 'Все акции', en: 'All Deals' },
    cashback: { kk: 'Кэшбэк', ru: 'Кэшбэк', en: 'Cashback' },
    installment: { kk: '0-0-12 Бөліп төлеу', ru: 'Рассрочка 0-0-12', en: '0-0-12 Plan' },
    discounts: { kk: 'Жеңілдіктер', ru: 'Скидки партнёров', en: 'Partner Discounts' },
  },
  calcTitle: {
    kk: '0-0-12 Бөліп төлеу калькуляторы',
    ru: 'Калькулятор рассрочки 0-0-12',
    en: '0-0-12 Installment Calculator',
  },
  calcPrice: { kk: 'Тауар бағасы (₸)', ru: 'Стоимость покупки (₸)', en: 'Purchase Price (₸)' },
  calcMonths: { kk: 'Мерзімі', ru: 'Срок (мес.)', en: 'Term (months)' },
  calcMonthly: { kk: 'Ай сайынғы төлем (0% үстеме)', ru: 'Ежемесячный платёж (0% переплата)', en: 'Monthly Payment (0% fee)' },
  copyCode: { kk: 'Промокодты көшіру', ru: 'Копировать код', en: 'Copy Code' },
  copied: { kk: 'Көшірілді', ru: 'Скопировано', en: 'Copied' },
  goPartner: { kk: 'Сервиске өту', ru: 'Воспользоваться', en: 'Use Offer' },
};

interface KaspiPromoViewProps {
  language: Language;
  currency: Currency;
  onBack: () => void;
  onOpenModule: (mod: ActiveModule) => void;
}

export function KaspiPromoView({
  language,
  currency,
  onBack,
  onOpenModule,
}: KaspiPromoViewProps) {
  const [filter, setFilter] = useState<PromoFilterId>('all');
  const [calcAmountKzt, setCalcAmountKzt] = useState(240000);
  const [calcMonths, setCalcMonths] = useState<3 | 6 | 12 | 24>(12);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredOffers = PROMO_OFFERS.filter(
    (offer) => filter === 'all' || offer.category === filter
  );

  const monthlyKzt = Math.round(calcAmountKzt / calcMonths);
  const monthlyConverted = convertFromKzt(monthlyKzt, currency);

  const handleCopy = (id: string, code: string) => {
    try {
      navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard fallback ignored
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
        </button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {tr(PROMO_COPY.title, language)}
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
            {tr(PROMO_COPY.subtitle, language)}
          </p>
        </div>
      </div>

      {/* Hero Highlight + Interactive 0-0-12 Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <section className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#2563EB] via-[#1D4ED8] to-[#1E3A8A] text-white p-5 sm:p-6 flex flex-col justify-between shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold opacity-90">
              <Sparkles className="w-4 h-4" />
              <span>PAYGO GOLD · 0-0-12 & 15% CASHBACK</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              {language === 'kk'
                ? 'Артық төлемсіз бөліп төлеу және лезде бонустар'
                : language === 'ru'
                  ? 'Рассрочка 0-0-12 и кэшбэк до 15% каждый день'
                  : '0-0-12 Installments & Up to 15% Daily Cashback'}
            </h2>
            <p className="text-xs sm:text-sm opacity-90 max-w-xl">
              {language === 'kk'
                ? 'PAYGO QR серіктестерінде төлеп, кэшбэкті тікелей теңгерімге жинаңыз.'
                : language === 'ru'
                  ? 'Выбирайте спецпредложения партнёров, копируйте промокод или переходите к покупке в один клик.'
                  : 'Pick partner deals, copy promo codes, or jump straight to checkout in one tap.'}
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenModule('shop')}
              className="min-h-[42px] px-4 rounded-xl bg-white text-[#2563EB] font-extrabold text-xs flex items-center gap-1.5"
            >
              <Gift className="w-4 h-4" />
              <span>{tr(KASPI_TEXT.shop.title, language)}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModule('qr')}
              className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1.5"
            >
              <Percent className="w-4 h-4" />
              <span>PAYGO QR</span>
            </button>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 flex flex-col justify-between space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#2563EB]" />
            <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(PROMO_COPY.calcTitle, language)}
            </h3>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {tr(PROMO_COPY.calcPrice, language)}
              </label>
              <input
                type="number"
                min={10000}
                step={5000}
                value={calcAmountKzt}
                onChange={(e) => setCalcAmountKzt(Math.max(1000, Number(e.target.value) || 0))}
                className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-sm font-bold tabular-nums"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {tr(PROMO_COPY.calcMonths, language)}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {([3, 6, 12, 24] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCalcMonths(m)}
                    className={`min-h-[38px] rounded-xl text-xs font-mono font-bold tabular-nums border ${
                      calcMonths === m
                        ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-transparent'
                        : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-200 border-transparent'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
            <span className="text-xs text-[#6B7280] dark:text-slate-400">
              {tr(PROMO_COPY.calcMonthly, language)}
            </span>
            <span className="font-mono text-lg font-extrabold text-[#2563EB] tabular-nums">
              {formatMoney(monthlyConverted, currency, false)} / {language === 'en' ? 'mo' : 'мес'}
            </span>
          </div>
        </section>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {(['all', 'cashback', 'installment', 'discounts'] as const).map((f) => {
          const active = filter === f;
          return (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`min-h-[42px] px-4 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                active
                  ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
                  : 'bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#6B7280] dark:text-slate-300'
              }`}
            >
              {tr(PROMO_COPY.filters[f], language)}
            </button>
          );
        })}
      </div>

      {/* Partner Offer Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredOffers.map((offer) => {
          const isCopied = copiedId === offer.id;
          return (
            <article
              key={offer.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className={`bg-gradient-to-r ${offer.accentGradient} text-white px-5 py-4 flex items-center justify-between gap-3`}>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold opacity-90 truncate">
                      {offer.partner} · {tr(offer.validUntil, language)}
                    </p>
                    <h3 className="text-base font-extrabold leading-snug mt-0.5">
                      {tr(offer.title, language)}
                    </h3>
                  </div>
                  <span className="px-3 py-1.5 rounded-xl bg-white/20 backdrop-blur-xs font-mono text-xs font-extrabold whitespace-nowrap shrink-0">
                    {tr(offer.badgeText, language)}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <p className="text-xs text-[#1A1A1A] dark:text-slate-200 leading-relaxed">
                    {tr(offer.subtitle, language)}
                  </p>
                  <p className="text-[11px] text-[#6B7280] dark:text-slate-400">
                    {tr(offer.terms, language)}
                  </p>
                </div>
              </div>

              <div className="px-4 pb-4 pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(offer.id, offer.promoCode)}
                  className="min-h-[42px] px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 font-mono text-xs font-bold flex items-center gap-1.5"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#16A34A]" />
                      <span className="text-[#16A34A] font-sans">{tr(PROMO_COPY.copied, language)}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#6B7280]" />
                      <span>{offer.promoCode}</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenModule(offer.targetModule)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <span>{tr(PROMO_COPY.goPartner, language)}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
