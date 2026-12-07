import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Minus,
  Plus,
} from 'lucide-react';
import {
  Currency,
  Language,
  OrderBooking,
  SuperAppCategory,
  UserProfile,
} from '../types';
import { SUPER_APP_CATEGORIES } from '../data/categories';
import { TRANSLATIONS, t } from '../data/translations';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { CategoryIcon } from './CategoryIcon';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';
export { KaspiMessagesView } from './KaspiMessagesView';
export type { MessageThreadId } from './KaspiMessagesView';

/* ---------------- 9. ALL 20 SERVICES & GOV DIRECTORY ---------------- */
export function KaspiServicesDirectoryView({
  language,
  onBack,
  onSelectCategory,
  onOpenPaygoGuide,
}: {
  language: Language;
  onBack?: () => void;
  onSelectCategory: (cat: SuperAppCategory) => void;
  onOpenPaygoGuide?: () => void;
}) {
  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
        )}
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(KASPI_TEXT.services.title, language)}
          </h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400">{tr(KASPI_TEXT.services.subtitle, language)}</p>
        </div>
      </div>

      {/* Featured Official PAYGO Гид Card */}
      {onOpenPaygoGuide && (
        <button
          type="button"
          onClick={onOpenPaygoGuide}
          className="w-full rounded-2xl bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] text-white p-4 sm:p-5 shadow-sm flex items-center justify-between gap-3 text-left hover:opacity-95 active:scale-[0.99] transition-all"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <span className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
              <Compass className="w-6 h-6 text-white" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h2 className="text-base sm:text-lg font-extrabold truncate">PAYGO Гид</h2>
                <BadgeCheck className="w-5 h-5 text-white shrink-0" aria-label="Verified" />
              </div>
              <p className="text-xs text-blue-100 line-clamp-2 mt-0.5">
                {language === 'kk'
                  ? 'Ресми виртуалды көмекші · Аударымдар, PAYGO QR, 0-0-12, Мемқызметтер (қазақша / орысша)'
                  : language === 'en'
                    ? 'Official Virtual Assistant · Transfers, PAYGO QR, 0-0-12, Gov Services'
                    : 'Официальный виртуальный помощник · Переводы, PAYGO QR, рассрочка, Госуслуги'}
              </p>
            </div>
          </div>

          <span className="shrink-0 px-3.5 py-2 rounded-xl bg-white text-[#1D4ED8] text-xs font-extrabold flex items-center gap-1 shadow-xs">
            <span>
              {language === 'kk' ? 'Чат ашу' : language === 'en' ? 'Open Chat' : 'Открыть чат'}
            </span>
            <ChevronRight className="w-3.5 h-3.5" />
          </span>
        </button>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {SUPER_APP_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] p-4 text-left flex flex-col justify-between min-h-[116px] shadow-xs active:scale-[0.98]"
          >
            <div className="flex items-start justify-between w-full">
              <span className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                <CategoryIcon iconName={cat.iconName} className="w-5 h-5" />
              </span>
              <span className="font-mono text-xs text-[#6B7280] dark:text-slate-400 tabular-nums">
                {String(cat.number).padStart(2, '0')}
              </span>
            </div>
            <div className="mt-3">
              <h2 className="text-xs sm:text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug line-clamp-2">
                {t(cat.title, language)}
              </h2>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- 10. 20-CATEGORY DETAIL & BOOKING VIEW ---------------- */
const BOOK_IDS = new Set(['medicine', 'food', 'taxi', 'tickets', 'entertainment', 'pets', 'booking', 'travel']);
const REQUEST_IDS = new Set(['banking', 'insurance', 'services', 'education', 'realestate', 'government', 'jobs']);

export function KaspiCategoryDetailView({
  category,
  language,
  currency,
  user,
  onBack,
  onDone,
  onRecordOrder,
}: {
  category: SuperAppCategory;
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}) {
  const [selectedSubId, setSelectedSubId] = useState(category.subServices[0].id);
  const [quantity, setQuantity] = useState(1);
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [formValues, setFormValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    const today = new Date().toISOString().split('T')[0];
    category.bookingFields.forEach((f) => {
      if (f.defaultValue) initial[f.id] = f.defaultValue;
      else if (f.type === 'date') initial[f.id] = today;
      else initial[f.id] = '';
    });
    return initial;
  });
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);

  const selectedSub = category.subServices.find((s) => s.id === selectedSubId) || category.subServices[0];
  const totalAmount = convertFromKzt(selectedSub.basePriceKzt, currency) * quantity;

  const ctaLabel = BOOK_IDS.has(category.id)
    ? t(TRANSLATIONS.categoryDetail.submitBook, language)
    : REQUEST_IDS.has(category.id)
      ? t(TRANSLATIONS.categoryDetail.submitRequest, language)
      : t(TRANSLATIONS.categoryDetail.submitOrder, language);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim()) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }
    for (const f of category.bookingFields) {
      if (f.required && !formValues[f.id]?.trim()) {
        setError(tr(KASPI_TEXT.common.requiredError, language));
        return;
      }
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const detailItems = category.bookingFields.map((f) => ({
      label: t(f.label, language),
      value: formValues[f.id] || '',
    }));

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: category.number,
      categoryTitle: t(category.title, language),
      subServiceTitle: t(selectedSub.title, language),
      provider: selectedSub.provider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity,
      totalFormatted: formatMoney(totalAmount, currency, true),
      paymentMethodLabel: 'PAYGO.WORLD',
      details: detailItems,
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: category.id,
      categoryTitle: category.title,
      subServiceTitle: selectedSub.title,
      provider: selectedSub.provider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalAmount,
      currency,
      paymentMethod: 'card',
      details: { ...formValues, quantity: String(quantity) },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order);
    setConfirmed(order);
  };

  if (confirmed) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">{t(category.title, language)}</h1>
        </div>
        <WhatsAppReceiptCard order={confirmed} language={language} onReset={() => setConfirmed(null)} onDone={onDone} />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
        </button>
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">{t(category.title, language)}</h1>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400">{t(category.subtitle, language)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Sub-service options */}
        <div className="lg:col-span-6 space-y-2.5">
          {category.subServices.map((sub) => {
            const active = sub.id === selectedSub.id;
            return (
              <button
                key={sub.id}
                type="button"
                onClick={() => setSelectedSubId(sub.id)}
                className={`w-full text-left bg-white dark:bg-slate-900 rounded-2xl p-4 transition-all ${
                  active ? 'border-2 border-[#2563EB] shadow-xs' : 'border border-[#E5E7EB] dark:border-slate-800 hover:border-[#1A1A1A]'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">{t(sub.title, language)}</h2>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">{sub.provider} · {t(sub.durationOrEta, language)}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                      {formatMoney(convertFromKzt(sub.basePriceKzt, currency), currency, false)}
                    </span>
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                      active ? 'bg-[#2563EB] border-[#2563EB] text-white' : 'border-[#E5E7EB] dark:border-slate-800 text-transparent'
                    }`}>
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  </div>
                </div>
                <p className="mt-2 text-xs text-[#6B7280] dark:text-slate-400">{t(sub.description, language)}</p>
              </button>
            );
          })}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs">
          {error && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{error}</div>}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">{tr(KASPI_TEXT.common.yourName, language)} *</label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => { setCustomerName(e.target.value); setError(''); }}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 text-sm"
                required
              />
            </div>
            <div>
              <PhoneInputKZ
                language={language}
                label={`${tr(KASPI_TEXT.common.yourPhone, language)} *`}
                value={customerPhone}
                onChange={(val) => { setCustomerPhone(val); setError(''); }}
                required
              />
            </div>
          </div>

          {category.bookingFields.map((field) => (
            <div key={field.id}>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {t(field.label, language)}
                {field.required && ' *'}
              </label>
              {field.type === 'select' && field.options ? (
                <select
                  value={formValues[field.id] || ''}
                  onChange={(e) => setFormValues((p) => ({ ...p, [field.id]: e.target.value }))}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold"
                >
                  {field.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>{t(opt.label, language)}</option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  value={formValues[field.id] || ''}
                  onChange={(e) => setFormValues((p) => ({ ...p, [field.id]: e.target.value }))}
                  placeholder={field.placeholder ? t(field.placeholder, language) : ''}
                  required={field.required}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 text-sm"
                />
              )}
            </div>
          ))}

          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-bold text-[#6B7280] dark:text-slate-400">{t(TRANSLATIONS.categoryDetail.quantity, language)}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease"
                className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-slate-800 flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-7 text-center font-mono text-sm font-bold tabular-nums">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase"
                className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-slate-800 flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-[#6B7280] dark:text-slate-400">{t(TRANSLATIONS.categoryDetail.totalDue, language)}</span>
              <span className="font-mono text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(totalAmount, currency, true)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{ctaLabel}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
