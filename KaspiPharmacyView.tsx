import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  Minus,
  Pill,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  Currency,
  Language,
  MedicineCategoryId,
  MedicineProduct,
  MedicineVisualType,
  OrderBooking,
  UserProfile,
} from '../types';
import {
  MEDICINE_PRODUCTS,
  PHARMACY_CATEGORIES,
  PHARMACY_TEXT,
} from '../data/pharmacyData';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';

interface PharmacyCartItem {
  product: MedicineProduct;
  quantity: number;
}

interface KaspiPharmacyViewProps {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}

function MedicinePackBadge({ type }: { type: MedicineVisualType }) {
  switch (type) {
    case 'syrup':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="9" y="3" width="6" height="3" rx="1" fill="currentColor" />
          <path d="M8 7h8l1 3v10a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 20V10l1-3Z" stroke="currentColor" strokeWidth="1.8" />
          <path d="M10 14h4M12 12v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'spray':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M10 4h4l1 4H9l1-4Z" stroke="currentColor" strokeWidth="1.8" />
          <rect x="8" y="8" width="8" height="13" rx="2" stroke="currentColor" strokeWidth="1.8" />
          <path d="M16 5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'thermometer':
      return (
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M14 14.76V5a2 2 0 1 0-4 0v9.76a4 4 0 1 0 4 0Z" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="17.5" r="1.5" fill="currentColor" />
        </svg>
      );
    default:
      return <Pill className="w-5 h-5" />;
  }
}

export function KaspiPharmacyView({
  language,
  currency,
  user,
  onBack,
  onDone,
  onRecordOrder,
}: KaspiPharmacyViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | MedicineCategoryId>('all');
  const [cart, setCart] = useState<PharmacyCartItem[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [showPrescriptionModal, setShowPrescriptionModal] = useState(false);

  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [cartError, setCartError] = useState('');

  const [rxFileName, setRxFileName] = useState('');
  const [rxNotes, setRxNotes] = useState('');
  const [rxError, setRxError] = useState('');

  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);
  const [detailMed, setDetailMed] = useState<MedicineProduct | null>(null);

  const normalized = searchQuery.trim().toLowerCase();
  const filteredMedicines = MEDICINE_PRODUCTS.filter((m) => {
    const matchesCat = selectedCategory === 'all' || m.category === selectedCategory;
    if (!matchesCat) return false;
    if (!normalized) return true;
    return (
      m.title.kk.toLowerCase().includes(normalized) ||
      m.title.ru.toLowerCase().includes(normalized) ||
      m.title.en.toLowerCase().includes(normalized) ||
      m.manufacturer.toLowerCase().includes(normalized) ||
      m.formAndPack[language].toLowerCase().includes(normalized)
    );
  });

  const addToCart = (product: MedicineProduct) => {
    setCartError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const getItemQty = (productId: string) =>
    cart.find((i) => i.product.id === productId)?.quantity || 0;

  const totalKzt = cart.reduce((sum, i) => sum + i.product.priceKzt * i.quantity, 0);
  const totalInCurrency = convertFromKzt(totalKzt, currency);
  const totalUnits = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleOrderDelivery = (e: FormEvent) => {
    e.preventDefault();
    setCartError('');
    if (cart.length === 0) {
      setCartError(tr(PHARMACY_TEXT.emptyCart, language));
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setCartError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const medicineLines = cart
      .map((item, idx) => {
        const linePrice = formatMoney(convertFromKzt(item.product.priceKzt * item.quantity, currency), currency, true);
        return `${idx + 1}. ${tr(item.product.title, language)} x${item.quantity} = ${linePrice}`;
      })
      .join(' | ');

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 6,
      categoryTitle: tr(PHARMACY_TEXT.title, language),
      subServiceTitle: `${tr(PHARMACY_TEXT.orderDelivery, language)} (${totalUnits})`,
      provider: 'PAYGO Аптека',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: totalUnits,
      totalFormatted: formatMoney(totalInCurrency, currency, true),
      paymentMethodLabel: 'PAYGO Аптека Delivery',
      details: [
        { label: tr(PHARMACY_TEXT.deliveryAddress, language), value: deliveryAddress.trim() },
        { label: tr(PHARMACY_TEXT.cartTitle, language), value: medicineLines },
      ],
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'pharmacy',
      categoryTitle: PHARMACY_TEXT.title,
      subServiceTitle: {
        kk: `${cart.map((c) => `${c.product.title.kk} ×${c.quantity}`).join(', ')}`,
        ru: `${cart.map((c) => `${c.product.title.ru} ×${c.quantity}`).join(', ')}`,
        en: `${cart.map((c) => `${c.product.title.en} ×${c.quantity}`).join(', ')}`,
      },
      provider: 'PAYGO Аптека',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalInCurrency,
      currency,
      paymentMethod: 'card',
      details: { Address: deliveryAddress.trim(), Items: medicineLines },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order);
    setCart([]);
    setConfirmed(order);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setRxFileName(file.name);
      setRxError('');
    }
  };

  const handleSubmitPrescription = (e: FormEvent) => {
    e.preventDefault();
    setRxError('');
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim() || (!rxFileName && !rxNotes.trim())) {
      setRxError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const cartSummary =
      cart.length > 0
        ? cart.map((c) => `${tr(c.product.title, language)} x${c.quantity}`).join(', ')
        : '';

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 6,
      categoryTitle: tr(PHARMACY_TEXT.title, language),
      subServiceTitle: tr(PHARMACY_TEXT.uploadPrescription, language),
      provider: 'PAYGO Аптека (Фармацевт)',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: Math.max(1, totalUnits),
      totalFormatted: formatMoney(totalInCurrency, currency, true),
      paymentMethodLabel: 'PAYGO Аптека Prescription',
      details: [
        { label: tr(PHARMACY_TEXT.deliveryAddress, language), value: deliveryAddress.trim() },
        { label: tr(PHARMACY_TEXT.prescriptionFileLabel, language), value: rxFileName || 'Attachment' },
        { label: tr(PHARMACY_TEXT.prescriptionNotesLabel, language), value: rxNotes.trim() },
        ...(cartSummary ? [{ label: tr(PHARMACY_TEXT.cartTitle, language), value: cartSummary }] : []),
      ],
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'pharmacy',
      categoryTitle: PHARMACY_TEXT.title,
      subServiceTitle: PHARMACY_TEXT.uploadPrescription,
      provider: 'PAYGO Аптека',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalInCurrency,
      currency,
      paymentMethod: 'card',
      details: {
        Address: deliveryAddress.trim(),
        File: rxFileName || 'Attached',
        Notes: rxNotes.trim(),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order);
    setShowPrescriptionModal(false);
    setConfirmed(order);
  };

  if (confirmed) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">{tr(PHARMACY_TEXT.title, language)}</h1>
        </div>
        <WhatsAppReceiptCard
          order={confirmed}
          language={language}
          onReset={() => setConfirmed(null)}
          onDone={onDone}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* Header with Prescription Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#16A34A] text-white flex items-center justify-center shrink-0">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6V4Z" fill="currentColor" />
              </svg>
            </span>
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(PHARMACY_TEXT.title, language)}
              </h1>
              <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(PHARMACY_TEXT.subtitle, language)}</p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPrescriptionModal(true)}
          className="min-h-[44px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs sm:text-sm flex items-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
        >
          <FileText className="w-4 h-4" />
          <span>{tr(PHARMACY_TEXT.uploadPrescription, language)}</span>
        </button>
      </div>

      {/* Pharmacy Search Bar */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={tr(PHARMACY_TEXT.searchPlaceholder, language)}
          aria-label={tr(PHARMACY_TEXT.searchPlaceholder, language)}
          className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 focus:border-[#16A34A] text-sm font-medium text-[#1A1A1A] dark:text-slate-100"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear medicine search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B7280]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Popular Medicine Categories */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {PHARMACY_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
                active
                  ? 'bg-[#16A34A] text-white border-[#16A34A]'
                  : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700 hover:border-[#16A34A]'
              }`}
            >
              {tr(cat.label, language)}
            </button>
          );
        })}
      </div>

      {/* Product List + Cart Checkout Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 space-y-2.5">
          {filteredMedicines.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {tr(PHARMACY_TEXT.noMatches, language)}
            </div>
          ) : (
            filteredMedicines.map((med) => {
              const qty = getItemQty(med.id);
              const displayPrice = convertFromKzt(med.priceKzt, currency);
              const showFallback = !med.image || brokenImages[med.id];
              return (
                <article
                  key={med.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs"
                >
                  <button
                    type="button"
                    onClick={() => setDetailMed(med)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer group"
                  >
                    {/* Crisp Pharmacy Product Thumbnail */}
                    <div className="relative w-16 h-16 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden shrink-0 border border-[#E5E7EB] dark:border-slate-700">
                      {!showFallback ? (
                        <img
                          src={med.image}
                          alt={tr(med.title, language)}
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenImages((p) => ({ ...p, [med.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-emerald-50 dark:bg-emerald-950/50 text-[#16A34A]">
                          <MedicinePackBadge type={med.visualType} />
                        </div>
                      )}
                      <span className="absolute bottom-1 right-1 w-6 h-6 rounded-lg bg-white/95 dark:bg-slate-900/95 text-[#16A34A] flex items-center justify-center shadow-xs">
                        <MedicinePackBadge type={med.visualType} />
                      </span>
                    </div>

                    <div className="space-y-0.5 min-w-0">
                      <p className="text-[11px] font-bold text-[#16A34A]">{med.manufacturer}</p>
                      <h2 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug group-hover:text-[#16A34A] transition-colors">
                        {tr(med.title, language)}
                      </h2>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(med.formAndPack, language)}</p>
                    </div>
                  </button>

                  <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#E5E7EB] dark:border-slate-800">
                    <span className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                      {formatMoney(displayPrice, currency, false)}
                    </span>

                    {qty > 0 ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateCartQty(med.id, -1)}
                          aria-label="Decrease"
                          className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center hover:border-[#16A34A]"
                        >
                          {qty === 1 ? <Trash2 className="w-3.5 h-3.5 text-[#2563EB]" /> : <Minus className="w-3.5 h-3.5" />}
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-bold tabular-nums">{qty}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(med.id, 1)}
                          aria-label="Increase"
                          className="w-9 h-9 rounded-xl border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center hover:border-[#16A34A]"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(med)}
                        className="min-h-[42px] px-3.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs whitespace-nowrap"
                      >
                        {tr(PHARMACY_TEXT.addToCart, language)}
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Cart & Order Delivery Form */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 lg:sticky lg:top-20 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-[#16A34A]" />
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(PHARMACY_TEXT.cartTitle, language)}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#6B7280] tabular-nums">
              {totalUnits}
            </span>
          </div>

          {cart.length === 0 ? (
            <div className="py-4 text-center space-y-3">
              <p className="text-xs text-[#6B7280] dark:text-slate-400">{tr(PHARMACY_TEXT.emptyCart, language)}</p>
              <button
                type="button"
                onClick={() => setShowPrescriptionModal(true)}
                className="min-h-[42px] px-4 rounded-xl border border-[#16A34A] text-[#16A34A] hover:bg-[#16A34A]/5 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <FileText className="w-4 h-4" />
                <span>{tr(PHARMACY_TEXT.uploadPrescription, language)}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleOrderDelivery} className="space-y-3.5">
              {cartError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {cartError}
                </div>
              )}

              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 max-h-52 overflow-y-auto">
                {cart.map((item) => {
                  const lineTotal = convertFromKzt(item.product.priceKzt * item.quantity, currency);
                  return (
                    <div key={item.product.id} className="py-2.5 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                          {tr(item.product.title, language)}
                        </p>
                        <p className="font-mono text-xs text-[#6B7280] dark:text-slate-400 tabular-nums">
                          {item.quantity} × {formatMoney(convertFromKzt(item.product.priceKzt, currency), currency, false)} = {formatMoney(lineTotal, currency, false)}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, -1)}
                          aria-label="Remove one"
                          className="w-7 h-7 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.product.id, 1)}
                          aria-label="Add one"
                          className="w-7 h-7 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => { setCustomerName(e.target.value); setCartError(''); }}
                  placeholder={tr(KASPI_TEXT.common.yourName, language)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
                <PhoneInputKZ
                  language={language}
                  value={customerPhone}
                  onChange={(val) => { setCustomerPhone(val); setCartError(''); }}
                  required
                />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => { setDeliveryAddress(e.target.value); setCartError(''); }}
                  placeholder={tr(PHARMACY_TEXT.deliveryAddress, language)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div className="pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B7280]">{tr(PHARMACY_TEXT.totalPrice, language)}</span>
                <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(totalInCurrency, currency, true)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(PHARMACY_TEXT.orderDelivery, language)}</span>
              </button>
            </form>
          )}
        </aside>
      </div>

      {/* Prescription Modal */}
      {showPrescriptionModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(PHARMACY_TEXT.prescriptionTitle, language)}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(PHARMACY_TEXT.prescriptionTitle, language)}
              </h2>
              <button
                type="button"
                onClick={() => setShowPrescriptionModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitPrescription} className="p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
              {rxError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {rxError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                  {tr(PHARMACY_TEXT.prescriptionFileLabel, language)}
                </label>
                <label className="flex items-center justify-center gap-2 min-h-[52px] px-4 rounded-xl border-2 border-dashed border-[#16A34A]/50 hover:border-[#16A34A] bg-[#16A34A]/5 text-[#16A34A] font-bold text-xs cursor-pointer">
                  <Upload className="w-4 h-4 shrink-0" />
                  <span className="truncate">
                    {rxFileName || tr(PHARMACY_TEXT.uploadPrescription, language)}
                  </span>
                  <input type="file" accept="image/*,.pdf" onChange={handleFileChange} className="sr-only" />
                </label>
                <p className="text-[11px] text-[#6B7280] mt-1">
                  {tr(PHARMACY_TEXT.prescriptionHint, language)}
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                  {tr(PHARMACY_TEXT.prescriptionNotesLabel, language)}
                </label>
                <textarea
                  rows={3}
                  value={rxNotes}
                  onChange={(e) => { setRxNotes(e.target.value); setRxError(''); }}
                  placeholder="Амоксициллин 500 мг, ..."
                  className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>

              <input
                type="text"
                value={customerName}
                onChange={(e) => { setCustomerName(e.target.value); setRxError(''); }}
                placeholder={tr(KASPI_TEXT.common.yourName, language)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
              <PhoneInputKZ
                language={language}
                value={customerPhone}
                onChange={(val) => { setCustomerPhone(val); setRxError(''); }}
                required
              />
              <input
                type="text"
                value={deliveryAddress}
                onChange={(e) => { setDeliveryAddress(e.target.value); setRxError(''); }}
                placeholder={tr(PHARMACY_TEXT.deliveryAddress, language)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(PHARMACY_TEXT.uploadPrescription, language)}</span>
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Medicine Detail Modal */}
      {detailMed && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(detailMed.title, language)}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#16A34A]">{detailMed.manufacturer}</p>
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(detailMed.title, language)}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                  {tr(detailMed.formAndPack, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailMed(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
              <span className="font-mono text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(convertFromKzt(detailMed.priceKzt, currency), currency, false)}
              </span>
              <button
                type="button"
                onClick={() => {
                  addToCart(detailMed);
                  setDetailMed(null);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm"
              >
                {tr(PHARMACY_TEXT.addToCart, language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
