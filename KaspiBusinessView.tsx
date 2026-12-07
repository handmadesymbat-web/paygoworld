import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BadgePercent,
  Briefcase,
  CheckCircle2,
  History,
  Package,
  Plus,
  QrCode,
  ShieldCheck,
  Store,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  BusinessProduct,
  BusinessSaleRecord,
  Currency,
  Language,
  OrderBooking,
  UserProfile,
} from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { SHOP_CATEGORIES } from '../data/shopData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { QrMatrixSvg } from './QrMatrixSvg';
import { AddProductModal } from './AddProductModal';

type BusinessTab = 'pos' | 'products' | 'sales';

const BIZ_COPY = {
  title: { kk: 'PAYGO Pay (Бизнес)', ru: 'PAYGO Pay (Для бизнеса)', en: 'PAYGO Pay (Business)' },
  subtitle: {
    kk: 'QR төлем қабылдау, дүкен тауарлары және сатылым тарихы',
    ru: 'Приём оплаты по PAYGO QR, управление товарами в Магазине и учёт выручки',
    en: 'Accept PAYGO QR payments, manage store inventory, and track revenue',
  },
  todayRev: { kk: 'Бүгінгі түсім', ru: 'Выручка за день', en: 'Today Revenue' },
  monthRev: { kk: 'Айлық түсім', ru: 'Выручка за месяц', en: 'Monthly Revenue' },
  opsLabel: { kk: 'Төлемдер', ru: 'Операций', en: 'Sales' },
  acceptQrBtn: {
    kk: 'PAYGO QR арқылы төлем қабылдау',
    ru: 'Принять оплату по PAYGO QR',
    en: 'Accept PAYGO QR Payment',
  },
  tabs: {
    pos: { kk: 'QR Касса', ru: 'QR Касса', en: 'QR POS' },
    products: { kk: 'Магазиндегі тауарларым', ru: 'Мои товары в Магазине', en: 'My Store Products' },
    sales: { kk: 'Сатылым тарихы', ru: 'История продаж', en: 'Sales History' },
  },
  posAmountLabel: { kk: 'Төлем сомасы (₸)', ru: 'Сумма к оплате (₸)', en: 'Payment Amount (₸)' },
  posDescLabel: {
    kk: 'Тауар немесе қызмет атауы',
    ru: 'Назначение платежа / товар',
    en: 'Item or service description',
  },
  generateQrBtn: {
    kk: 'Төлемге QR жасау',
    ru: 'Сформировать QR на оплату',
    en: 'Generate Payment QR',
  },
  confirmSaleBtn: {
    kk: 'Төлемді растау және түсімге қосу',
    ru: 'Подтвердить оплату и зачислить в выручку',
    en: 'Confirm Payment Received',
  },
  addProductBtn: {
    kk: 'Тауар қосу',
    ru: 'Добавить товар',
    en: 'Add Product',
  },
  emptyProducts: {
    kk: 'Әзірге қосылған тауарлар жоқ. «+ Тауар қосу» батырмасын басыңыз.',
    ru: 'Пока нет добавленных товаров. Нажмите «+ Добавить товар» — он сразу появится в каталоге.',
    en: 'No merchant products added yet. Tap «+ Add Product» to list it in the catalog.',
  },
  emptySales: {
    kk: 'Әзірге сатылымдар жоқ. «QR Касса» бөлімінде алғашқы төлемді қабылдаңыз.',
    ru: 'Продаж пока нет. Примите первую оплату через PAYGO QR во вкладке «QR Касса».',
    en: 'No sales recorded yet. Accept your first QR payment in the QR POS tab.',
  },
};

export function KaspiBusinessView({
  language,
  currency,
  user,
  businessMode,
  onToggleBusinessMode,
  products,
  onAddProduct,
  onToggleProductStock,
  onDeleteProduct,
  sales,
  onRecordSale,
  onRecordOrder,
  onRequireBiometric,
  onBack,
  onOpenShop,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  businessMode: boolean;
  onToggleBusinessMode: (enabled: boolean) => void;
  products: BusinessProduct[];
  onAddProduct: (product: BusinessProduct) => void;
  onToggleProductStock: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  sales: BusinessSaleRecord[];
  onRecordSale: (sale: BusinessSaleRecord) => void;
  onRecordOrder: (order: OrderBooking) => void;
  onRequireBiometric: (purposeTitle: string, onSuccess: () => void) => void;
  onBack: () => void;
  onOpenShop: () => void;
}) {
  const [activeTab, setActiveTab] = useState<BusinessTab>('pos');

  // POS QR Terminal state
  const [qrAmount, setQrAmount] = useState('15000');
  const [qrDescription, setQrDescription] = useState(
    language === 'ru' ? 'Оплата товара / услуги' : 'Тауар / қызмет төлемі'
  );
  const [generatedQrAmount, setGeneratedQrAmount] = useState<number | null>(null);
  const [protectWithLiveness, setProtectWithLiveness] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState<BusinessSaleRecord | null>(null);

  // Add Product Modal & Notice state
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [prodNotice, setProdNotice] = useState('');

  const todayIso = new Date().toISOString().slice(0, 10);
  const currentMonth = todayIso.slice(0, 7);

  const todayRevenueKzt = useMemo(
    () =>
      sales
        .filter((s) => s.dateIso === todayIso)
        .reduce((acc, s) => acc + s.amountKzt, 0),
    [sales, todayIso]
  );

  const monthRevenueKzt = useMemo(
    () =>
      sales
        .filter((s) => s.dateIso.startsWith(currentMonth))
        .reduce((acc, s) => acc + s.amountKzt, 0),
    [sales, currentMonth]
  );

  const merchantPhone = user?.phone ? formatKzPhone(user.phone) : '';
  const merchantName = user?.name ? `ИП «${user.name}»` : 'PAYGO Merchant';

  const handleGenerateQr = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(qrAmount);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    setLastCompletedSale(null);
    setGeneratedQrAmount(parsed);
    if (!businessMode) {
      onToggleBusinessMode(true);
    }
  };

  const finalizeQrSale = (amountKzt: number) => {
    const receiptCode = `PAY-${Math.floor(100000 + Math.random() * 899999)}`;
    const itemDesc = qrDescription.trim() || 'Оплата по PAYGO QR';
    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode: receiptCode,
      categoryNumber: 15,
      categoryTitle: tr(BIZ_COPY.title, language),
      subServiceTitle: itemDesc,
      provider: merchantName,
      customerName: user?.name || 'Покупатель PAYGO QR',
      customerPhone: merchantPhone,
      quantity: 1,
      totalFormatted: formatMoney(convertFromKzt(amountKzt, currency), currency, false),
      paymentMethodLabel: 'PAYGO Pay QR POS',
      details: [
        { label: 'Мерчант', value: merchantName },
        { label: 'Назначение', value: itemDesc },
        { label: 'Сумма', value: formatMoney(amountKzt, 'KZT', false) },
      ],
    });

    const sale: BusinessSaleRecord = {
      id: `sale-${Date.now()}`,
      receiptCode,
      title: itemDesc,
      customerName: 'PAYGO QR Клиент',
      amountKzt,
      paymentType: 'qr',
      dateIso: new Date().toISOString().slice(0, 10),
      createdAtDisplay: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      whatsappUrl: url,
    };

    onRecordSale(sale);
    onRecordOrder({
      id: `ord-${Date.now()}`,
      referenceCode: receiptCode,
      categoryId: 'business',
      categoryTitle: BIZ_COPY.title,
      subServiceTitle: { kk: itemDesc, ru: itemDesc, en: itemDesc },
      provider: merchantName,
      customerName: user?.name || 'PAYGO Merchant',
      customerPhone: merchantPhone,
      amount: convertFromKzt(amountKzt, currency),
      currency,
      paymentMethod: 'card',
      details: {
        Мерчант: merchantName,
        Сумма: formatMoney(amountKzt, 'KZT', false),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: sale.createdAtDisplay,
    });

    setLastCompletedSale(sale);
    setGeneratedQrAmount(null);
  };

  const handleConfirmQrSale = () => {
    if (!generatedQrAmount) return;
    if (protectWithLiveness) {
      onRequireBiometric(
        `PAYGO Pay · ${formatMoney(generatedQrAmount, 'KZT', false)}`,
        () => finalizeQrSale(generatedQrAmount)
      );
      return;
    }
    finalizeQrSale(generatedQrAmount);
  };

  const handlePublishedProduct = (item: BusinessProduct) => {
    onAddProduct(item);
    setActiveTab('products');
    setProdNotice(
      language === 'ru'
        ? `Товар «${item.title}» опубликован и сразу добавлен в каталог Магазина!`
        : language === 'kk'
          ? `«${item.title}» тауары жарияланып, Магазин каталогына қосылды!`
          : `"${item.title}" published to Marketplace catalog!`
    );
    setTimeout(() => setProdNotice(''), 4000);
  };

  const activeQrPayload = generatedQrAmount
    ? `PAYGO.PAY://pos?merchant=${encodeURIComponent(merchantName)}&id=${
        user?.memberId || 'PGW-482190'
      }&amount=${generatedQrAmount}&desc=${encodeURIComponent(qrDescription)}`
    : '';

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {tr(BIZ_COPY.title, language)}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAddProductOpen(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shadow-md shadow-blue-600/25 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.75] shrink-0" />
            <span>{tr(BIZ_COPY.addProductBtn, language)}</span>
          </button>

          <button
            type="button"
            role="switch"
            aria-checked={businessMode}
            onClick={() => onToggleBusinessMode(!businessMode)}
            className={`min-h-[44px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-2 border transition-colors shrink-0 ${
              businessMode
                ? 'bg-[#2563EB] border-[#2563EB] text-white'
                : 'bg-white dark:bg-slate-900 border-[#E5E7EB] dark:border-slate-700 text-[#6B7280]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>{businessMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Business Hero + Daily / Monthly Revenue Counters */}
      <section className="rounded-2xl bg-gradient-to-br from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white p-5 sm:p-6 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-blue-200">
              {merchantName}
              {merchantPhone ? ` · ${merchantPhone}` : ''}
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold mt-0.5">PAYGO Pay Merchant Cabinet</h2>
            <p className="text-xs text-blue-100/90 mt-1">{tr(BIZ_COPY.subtitle, language)}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              setActiveTab('pos');
              setLastCompletedSale(null);
            }}
            className="min-h-[46px] px-4 rounded-xl bg-white text-[#1D4ED8] hover:bg-blue-50 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shrink-0 shadow-sm"
          >
            <QrCode className="w-4 h-4" />
            <span>{tr(BIZ_COPY.acceptQrBtn, language)}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
            <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
              <span>{tr(BIZ_COPY.todayRev, language)}</span>
              <TrendingUp className="w-4 h-4 text-blue-300" />
            </div>
            <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-white">
              {formatMoney(convertFromKzt(todayRevenueKzt, currency), currency, false)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
            <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
              <span>{tr(BIZ_COPY.monthRev, language)}</span>
              <BadgePercent className="w-4 h-4 text-blue-300" />
            </div>
            <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-white">
              {formatMoney(convertFromKzt(monthRevenueKzt, currency), currency, false)}
            </p>
          </div>

          <div className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-xs">
            <div className="flex items-center justify-between text-blue-200 text-xs font-semibold">
              <span>{tr(BIZ_COPY.opsLabel, language)}</span>
              <Package className="w-4 h-4 text-blue-300" />
            </div>
            <p className="mt-1.5 font-mono text-2xl font-extrabold tabular-nums text-white">
              {sales.length} · <span className="text-sm text-blue-200">{products.length} {language === 'ru' ? 'товар.' : 'items'}</span>
            </p>
          </div>
        </div>
      </section>

      {/* Navigation Tabs: QR Касса | Мои товары в Магазине | История продаж */}
      <div
        role="tablist"
        aria-label="PAYGO Pay tabs"
        className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs"
      >
        {(
          [
            { id: 'pos' as const, label: BIZ_COPY.tabs.pos, icon: QrCode },
            { id: 'products' as const, label: BIZ_COPY.tabs.products, icon: Store },
            { id: 'sales' as const, label: BIZ_COPY.tabs.sales, icon: History },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[46px] px-2 rounded-xl text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span className="truncate">{tr(tab.label, language)}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ПРИНЯТЬ ОПЛАТУ ПО PAYGO QR */}
      {activeTab === 'pos' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 sm:p-6 space-y-5 shadow-xs">
          {lastCompletedSale && (
            <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {language === 'ru'
                      ? `Оплата ${formatMoney(lastCompletedSale.amountKzt, 'KZT', false)} зачислена!`
                      : `Payment ${formatMoney(lastCompletedSale.amountKzt, 'KZT', false)} received!`}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-slate-400">
                    {lastCompletedSale.receiptCode} · {lastCompletedSale.title}
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#16A34A] shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                <span>{language === 'ru' ? 'Чек оформлен' : language === 'kk' ? 'Чек дайын' : 'Receipt Ready'}</span>
              </span>
            </div>
          )}

          {generatedQrAmount ? (
            <div className="text-center space-y-4 py-2">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#2563EB] uppercase tracking-wide">
                  PAYGO Pay · POS QR
                </p>
                <p className="font-mono text-3xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(generatedQrAmount, 'KZT', false)}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">{qrDescription}</p>
              </div>

              <div className="flex justify-center">
                <QrMatrixSvg
                  seed={activeQrPayload}
                  sizeClass="w-52 h-52"
                  accentColor="#1D4ED8"
                  label="PAYGO Pay Merchant QR"
                />
              </div>

              <div className="max-w-sm mx-auto p-3 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between gap-2 text-left">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <span className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">
                    {language === 'ru' ? 'Защита Liveness перед зачислением' : 'Liveness Check'}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={protectWithLiveness}
                  onClick={() => setProtectWithLiveness((v) => !v)}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                    protectWithLiveness ? 'bg-[#2563EB]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      protectWithLiveness ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
                <button
                  type="button"
                  onClick={() => setGeneratedQrAmount(null)}
                  className="min-h-[46px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 font-bold text-xs"
                >
                  {language === 'ru' ? 'Изменить сумму' : 'Edit Amount'}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmQrSale}
                  className="min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{tr(BIZ_COPY.confirmSaleBtn, language)}</span>
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleGenerateQr} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(BIZ_COPY.posAmountLabel, language)} *
                </label>
                <input
                  type="number"
                  min="100"
                  step="any"
                  value={qrAmount}
                  onChange={(e) => setQrAmount(e.target.value)}
                  className="w-full min-h-[52px] px-4 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-2xl font-mono font-extrabold tabular-nums focus:outline-none focus:border-[#2563EB]"
                  required
                />
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[1500, 5000, 15000, 45000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setQrAmount(String(preset))}
                      className="min-h-[36px] rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-mono font-bold tabular-nums"
                    >
                      {preset.toLocaleString()} ₸
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(BIZ_COPY.posDescLabel, language)}
                </label>
                <input
                  type="text"
                  value={qrDescription}
                  onChange={(e) => setQrDescription(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                <QrCode className="w-4 h-4" />
                <span>{tr(BIZ_COPY.generateQrBtn, language)}</span>
              </button>
            </form>
          )}
        </section>
      )}

      {/* TAB 2: МОИ ТОВАРЫ В МАГАЗИНЕ */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {prodNotice && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 flex items-center justify-between gap-2">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                {prodNotice}
              </span>
              <button
                type="button"
                onClick={onOpenShop}
                className="underline text-[#2563EB] font-extrabold shrink-0"
              >
                {language === 'ru' ? 'Открыть Магазин' : 'Open Shop'}
              </button>
            </div>
          )}

          {/* Action Bar with prominent + Добавить товар button */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(BIZ_COPY.tabs.products, language)}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {language === 'ru'
                    ? 'Все товары сразу отображаются в каталоге Магазина'
                    : language === 'kk'
                      ? 'Барлық тауарлар Магазин каталогында бірден көрінеді'
                      : 'All published products appear immediately in Marketplace'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAddProductOpen(true)}
              className="min-h-[46px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-2 whitespace-nowrap shadow-md shadow-blue-600/25 shrink-0"
            >
              <Plus className="w-4 h-4 stroke-[2.75]" />
              <span>{tr(BIZ_COPY.addProductBtn, language)}</span>
            </button>
          </div>

          {/* Listed Merchant Products */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs">
            {products.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
                {tr(BIZ_COPY.emptyProducts, language)}
              </p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {products.map((p) => {
                  const cat = SHOP_CATEGORIES.find((c) => c.id === p.category);
                  return (
                    <div key={p.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {p.image ? (
                          <img
                            src={p.image}
                            alt={p.title}
                            className="w-14 h-14 rounded-xl object-cover border border-[#E5E7EB] dark:border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center text-[#2563EB] shrink-0">
                            <Package className="w-6 h-6" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                            {p.title}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5 truncate">
                            {cat ? tr(cat.title, language) : p.category} ·{' '}
                            {p.installment0012 ? '0-0-12' : 'Полная оплата'} · {p.createdAt}
                          </p>
                          {p.description && (
                            <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-1 mt-0.5">
                              {p.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                        <span className="font-mono text-sm font-extrabold text-[#2563EB] tabular-nums">
                          {formatMoney(convertFromKzt(p.priceKzt, currency), currency, false)}
                        </span>

                        <button
                          type="button"
                          onClick={() => onToggleProductStock(p.id)}
                          className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold border ${
                            p.inStock
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-[#16A34A]'
                              : 'bg-slate-100 dark:bg-slate-800 border-[#E5E7EB] dark:border-slate-700 text-[#6B7280]'
                          }`}
                        >
                          {p.inStock
                            ? language === 'ru'
                              ? 'В наличии'
                              : 'In stock'
                            : language === 'ru'
                              ? 'Скрыт'
                              : 'Hidden'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteProduct(p.id)}
                          aria-label="Delete product"
                          className="w-9 h-9 rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-red-500 text-[#6B7280] hover:text-red-600 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: ИСТОРИЯ ПРОДАЖ */}
      {activeTab === 'sales' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          {sales.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {tr(BIZ_COPY.emptySales, language)}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
              {sales.map((sale) => (
                <div key={sale.id} className="py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
                      {sale.receiptCode} · {sale.dateIso} · {sale.createdAtDisplay}
                    </p>
                    <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate mt-0.5">
                      {sale.title}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {sale.customerName} · {sale.paymentType === 'qr' ? 'PAYGO QR' : 'Магазин 0-0-12'}
                    </p>
                  </div>
                  <div className="text-right shrink-0 space-y-1">
                    <p className="font-mono text-sm font-extrabold text-[#16A34A] tabular-nums">
                      +{formatMoney(convertFromKzt(sale.amountKzt, currency), currency, false)}
                    </p>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{language === 'ru' ? 'Оплачено' : language === 'kk' ? 'Төленді' : 'Paid'}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
      {addProductOpen && (
        <AddProductModal
          language={language}
          onClose={() => setAddProductOpen(false)}
          onPublish={handlePublishedProduct}
        />
      )}
    </div>
  );
}
