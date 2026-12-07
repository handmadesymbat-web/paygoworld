import { FormEvent, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Package,
  PlusCircle,
  Receipt,
  RefreshCw,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { Currency, Language, MarketplaceProduct, ShopCategoryId, UserProfile } from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { SHOP_CATEGORIES } from '../data/shopData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';

export type OrdersStatusTab = 'delivery' | 'delivered' | 'purchased' | 'sold';
export type ShopFulfillmentMethod = 'delivery' | 'pickup';

export interface ShopOrderItemSnapshot {
  product: MarketplaceProduct;
  quantity: number;
}

export interface ShopOrderRecord {
  id: string;
  referenceCode: string;
  items: ShopOrderItemSnapshot[];
  totalKzt: number;
  currency: Currency;
  paymentPlan: '0-0-12' | 'full';
  fulfillment: ShopFulfillmentMethod;
  destination: string;
  customerName: string;
  customerPhone: string;
  status: 'delivery' | 'delivered';
  statusStepText: string;
  createdAtDate: string;
  createdAtTime: string;
  whatsappUrl: string;
  reviewRating?: number;
  reviewText?: string;
}

export interface SellerListingRecord {
  id: string;
  title: string;
  category: ShopCategoryId;
  brand: string;
  priceKzt: number;
  description: string;
  city: string;
  sellerPhone: string;
  dispatchStatus: 'listed' | 'awaiting_shipment' | 'shipped';
  createdAtDate: string;
}

const ORDERS_COPY = {
  tabs: {
    delivery: { kk: 'Жеткізу', ru: 'Доставка', en: 'Delivery' },
    delivered: { kk: 'Берілді', ru: 'Выдан', en: 'Delivered' },
    purchased: { kk: 'Сатып алынды', ru: 'Куплено', en: 'Purchased' },
    sold: { kk: 'Сатылды', ru: 'Продано', en: 'Sold' },
  },
  justPlacedBanner: {
    kk: 'Тапсырыс сәтті рәсімделді және «Жеткізу» бөліміне қосылды.',
    ru: 'Заказ успешно оформлен и добавлен в раздел «Доставка».',
    en: 'Order placed and added to your Delivery tracking.',
  },
  emptyDelivery: {
    kk: 'Қазір жолдағы белсенді тапсырыстар жоқ.',
    ru: 'Активных заказов в доставке пока нет.',
    en: 'No active deliveries right now.',
  },
  emptyDelivered: {
    kk: 'Алынған тапсырыстар әзірге жоқ.',
    ru: 'Полученных заказов пока нет.',
    en: 'No delivered orders yet.',
  },
  emptyPurchased: {
    kk: 'Сатып алу тарихы бос. Алғашқы тауарыңызды Себеттен рәсімдеңіз.',
    ru: 'История покупок пока пуста. Оформите первый заказ в Корзине.',
    en: 'Your purchase history is empty.',
  },
  emptySold: {
    kk: 'Сатуға қойылған тауарлар жоқ. Өз тауарыңызды орналастырыңыз.',
    ru: 'У вас пока нет товаров на продаже. Разместите первый товар.',
    en: 'No seller items listed yet.',
  },
  goToCatalog: { kk: 'Каталогқа өту', ru: 'Перейти в каталог', en: 'Browse catalog' },
  statusPreparing: {
    kk: 'Жіберуге дайындалуда · Жолда',
    ru: 'Готовится к отправке · В пути',
    en: 'Preparing · In transit',
  },
  statusDelivered: {
    kk: 'Сатып алушыға берілді',
    ru: 'Выдан покупателю',
    en: 'Delivered to buyer',
  },
  confirmReceipt: {
    kk: 'Алғанымды растау',
    ru: 'Подтвердить получение',
    en: 'Confirm receipt',
  },
  leaveReview: { kk: 'Пікір қалдыру', ru: 'Оставить отзыв', en: 'Leave review' },
  buyAgain: { kk: 'Қайта сатып алу', ru: 'Купить снова', en: 'Buy again' },
  yourReview: { kk: 'Сіздің пікіріңіз:', ru: 'Ваш отзыв:', en: 'Your review:' },
  fulfillmentDelivery: { kk: 'Жеткізу:', ru: 'Доставка:', en: 'Delivery:' },
  fulfillmentPickup: { kk: 'Өзі алып кету:', ru: 'Самовывоз:', en: 'Pickup:' },
  receiptTitle: { kk: 'Чек №', ru: 'Чек №', en: 'Receipt #' },
  paidStatus: { kk: 'Төленді', ru: 'Оплачено', en: 'Paid' },
  listForSaleBtn: {
    kk: 'Тауарды сатуға қою',
    ru: 'Разместить товар на продажу',
    en: 'List item for sale',
  },
  sellerModalTitle: {
    kk: 'Жаңа тауарды сатуға қою',
    ru: 'Размещение товара на продажу',
    en: 'List item for sale',
  },
  sellerFieldTitle: { kk: 'Тауар атауы', ru: 'Название товара', en: 'Product title' },
  sellerFieldCat: { kk: 'Санат', ru: 'Категория', en: 'Category' },
  sellerFieldBrand: { kk: 'Бренд / Дүкен атауы', ru: 'Бренд / Магазин', en: 'Brand / Shop' },
  sellerFieldPrice: { kk: 'Бағасы (₸)', ru: 'Цена (₸)', en: 'Price (₸)' },
  sellerFieldCity: { kk: 'Қала', ru: 'Город отправки', en: 'City' },
  sellerFieldDesc: { kk: 'Сипаттамасы', ru: 'Описание товара', en: 'Description' },
  sellerSubmit: {
    kk: 'Сатуға жариялау',
    ru: 'Опубликовать товар',
    en: 'Publish listing',
  },
  dispatchStatuses: {
    listed: { kk: 'Витринада белсенді', ru: 'Активно на витрине', en: 'Active listing' },
    awaiting_shipment: {
      kk: 'Жөнелтуді күтуде',
      ru: 'Ожидает отправки',
      en: 'Awaiting shipment',
    },
    shipped: {
      kk: 'Сатып алушыға жіберілді',
      ru: 'Отправлено покупателю',
      en: 'Shipped to buyer',
    },
  },
  markShipped: { kk: 'Жіберілді деп белгілеу', ru: 'Отметить отправку', en: 'Mark shipped' },
  reviewModalTitle: { kk: 'Тауарға пікір қалдыру', ru: 'Оставить отзыв о заказе', en: 'Leave order review' },
  reviewCommentPlaceholder: {
    kk: 'Сапасы мен жеткізуі туралы әсеріңізбен бөлісіңіз...',
    ru: 'Поделитесь впечатлениями о качестве товара и доставке...',
    en: 'Share your feedback on product quality and delivery...',
  },
  reviewSubmit: { kk: 'Пікірді сақтау', ru: 'Отправить отзыв', en: 'Submit review' },
};

export function KaspiShopOrdersView({
  language,
  currency,
  user,
  orders,
  sellerListings,
  activeStatusTab,
  onChangeStatusTab,
  justPlacedCode,
  onDismissBanner,
  onConfirmReceipt,
  onSaveReview,
  onBuyAgain,
  onAddSellerListing,
  onCycleSellerDispatch,
  onRemoveSellerListing,
  onGoToCatalog,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  orders: ShopOrderRecord[];
  sellerListings: SellerListingRecord[];
  activeStatusTab: OrdersStatusTab;
  onChangeStatusTab: (tab: OrdersStatusTab) => void;
  justPlacedCode: string | null;
  onDismissBanner: () => void;
  onConfirmReceipt: (orderId: string) => void;
  onSaveReview: (orderId: string, rating: number, text: string) => void;
  onBuyAgain: (items: ShopOrderItemSnapshot[]) => void;
  onAddSellerListing: (listing: SellerListingRecord) => void;
  onCycleSellerDispatch: (listingId: string) => void;
  onRemoveSellerListing: (listingId: string) => void;
  onGoToCatalog: () => void;
}) {
  // Review Modal state
  const [reviewTargetOrderId, setReviewTargetOrderId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  // Seller Listing Modal state
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [sellTitle, setSellTitle] = useState('');
  const [sellCategory, setSellCategory] = useState<ShopCategoryId>('electronics');
  const [sellBrand, setSellBrand] = useState(user?.name || 'PAYGO Seller');
  const [sellPrice, setSellPrice] = useState('');
  const [sellCity, setSellCity] = useState(user?.city || 'Алматы');
  const [sellPhone, setSellPhone] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [sellDesc, setSellDesc] = useState('');
  const [sellError, setSellError] = useState('');

  const deliveryOrders = orders.filter((o) => o.status === 'delivery');
  const deliveredOrders = orders.filter((o) => o.status === 'delivered');

  const tabs: { id: OrdersStatusTab; label: string; count: number }[] = [
    { id: 'delivery', label: tr(ORDERS_COPY.tabs.delivery, language), count: deliveryOrders.length },
    { id: 'delivered', label: tr(ORDERS_COPY.tabs.delivered, language), count: deliveredOrders.length },
    { id: 'purchased', label: tr(ORDERS_COPY.tabs.purchased, language), count: orders.length },
    { id: 'sold', label: tr(ORDERS_COPY.tabs.sold, language), count: sellerListings.length },
  ];

  const handleReviewSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!reviewTargetOrderId) return;
    onSaveReview(reviewTargetOrderId, reviewRating, reviewText.trim());
    setReviewTargetOrderId(null);
    setReviewRating(5);
    setReviewText('');
  };

  const handleCreateSellerListing = (e: FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(sellPrice);
    if (!sellTitle.trim() || !sellBrand.trim() || !sellPhone.trim() || !Number.isFinite(numericPrice) || numericPrice <= 0) {
      setSellError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const listing: SellerListingRecord = {
      id: `sell-${Date.now()}`,
      title: sellTitle.trim(),
      category: sellCategory,
      brand: sellBrand.trim(),
      priceKzt: Math.round(numericPrice),
      description: sellDesc.trim(),
      city: sellCity.trim() || 'Алматы',
      sellerPhone: sellPhone.trim(),
      dispatchStatus: 'listed',
      createdAtDate: new Date().toLocaleDateString(),
    };

    const catObj = SHOP_CATEGORIES.find((c) => c.id === sellCategory);
    buildWhatsAppOrderPayload({
      referenceCode: `SELL-${Math.floor(10000 + Math.random() * 89999)}`,
      categoryNumber: 5,
      categoryTitle: tr(ORDERS_COPY.sellerModalTitle, language),
      subServiceTitle: listing.title,
      provider: listing.brand,
      customerName: user?.name || listing.brand,
      customerPhone: listing.sellerPhone,
      quantity: 1,
      totalFormatted: formatMoney(convertFromKzt(listing.priceKzt, currency), currency, true),
      paymentMethodLabel: 'PAYGO Seller Cabinet',
      details: [
        { label: tr(ORDERS_COPY.sellerFieldCat, language), value: catObj ? tr(catObj.title, language) : sellCategory },
        { label: tr(ORDERS_COPY.sellerFieldCity, language), value: listing.city },
      ],
    });

    onAddSellerListing(listing);
    setSellTitle('');
    setSellPrice('');
    setSellDesc('');
    setSellError('');
    setShowSellerModal(false);
  };

  const renderOrderCard = (order: ShopOrderRecord, viewMode: 'delivery' | 'delivered' | 'purchased') => {
    const convertedTotal = convertFromKzt(order.totalKzt, currency);
    return (
      <article
        key={order.id}
        className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400">
            <Receipt className="w-4 h-4 text-[#2563EB]" />
            <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100">
              {tr(ORDERS_COPY.receiptTitle, language)} {order.referenceCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {order.createdAtDate}, {order.createdAtTime}
            </span>
          </div>

          <span
            className={`text-xs font-bold inline-flex items-center gap-1.5 ${
              order.status === 'delivered'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-amber-600 dark:text-amber-400'
            }`}
          >
            {order.status === 'delivered' ? (
              <CheckCircle2 className="w-3.5 h-3.5" />
            ) : (
              <Truck className="w-3.5 h-3.5" />
            )}
            <span>
              {order.status === 'delivered'
                ? tr(ORDERS_COPY.statusDelivered, language)
                : tr(ORDERS_COPY.statusPreparing, language)}
            </span>
          </span>
        </div>

        {/* Items summary */}
        <div className="space-y-2">
          {order.items.map(({ product, quantity }) => (
            <div key={product.id} className="flex items-center justify-between gap-3 text-sm">
              <div className="min-w-0">
                <p className="font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                  {tr(product.title, language)}
                </p>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {product.brand} · {quantity} шт.
                </p>
              </div>
              <span className="font-mono text-xs sm:text-sm font-bold text-[#1A1A1A] dark:text-slate-200 tabular-nums shrink-0">
                {formatMoney(convertFromKzt(product.priceKzt * quantity, currency), currency, false)}
              </span>
            </div>
          ))}
        </div>

        {/* Destination & Total */}
        <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-1.5 text-[#1A1A1A] dark:text-slate-200 min-w-0">
            <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span className="font-bold shrink-0">
              {order.fulfillment === 'pickup'
                ? tr(ORDERS_COPY.fulfillmentPickup, language)
                : tr(ORDERS_COPY.fulfillmentDelivery, language)}
            </span>
            <span className="truncate text-[#6B7280] dark:text-slate-300">{order.destination}</span>
          </div>
          <div className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums shrink-0">
            {formatMoney(convertedTotal, currency, false)}
          </div>
        </div>

        {/* Posted Review Display */}
        {order.reviewRating && (
          <div className="p-3 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#1A1A1A] dark:text-slate-100">
              <span>{tr(ORDERS_COPY.yourReview, language)}</span>
              <span className="inline-flex items-center gap-0.5 text-amber-500">
                {Array.from({ length: order.reviewRating }).map((_, idx) => (
                  <Star key={idx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </span>
            </div>
            {order.reviewText && (
              <p className="text-xs text-[#6B7280] dark:text-slate-300">{order.reviewText}</p>
            )}
          </div>
        )}

        {/* Action Buttons per Status Tab */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {viewMode === 'delivery' && order.status === 'delivery' && (
            <button
              type="button"
              onClick={() => onConfirmReceipt(order.id)}
              className="min-h-[40px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>{tr(ORDERS_COPY.confirmReceipt, language)}</span>
            </button>
          )}

          {viewMode === 'delivered' && (
            <>
              <button
                type="button"
                onClick={() => {
                  setReviewTargetOrderId(order.id);
                  setReviewRating(order.reviewRating || 5);
                  setReviewText(order.reviewText || '');
                }}
                className="min-h-[40px] px-4 rounded-xl bg-[#1A1A1A] dark:bg-slate-800 hover:bg-black text-white font-bold text-xs flex items-center gap-1.5"
              >
                <Star className="w-3.5 h-3.5 text-amber-400" />
                <span>{tr(ORDERS_COPY.leaveReview, language)}</span>
              </button>
              <button
                type="button"
                onClick={() => onBuyAgain(order.items)}
                className="min-h-[40px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1.5"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>{tr(ORDERS_COPY.buyAgain, language)}</span>
              </button>
            </>
          )}

          {viewMode === 'purchased' && (
            <button
              type="button"
              onClick={() => onBuyAgain(order.items)}
              className="min-h-[40px] px-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] text-[#1A1A1A] dark:text-slate-100 font-bold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{tr(ORDERS_COPY.buyAgain, language)}</span>
            </button>
          )}

          <span className="min-h-[40px] px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/35 text-[#16A34A] font-bold text-xs flex items-center gap-1.5 ml-auto">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{tr(ORDERS_COPY.paidStatus, language)}</span>
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-4">
      {/* Status Tabs Header */}
      <div className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#E5E7EB]/60 dark:bg-slate-800">
        {tabs.map((tab) => {
          const active = activeStatusTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeStatusTab(tab.id)}
              className={`min-h-[42px] px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
              }`}
            >
              <span className="truncate">{tab.label}</span>
              {tab.count > 0 && (
                <span className="text-[11px] font-mono tabular-nums opacity-80">({tab.count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Just placed notification banner */}
      {justPlacedCode && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              {tr(ORDERS_COPY.justPlacedBanner, language)} ({justPlacedCode})
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label="Close notice"
            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAB 1: ДОСТАВКА */}
      {activeStatusTab === 'delivery' && (
        deliveryOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-3">
            <Truck className="w-10 h-10 text-[#9CA3AF] mx-auto" />
            <p className="text-sm text-[#6B7280] dark:text-slate-400">
              {tr(ORDERS_COPY.emptyDelivery, language)}
            </p>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="min-h-[42px] px-5 rounded-xl bg-[#2563EB] text-white font-bold text-xs"
            >
              {tr(ORDERS_COPY.goToCatalog, language)}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveryOrders.map((ord) => renderOrderCard(ord, 'delivery'))}
          </div>
        )
      )}

      {/* TAB 2: ВЫДАН */}
      {activeStatusTab === 'delivered' && (
        deliveredOrders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-3">
            <Package className="w-10 h-10 text-[#9CA3AF] mx-auto" />
            <p className="text-sm text-[#6B7280] dark:text-slate-400">
              {tr(ORDERS_COPY.emptyDelivered, language)}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {deliveredOrders.map((ord) => renderOrderCard(ord, 'delivered'))}
          </div>
        )
      )}

      {/* TAB 3: КУПЛЕНО */}
      {activeStatusTab === 'purchased' && (
        orders.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-3">
            <ShoppingBag className="w-10 h-10 text-[#9CA3AF] mx-auto" />
            <p className="text-sm text-[#6B7280] dark:text-slate-400">
              {tr(ORDERS_COPY.emptyPurchased, language)}
            </p>
            <button
              type="button"
              onClick={onGoToCatalog}
              className="min-h-[42px] px-5 rounded-xl bg-[#2563EB] text-white font-bold text-xs"
            >
              {tr(ORDERS_COPY.goToCatalog, language)}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => renderOrderCard(ord, 'purchased'))}
          </div>
        )
      )}

      {/* TAB 4: ПРОДАНО (SELLER CABINET) */}
      {activeStatusTab === 'sold' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                <Store className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {language === 'kk'
                    ? 'Сатушы кабинеті'
                    : language === 'ru'
                      ? 'Кабинет продавца PAYGO'
                      : 'PAYGO Seller Cabinet'}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {language === 'kk'
                    ? 'Тауарларыңызды витринаға қосып, жөнелту мәртебесін бақылаңыз'
                    : language === 'ru'
                      ? 'Управляйте продажами и статусами отправки ваших товаров'
                      : 'Manage your listings and shipment statuses'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowSellerModal(true)}
              className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm flex items-center gap-2 shrink-0"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{tr(ORDERS_COPY.listForSaleBtn, language)}</span>
            </button>
          </div>

          {sellerListings.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-2">
              <p className="text-sm text-[#6B7280] dark:text-slate-400">
                {tr(ORDERS_COPY.emptySold, language)}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sellerListings.map((item) => {
                const catObj = SHOP_CATEGORIES.find((c) => c.id === item.category);
                return (
                  <article
                    key={item.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 space-y-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280] dark:text-slate-400">
                          <span>{catObj ? tr(catObj.title, language) : item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.city}</span>
                          <span aria-hidden="true">·</span>
                          <span>{item.createdAtDate}</span>
                        </div>
                        <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                          {item.title}
                        </h3>
                        {item.description && (
                          <p className="text-xs text-[#6B7280] dark:text-slate-400">
                            {item.description}
                          </p>
                        )}
                      </div>
                      <div className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums shrink-0">
                        {formatMoney(convertFromKzt(item.priceKzt, currency), currency, false)}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                      <span
                        className={`text-xs font-bold inline-flex items-center gap-1.5 ${
                          item.dispatchStatus === 'shipped'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : item.dispatchStatus === 'awaiting_shipment'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-blue-600 dark:text-blue-400'
                        }`}
                      >
                        <Truck className="w-3.5 h-3.5" />
                        <span>{tr(ORDERS_COPY.dispatchStatuses[item.dispatchStatus], language)}</span>
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onCycleSellerDispatch(item.id)}
                          className="min-h-[38px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] text-[#1A1A1A] dark:text-slate-100 font-bold text-xs"
                        >
                          {tr(ORDERS_COPY.markShipped, language)}
                        </button>
                        <button
                          type="button"
                          onClick={() => onRemoveSellerListing(item.id)}
                          aria-label="Delete listing"
                          className="min-h-[38px] min-w-[38px] rounded-xl text-[#6B7280] hover:text-[#2563EB] hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewTargetOrderId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(ORDERS_COPY.reviewModalTitle, language)}
        >
          <form
            onSubmit={handleReviewSubmit}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(ORDERS_COPY.reviewModalTitle, language)}
              </h3>
              <button
                type="button"
                onClick={() => setReviewTargetOrderId(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  aria-label={`${star} stars`}
                  className="p-1.5"
                >
                  <Star
                    className={`w-8 h-8 ${
                      star <= reviewRating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }`}
                  />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder={tr(ORDERS_COPY.reviewCommentPlaceholder, language)}
              className="w-full p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
            />

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(ORDERS_COPY.reviewSubmit, language)}
            </button>
          </form>
        </div>
      )}

      {/* SELLER LISTING MODAL */}
      {showSellerModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(ORDERS_COPY.sellerModalTitle, language)}
        >
          <form
            onSubmit={handleCreateSellerListing}
            className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 space-y-4 shadow-2xl max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(ORDERS_COPY.sellerModalTitle, language)}
              </h3>
              <button
                type="button"
                onClick={() => setShowSellerModal(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {sellError && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                {sellError}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {tr(ORDERS_COPY.sellerFieldTitle, language)} *
              </label>
              <input
                type="text"
                value={sellTitle}
                onChange={(e) => {
                  setSellTitle(e.target.value);
                  setSellError('');
                }}
                placeholder="iPhone 15 Pro 256GB / Кофемашина..."
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(ORDERS_COPY.sellerFieldCat, language)} *
                </label>
                <select
                  value={sellCategory}
                  onChange={(e) => setSellCategory(e.target.value as ShopCategoryId)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                >
                  {SHOP_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {tr(cat.title, language)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(ORDERS_COPY.sellerFieldPrice, language)} *
                </label>
                <input
                  type="number"
                  min="1"
                  value={sellPrice}
                  onChange={(e) => {
                    setSellPrice(e.target.value);
                    setSellError('');
                  }}
                  placeholder="45000"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono font-bold tabular-nums"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(ORDERS_COPY.sellerFieldBrand, language)} *
                </label>
                <input
                  type="text"
                  value={sellBrand}
                  onChange={(e) => {
                    setSellBrand(e.target.value);
                    setSellError('');
                  }}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(ORDERS_COPY.sellerFieldCity, language)}
                </label>
                <input
                  type="text"
                  value={sellCity}
                  onChange={(e) => setSellCity(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {tr(KASPI_TEXT.common.yourPhone, language)} *
              </label>
              <PhoneInputKZ
                value={sellPhone}
                onChange={(val) => {
                  setSellPhone(val);
                  setSellError('');
                }}
                trustedContacts={user?.trustedContacts}
                language={language}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {tr(ORDERS_COPY.sellerFieldDesc, language)}
              </label>
              <textarea
                rows={2}
                value={sellDesc}
                onChange={(e) => setSellDesc(e.target.value)}
                className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(ORDERS_COPY.sellerSubmit, language)}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
