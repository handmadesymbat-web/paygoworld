import { ChangeEvent, FormEvent, useState } from 'react';
import {
  ArrowLeft,
  CarFront,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  Package,
  Phone,
  Plus,
  Search,
  Upload,
  User as UserIcon,
  Wrench,
  X,
} from 'lucide-react';
import {
  ClassifiedCategoryId,
  ClassifiedListing,
  Currency,
  Language,
  OrderBooking,
  UserProfile,
} from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import {
  CLASSIFIED_CATEGORIES,
  CLASSIFIED_TEXT,
  KZ_CITIES,
  getDefaultClassifiedImage,
} from '../data/classifiedsData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';
export { KaspiShopView } from './KaspiShopView';
export { KaspiTravelView } from './KaspiTravelView';

function Header({
  title,
  onBack,
  backLabel,
  rightSlot,
}: {
  title: string;
  onBack: () => void;
  backLabel: string;
  rightSlot?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{backLabel}</span>
        </button>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
          {title}
        </h1>
      </div>
      {rightSlot}
    </div>
  );
}

/* 5. MARKETPLACE (МАГАЗИН) is exported from ./KaspiShopView */

/* 6. TRAVEL VIEW is exported from ./KaspiTravelView */

/* ---------------- 7. KASPI-STYLE CLASSIFIEDS & JOBS (ЖАРНАМАЛАР / ХАБАРЛАНДЫРУЛАР) ---------------- */
export function KaspiClassifiedsView({
  language,
  currency,
  user,
  ads,
  onAddAd,
  onBack,
  onDone,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  ads: ClassifiedListing[];
  onAddAd: (ad: ClassifiedListing) => void;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}) {
  const [viewMode, setViewMode] = useState<'feed' | 'dispatch'>('feed');
  const [categoryFilter, setCategoryFilter] = useState<ClassifiedCategoryId>('all');
  const [cityFilter, setCityFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [showPostModal, setShowPostModal] = useState(false);
  const [contactAd, setContactAd] = useState<ClassifiedListing | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);
  const [callbackSent, setCallbackSent] = useState(false);

  // Post Ad Modal Form
  const [adTitle, setAdTitle] = useState('');
  const [adPrice, setAdPrice] = useState('');
  const [adCategory, setAdCategory] = useState<Exclude<ClassifiedCategoryId, 'all'>>('jobs');
  const [adCity, setAdCity] = useState(user?.city || 'Алматы');
  const [adSeller, setAdSeller] = useState(user?.name || '');
  const [adPhone, setAdPhone] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [adDesc, setAdDesc] = useState('');
  const [adImage, setAdImage] = useState<string>('');
  const [adError, setAdError] = useState('');

  // Quick Dispatch state (Taxi, Delivery, Repair)
  const [serviceType, setServiceType] = useState<'taxi' | 'delivery' | 'repair'>('taxi');
  const [address, setAddress] = useState('');
  const [details, setDetails] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [dispatchError, setDispatchError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);

  const normalized = searchQuery.trim().toLowerCase();
  const filteredAds = ads.filter((ad) => {
    if (categoryFilter !== 'all' && ad.category !== categoryFilter) return false;
    if (cityFilter !== 'all' && ad.city !== cityFilter) return false;
    if (!normalized) return true;
    return (
      ad.title.kk.toLowerCase().includes(normalized) ||
      ad.title.ru.toLowerCase().includes(normalized) ||
      ad.title.en.toLowerCase().includes(normalized) ||
      ad.city.toLowerCase().includes(normalized) ||
      ad.sellerName.toLowerCase().includes(normalized)
    );
  });

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAdImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePublishAd = (e: FormEvent) => {
    e.preventDefault();
    setAdError('');
    const parsedPrice = Number(adPrice);
    if (!adTitle.trim() || !adSeller.trim() || !adPhone.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setAdError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const newAd: ClassifiedListing = {
      id: `ad-user-${Date.now()}`,
      category: adCategory,
      title: { kk: adTitle.trim(), ru: adTitle.trim(), en: adTitle.trim() },
      priceOrSalaryKzt: parsedPrice,
      pricePeriod: adCategory === 'jobs' ? { kk: '/ айына', ru: '/ в месяц', en: '/ mo' } : undefined,
      city: adCity,
      sellerName: adSeller.trim(),
      phone: adPhone.trim(),
      image: adImage || getDefaultClassifiedImage(adCategory),
      description: adDesc.trim()
        ? { kk: adDesc.trim(), ru: adDesc.trim(), en: adDesc.trim() }
        : undefined,
      isUserPosted: true,
      createdAt: language === 'kk' ? 'Жаңа ғана' : language === 'ru' ? 'Только что' : 'Just now',
    };

    onAddAd(newAd);
    setCategoryFilter('all');
    setCityFilter('all');
    setShowPostModal(false);
    setAdTitle('');
    setAdPrice('');
    setAdDesc('');
    setAdImage('');
  };

  const handleDispatchSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !address.trim()) {
      setDispatchError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const baseKzt = serviceType === 'taxi' ? 3500 : serviceType === 'delivery' ? 2500 : 12000;
    const price = convertFromKzt(baseKzt, currency);
    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const subTitle =
      serviceType === 'taxi'
        ? KASPI_TEXT.classifieds.taxi
        : serviceType === 'delivery'
          ? KASPI_TEXT.classifieds.delivery
          : KASPI_TEXT.classifieds.repair;

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 7,
      categoryTitle: tr(KASPI_TEXT.classifieds.title, language),
      subServiceTitle: tr(subTitle, language),
      provider: 'PAYGO Dispatch',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: 1,
      totalFormatted: formatMoney(price, currency, true),
      paymentMethodLabel: 'PAYGO Dispatch',
      details: [
        { label: tr(KASPI_TEXT.classifieds.pickup, language), value: address },
        { label: tr(KASPI_TEXT.classifieds.details, language), value: details },
      ],
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'classifieds',
      categoryTitle: KASPI_TEXT.classifieds.title,
      subServiceTitle: subTitle,
      provider: 'PAYGO Dispatch',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: price,
      currency,
      paymentMethod: 'card',
      details: { Address: address, Details: details },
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
        <Header title={tr(KASPI_TEXT.classifieds.title, language)} onBack={onBack} backLabel={tr(KASPI_TEXT.common.back, language)} />
        <WhatsAppReceiptCard order={confirmed} language={language} onReset={() => setConfirmed(null)} onDone={onDone} />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <Header
        title={tr(KASPI_TEXT.classifieds.title, language)}
        onBack={onBack}
        backLabel={tr(KASPI_TEXT.common.back, language)}
        rightSlot={
          <button
            type="button"
            onClick={() => setShowPostModal(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shadow-md shadow-blue-600/25 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.75] shrink-0" />
            <span>{tr(CLASSIFIED_TEXT.postAdBtn, language).replace(/^\+\s*/, '')}</span>
          </button>
        }
      />

      {/* Sub-mode switcher: Ads Feed vs Quick Taxi/Repair Dispatch */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 max-w-md">
        <button
          type="button"
          onClick={() => setViewMode('feed')}
          className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
            viewMode === 'feed'
              ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
              : 'text-[#6B7280] dark:text-slate-400'
          }`}
        >
          {tr(CLASSIFIED_TEXT.adsFeedTab, language)}
        </button>
        <button
          type="button"
          onClick={() => setViewMode('dispatch')}
          className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
            viewMode === 'dispatch'
              ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
              : 'text-[#6B7280] dark:text-slate-400'
          }`}
        >
          {tr(CLASSIFIED_TEXT.quickDispatchTab, language)}
        </button>
      </div>

      {viewMode === 'dispatch' ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'taxi' as const, label: KASPI_TEXT.classifieds.taxi, icon: CarFront },
              { id: 'delivery' as const, label: KASPI_TEXT.classifieds.delivery, icon: Package },
              { id: 'repair' as const, label: KASPI_TEXT.classifieds.repair, icon: Wrench },
            ].map((item) => {
              const Icon = item.icon;
              const active = serviceType === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setServiceType(item.id)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 min-h-[68px] ${
                    active
                      ? 'border-2 border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                      : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px] sm:text-xs font-bold text-center leading-tight">{tr(item.label, language)}</span>
                </button>
              );
            })}
          </div>

          {dispatchError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
              {dispatchError}
            </div>
          )}

          <form onSubmit={handleDispatchSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">{tr(KASPI_TEXT.classifieds.pickup, language)} *</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Abay Ave 44 → Mega Center"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">{tr(KASPI_TEXT.classifieds.details, language)}</label>
              <input
                type="text"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">{tr(KASPI_TEXT.common.yourName, language)} *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">{tr(KASPI_TEXT.common.yourPhone, language)} *</label>
                <PhoneInputKZ
                  value={customerPhone}
                  onChange={setCustomerPhone}
                  trustedContacts={user?.trustedContacts}
                  language={language}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tr(KASPI_TEXT.classifieds.requestBtn, language)}</span>
            </button>
          </form>
        </div>
      ) : (
        <>
          {/* Search + City Filter */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={tr(CLASSIFIED_TEXT.searchPlaceholder, language)}
                className="w-full min-h-[44px] pl-10 pr-8 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-sm"
              />
            </div>
            <select
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              aria-label={tr(CLASSIFIED_TEXT.fieldCity, language)}
              className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-sm font-semibold shrink-0"
            >
              <option value="all">{tr(CLASSIFIED_TEXT.allCities, language)}</option>
              {KZ_CITIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {CLASSIFIED_CATEGORIES.map((cat) => {
              const active = categoryFilter === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryFilter(cat.id)}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border ${
                    active
                      ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-[#1A1A1A] dark:border-[#2563EB]'
                      : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700'
                  }`}
                >
                  {tr(cat.label, language)}
                </button>
              );
            })}
          </div>

          {/* Classifieds Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredAds.map((ad) => {
              const displayPrice = convertFromKzt(ad.priceOrSalaryKzt, currency);
              const catObj = CLASSIFIED_CATEGORIES.find((c) => c.id === ad.category);
              const showFallback = !ad.image || brokenImages[ad.id];

              return (
                <article
                  key={ad.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="aspect-[4/3] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                      {!showFallback ? (
                        <img
                          src={ad.image}
                          alt={tr(ad.title, language)}
                          referrerPolicy="no-referrer"
                          onError={() => setBrokenImages((p) => ({ ...p, [ad.id]: true }))}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-slate-100 dark:bg-slate-800 text-[#6B7280]">
                          <UserIcon className="w-8 h-8 mb-1 text-[#2563EB]" />
                          <span className="text-xs font-bold">{ad.sellerName}</span>
                        </div>
                      )}
                    </div>

                    <div className="p-4 space-y-2">
                      <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400">
                        <span className="font-semibold text-[#2563EB]">
                          {catObj ? tr(catObj.label, language) : ad.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {ad.city}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{ad.createdAt}</span>
                      </div>

                      <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                        {tr(ad.title, language)}
                      </h2>

                      <div className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                        {formatMoney(displayPrice, currency, false)}
                        {ad.pricePeriod && (
                          <span className="text-xs font-sans font-semibold text-[#6B7280] dark:text-slate-400 ml-1">
                            {tr(ad.pricePeriod, language)}
                          </span>
                        )}
                      </div>

                      {ad.description && (
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-2">
                          {tr(ad.description, language)}
                        </p>
                      )}

                      <div className="pt-1 flex items-center justify-between text-xs text-[#6B7280] dark:text-slate-400">
                        <span className="font-semibold text-[#1A1A1A] dark:text-slate-200 truncate">
                          {ad.sellerName}
                        </span>
                        <span className="font-mono shrink-0">{ad.phone}</span>
                      </div>
                    </div>
                  </div>

                  {/* Contact action button */}
                  <div className="px-4 pb-4 pt-3 border-t border-[#E5E7EB] dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setContactAd(ad);
                        setCopiedPhone(false);
                        setCallbackSent(false);
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{tr(CLASSIFIED_TEXT.callEmployer, language)}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* + ЖАРНАМА БЕРУ MODAL */}
      {showPostModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(CLASSIFIED_TEXT.modalTitle, language)}
        >
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(CLASSIFIED_TEXT.modalTitle, language)}
              </h2>
              <button
                type="button"
                onClick={() => setShowPostModal(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handlePublishAd} className="p-5 space-y-3.5 max-h-[82vh] overflow-y-auto">
              {adError && (
                <div className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {adError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                  {tr(CLASSIFIED_TEXT.fieldTitle, language)} *
                </label>
                <input
                  type="text"
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  placeholder="Мысалы: Бухгалтер қажет / Toyota Camry 70"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                    {tr(CLASSIFIED_TEXT.fieldCategory, language)} *
                  </label>
                  <select
                    value={adCategory}
                    onChange={(e) => setAdCategory(e.target.value as Exclude<ClassifiedCategoryId, 'all'>)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                  >
                    {CLASSIFIED_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                      <option key={c.id} value={c.id}>{tr(c.label, language)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                    {tr(CLASSIFIED_TEXT.fieldPrice, language)} *
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={adPrice}
                    onChange={(e) => setAdPrice(e.target.value)}
                    placeholder="350000"
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                    {tr(CLASSIFIED_TEXT.fieldCity, language)} *
                  </label>
                  <select
                    value={adCity}
                    onChange={(e) => setAdCity(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                  >
                    {KZ_CITIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                    {tr(CLASSIFIED_TEXT.fieldPhone, language)} *
                  </label>
                  <PhoneInputKZ
                    value={adPhone}
                    onChange={setAdPhone}
                    trustedContacts={user?.trustedContacts}
                    language={language}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                  {tr(CLASSIFIED_TEXT.fieldSeller, language)} *
                </label>
                <input
                  type="text"
                  value={adSeller}
                  onChange={(e) => setAdSeller(e.target.value)}
                  placeholder="Айбек Нұрланов / ЖШС Алматы"
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                  {tr(CLASSIFIED_TEXT.fieldDesc, language)}
                </label>
                <textarea
                  rows={2}
                  value={adDesc}
                  onChange={(e) => setAdDesc(e.target.value)}
                  className="w-full p-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>

              <div>
                <label className="flex items-center justify-center gap-2 min-h-[46px] px-4 rounded-xl border border-dashed border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-bold cursor-pointer">
                  <Upload className="w-4 h-4 text-[#2563EB]" />
                  <span>{adImage ? '✓ Фото жүктелді' : tr(CLASSIFIED_TEXT.fieldPhoto, language)}</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="sr-only" />
                </label>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
              >
                {tr(CLASSIFIED_TEXT.publishBtn, language)}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* CONTACT SELLER / CALLBACK MODAL */}
      {contactAd && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={contactAd.sellerName}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#2563EB]">{contactAd.city}</p>
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                  {contactAd.sellerName}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-1">
                  {tr(contactAd.title, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactAd(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#6B7280] dark:text-slate-400">
                  {language === 'ru' ? 'Контактный телефон' : language === 'kk' ? 'Байланыс телефоны' : 'Contact Phone'}
                </p>
                <p className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                  {contactAd.phone}
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(contactAd.phone);
                    setCopiedPhone(true);
                    setTimeout(() => setCopiedPhone(false), 1800);
                  } catch {
                    setCopiedPhone(false);
                  }
                }}
                className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 shrink-0"
              >
                {copiedPhone ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>
                  {copiedPhone
                    ? language === 'ru'
                      ? 'Скопировано'
                      : 'OK'
                    : language === 'ru'
                      ? 'Копировать'
                      : language === 'kk'
                        ? 'Көшіру'
                        : 'Copy'}
                </span>
              </button>
            </div>

            {callbackSent ? (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {language === 'ru'
                    ? 'Заявка на звонок отправлена продавцу и сохранена в Сообщениях.'
                    : language === 'kk'
                      ? 'Қоңырауға өтінім жіберілді.'
                      : 'Callback request sent.'}
                </span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
                  const { url, message } = buildWhatsAppOrderPayload({
                    referenceCode,
                    categoryNumber: 7,
                    categoryTitle: tr(KASPI_TEXT.classifieds.title, language),
                    subServiceTitle: `${tr(CLASSIFIED_TEXT.callEmployer, language)}: ${contactAd.sellerName}`,
                    provider: contactAd.sellerName,
                    customerName: user?.name || 'PAYGO User',
                    customerPhone: user?.phone || contactAd.phone,
                    quantity: 1,
                    totalFormatted: formatMoney(convertFromKzt(contactAd.priceOrSalaryKzt, currency), currency, true),
                    paymentMethodLabel: 'Callback Request',
                    details: [
                      { label: tr(CLASSIFIED_TEXT.fieldTitle, language), value: tr(contactAd.title, language) },
                      { label: tr(CLASSIFIED_TEXT.fieldPhone, language), value: contactAd.phone },
                    ],
                  });
                  onRecordOrder({
                    id: `ord-${Date.now()}`,
                    referenceCode,
                    categoryId: 'classifieds',
                    categoryTitle: KASPI_TEXT.classifieds.title,
                    subServiceTitle: contactAd.title,
                    provider: contactAd.sellerName,
                    customerName: user?.name || 'PAYGO User',
                    customerPhone: user?.phone || contactAd.phone,
                    amount: convertFromKzt(contactAd.priceOrSalaryKzt, currency),
                    currency,
                    paymentMethod: 'card',
                    details: { Seller: contactAd.sellerName, Phone: contactAd.phone },
                    whatsappUrl: url,
                    whatsappMessage: message,
                    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  });
                  setCallbackSent(true);
                }}
                className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>
                  {language === 'ru'
                    ? 'Заказать обратный звонок'
                    : language === 'kk'
                      ? 'Кері қоңырау сұрау'
                      : 'Request Callback'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
