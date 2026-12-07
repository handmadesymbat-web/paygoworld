import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import {
  Currency,
  FoodCategoryId,
  FoodMenuItem,
  Language,
  OrderBooking,
  UserProfile,
} from '../types';
import { FOOD_CATEGORIES, FOOD_MENU_ITEMS, KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';

interface FoodCartItem {
  item: FoodMenuItem;
  quantity: number;
}

interface KaspiFoodViewProps {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}

export function KaspiFoodView({
  language,
  currency,
  user,
  onBack,
  onDone,
  onRecordOrder,
}: KaspiFoodViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<FoodCategoryId>('all');
  const [cart, setCart] = useState<FoodCartItem[]>([]);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);
  const [detailDish, setDetailDish] = useState<FoodMenuItem | null>(null);

  const normalized = searchQuery.trim().toLowerCase();
  const filteredDishes = FOOD_MENU_ITEMS.filter((dish) => {
    const matchCat = selectedCategory === 'all' || dish.category === selectedCategory;
    if (!matchCat) return false;
    if (!normalized) return true;
    return (
      dish.title.kk.toLowerCase().includes(normalized) ||
      dish.title.ru.toLowerCase().includes(normalized) ||
      dish.title.en.toLowerCase().includes(normalized) ||
      dish.restaurant.toLowerCase().includes(normalized)
    );
  });

  const addToCart = (item: FoodMenuItem) => {
    setError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.item.id === item.id);
      if (existing) {
        return prev.map((i) => (i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { item, quantity: 1 }];
    });
  };

  const updateCartQty = (id: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) => (i.item.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const getQty = (id: string) => cart.find((i) => i.item.id === id)?.quantity || 0;

  const totalKzt = cart.reduce((sum, i) => sum + i.item.priceKzt * i.quantity, 0);
  const totalInCurrency = convertFromKzt(totalKzt, currency);
  const totalUnits = cart.reduce((sum, i) => sum + i.quantity, 0);

  const handleOrder = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (cart.length === 0) {
      setError(tr(KASPI_TEXT.food.emptyCart, language));
      return;
    }
    if (!customerName.trim() || !customerPhone.trim() || !deliveryAddress.trim()) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const dishLines = cart
      .map(
        (c, idx) =>
          `${idx + 1}. ${tr(c.item.title, language)} (${c.item.restaurant}) x${c.quantity}`
      )
      .join(' | ');

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 4,
      categoryTitle: tr(KASPI_TEXT.food.title, language),
      subServiceTitle: `${tr(KASPI_TEXT.food.cartTitle, language)} (${totalUnits})`,
      provider: 'PAYGO Тағам Delivery',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: totalUnits,
      totalFormatted: formatMoney(totalInCurrency, currency, true),
      paymentMethodLabel: 'PAYGO Тағам Delivery',
      details: [
        { label: tr(KASPI_TEXT.shop.deliveryAddress, language), value: deliveryAddress.trim() },
        { label: tr(KASPI_TEXT.food.cartTitle, language), value: dishLines },
      ],
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'food',
      categoryTitle: KASPI_TEXT.food.title,
      subServiceTitle: {
        kk: cart.map((c) => `${c.item.title.kk} ×${c.quantity}`).join(', '),
        ru: cart.map((c) => `${c.item.title.ru} ×${c.quantity}`).join(', '),
        en: cart.map((c) => `${c.item.title.en} ×${c.quantity}`).join(', '),
      },
      provider: 'PAYGO Тағам Delivery',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalInCurrency,
      currency,
      paymentMethod: 'card',
      details: { Address: deliveryAddress.trim(), Items: dishLines },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order);
    setCart([]);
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
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(KASPI_TEXT.food.title, language)}
          </h1>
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
      {/* Header */}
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
          <span className="w-9 h-9 rounded-xl bg-[#EA580C] text-white flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </span>
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(KASPI_TEXT.food.title, language)}
            </h1>
            <p className="text-xs text-[#6B7280] dark:text-slate-400">
              {tr(KASPI_TEXT.food.subtitle, language)}
            </p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={tr(KASPI_TEXT.food.searchPlaceholder, language)}
          className="w-full min-h-[46px] pl-10 pr-10 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-sm text-[#1A1A1A] dark:text-slate-100"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear food search"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center text-[#6B7280]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {FOOD_CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border ${
                active
                  ? 'bg-[#EA580C] text-white border-[#EA580C]'
                  : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700'
              }`}
            >
              {tr(cat.label, language)}
            </button>
          );
        })}
      </div>

      {/* Dishes + Cart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {filteredDishes.map((dish) => {
            const qty = getQty(dish.id);
            const price = convertFromKzt(dish.priceKzt, currency);
            const fallback = !dish.image || brokenImages[dish.id];
            return (
              <article
                key={dish.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs"
              >
                <button
                  type="button"
                  onClick={() => setDetailDish(dish)}
                  className="text-left w-full cursor-pointer group"
                >
                  <div className="aspect-[4/3] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                    {!fallback ? (
                      <img
                        src={dish.image}
                        alt={tr(dish.title, language)}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((p) => ({ ...p, [dish.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-gradient-to-br from-orange-50 to-amber-100 dark:from-slate-800 dark:to-slate-900 text-[#EA580C]">
                        <UtensilsCrossed className="w-8 h-8 mb-1" />
                        <span className="text-xs font-bold">{dish.restaurant}</span>
                      </div>
                    )}
                  </div>
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#6B7280] dark:text-slate-400">
                      <span className="truncate">{dish.restaurant}</span>
                      <span className="inline-flex items-center gap-1 shrink-0">
                        <Clock className="w-3 h-3" />
                        {tr(dish.prepEta, language)}
                      </span>
                    </div>
                    <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug group-hover:text-[#EA580C] transition-colors">
                      {tr(dish.title, language)}
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-2">
                      {tr(dish.subtitle, language)}
                    </p>
                  </div>
                </button>

                <div className="px-3.5 pb-3.5 pt-2.5 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                    {formatMoney(price, currency, false)}
                  </span>
                  {qty > 0 ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => updateCartQty(dish.id, -1)}
                        aria-label="Decrease"
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                      >
                        {qty === 1 ? <Trash2 className="w-3.5 h-3.5 text-[#2563EB]" /> : <Minus className="w-3.5 h-3.5" />}
                      </button>
                      <span className="w-5 text-center font-mono text-xs font-bold tabular-nums">{qty}</span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(dish.id, 1)}
                        aria-label="Increase"
                        className="w-8 h-8 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => addToCart(dish)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs"
                    >
                      {tr(KASPI_TEXT.food.addBtn, language)}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* Food Order Cart */}
        <aside className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 lg:sticky lg:top-20 shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#EA580C]" />
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(KASPI_TEXT.food.cartTitle, language)}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#6B7280] tabular-nums">{totalUnits}</span>
          </div>

          {cart.length === 0 ? (
            <p className="py-6 text-center text-xs text-[#6B7280] dark:text-slate-400">
              {tr(KASPI_TEXT.food.emptyCart, language)}
            </p>
          ) : (
            <form onSubmit={handleOrder} className="space-y-3.5">
              {error && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 max-h-48 overflow-y-auto">
                {cart.map((c) => (
                  <div key={c.item.id} className="py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {tr(c.item.title, language)}
                      </p>
                      <p className="font-mono text-xs text-[#6B7280] tabular-nums">
                        {c.quantity} × {formatMoney(convertFromKzt(c.item.priceKzt, currency), currency, false)}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.item.id, -1)}
                        className="w-7 h-7 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQty(c.item.id, 1)}
                        className="w-7 h-7 rounded-lg border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={tr(KASPI_TEXT.common.yourName, language)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
                <PhoneInputKZ
                  language={language}
                  value={customerPhone}
                  onChange={setCustomerPhone}
                  required
                />
                <input
                  type="text"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder={tr(KASPI_TEXT.shop.deliveryAddress, language)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div className="pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-[#6B7280]">{tr(KASPI_TEXT.common.amount, language)}</span>
                <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(totalInCurrency, currency, true)}
                </span>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(KASPI_TEXT.food.orderBtn, language)}</span>
              </button>
            </form>
          )}
        </aside>
      </div>
      {/* Dish Detail Modal */}
      {detailDish && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(detailDish.title, language)}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#EA580C]">
                  {detailDish.restaurant} · {tr(detailDish.prepEta, language)}
                </p>
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(detailDish.title, language)}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-1">
                  {tr(detailDish.subtitle, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDetailDish(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
              <span className="font-mono text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(convertFromKzt(detailDish.priceKzt, currency), currency, false)}
              </span>
              <button
                type="button"
                onClick={() => {
                  addToCart(detailDish);
                  setDetailDish(null);
                }}
                className="min-h-[44px] px-5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-sm"
              >
                {tr(KASPI_TEXT.food.addBtn, language)}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
