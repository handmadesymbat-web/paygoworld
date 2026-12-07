import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Compass,
  MapPin,
  Navigation,
  Search,
  Star,
  Ticket,
  X,
} from 'lucide-react';
import {
  ActiveModule,
  Currency,
  Language,
  OrderBooking,
  UserProfile,
} from '../types';
import {
  GUIDE_ITEMS,
  GuideCategoryId,
  GuideItem,
} from '../data/ecosystemExtrasData';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';

const GUIDE_COPY = {
  title: { kk: 'Қалалық Гид', ru: 'Городской Гид', en: 'City Guide' },
  subtitle: {
    kk: 'Қала афишасы, кино, концерттер, бағыттар мен көрікті орындар',
    ru: 'Афиша событий, кино, концерты, куда сходить и маршруты по городу',
    en: 'City events, cinema, concerts, curated spots & transit routes',
  },
  search: {
    kk: 'Орын немесе іс-шара іздеу...',
    ru: 'Поиск событий, кино или мест...',
    en: 'Search events, cinema or places...',
  },
  allCities: { kk: 'Барлық қалалар', ru: 'Все города', en: 'All Cities' },
  cats: {
    all: { kk: 'Барлығы', ru: 'Все', en: 'All' },
    cinema: { kk: 'Кино', ru: 'Кино', en: 'Cinema' },
    concerts: { kk: 'Концерттер', ru: 'Концерты', en: 'Concerts' },
    places: { kk: 'Қайда баруға болады', ru: 'Куда сходить', en: 'Where to Go' },
    landmarks: { kk: 'Көрікті орындар', ru: 'Достопримечательности', en: 'Landmarks' },
  },
  routeBtn: { kk: 'Бағыт', ru: 'Маршрут', en: 'Route' },
  bookBtn: { kk: 'Билет алу', ru: 'Билеты', en: 'Tickets' },
  routeModalTitle: { kk: 'Сапар маршруты', ru: 'Маршрут до места', en: 'Route & Directions' },
  openInMaps: { kk: 'PAYGO Maps-та ашу', ru: 'Открыть в PAYGO Maps', en: 'Open in PAYGO Maps' },
  ticketModalTitle: { kk: 'Билет брондау', ru: 'Бронирование билетов', en: 'Book Tickets' },
  qtyLabel: { kk: 'Билет саны', ru: 'Количество билетов', en: 'Tickets' },
  dateLabel: { kk: 'Күні', ru: 'Дата посещения', en: 'Date' },
  empty: {
    kk: 'Сұрау бойынша орындар табылмады.',
    ru: 'По вашему запросу события не найдены.',
    en: 'No events or places matched your filter.',
  },
};

interface KaspiGuideViewProps {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onDone: () => void;
  onOpenModule: (mod: ActiveModule) => void;
  onRecordOrder: (order: OrderBooking) => void;
}

export function KaspiGuideView({
  language,
  currency,
  user,
  onBack,
  onDone,
  onOpenModule,
  onRecordOrder,
}: KaspiGuideViewProps) {
  const [category, setCategory] = useState<GuideCategoryId>('all');
  const [city, setCity] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [routeItem, setRouteItem] = useState<GuideItem | null>(null);
  const [bookItem, setBookItem] = useState<GuideItem | null>(null);
  const [ticketCount, setTicketCount] = useState(2);
  const [visitDate, setVisitDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);

  const normalized = search.trim().toLowerCase();
  const filtered = GUIDE_ITEMS.filter((item) => {
    if (category !== 'all' && item.category !== category) return false;
    if (city !== 'all' && item.city !== city) return false;
    if (!normalized) return true;
    return (
      item.title.kk.toLowerCase().includes(normalized) ||
      item.title.ru.toLowerCase().includes(normalized) ||
      item.title.en.toLowerCase().includes(normalized) ||
      item.venue.toLowerCase().includes(normalized) ||
      item.address.toLowerCase().includes(normalized)
    );
  });

  const handleBookSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!bookItem || !customerName.trim() || !customerPhone.trim()) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }
    const totalKzt = bookItem.priceKzt * ticketCount;
    const totalAmount = convertFromKzt(totalKzt, currency);
    const referenceCode = `PGW-GID-${Math.floor(100000 + Math.random() * 899999)}`;
    const provider = `${bookItem.venue} (${bookItem.city})`;
    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 21,
      categoryTitle: tr(GUIDE_COPY.title, language),
      subServiceTitle: tr(bookItem.title, language),
      provider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: ticketCount,
      totalFormatted: formatMoney(totalAmount, currency, false),
      paymentMethodLabel: 'PAYGO Гид',
      details: [
        { label: 'Address', value: bookItem.address },
        { label: 'Date', value: visitDate },
        { label: 'Tickets', value: String(ticketCount) },
      ],
    });
    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'guide',
      categoryTitle: GUIDE_COPY.title,
      subServiceTitle: bookItem.title,
      provider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalAmount,
      currency,
      paymentMethod: 'card',
      details: {
        address: bookItem.address,
        date: visitDate,
        tickets: String(ticketCount),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    onRecordOrder(order);
    setBookItem(null);
    setConfirmed(order);
  };

  if (confirmed) {
    return (
      <div className="pb-24">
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
      <div className="flex flex-wrap items-center justify-between gap-3">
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
              {tr(GUIDE_COPY.title, language)}
            </h1>
            <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
              {tr(GUIDE_COPY.subtitle, language)}
            </p>
          </div>
        </div>

        <select
          value={city}
          onChange={(e) => setCity(e.target.value)}
          aria-label="City filter"
          className="min-h-[42px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold text-[#1A1A1A] dark:text-slate-100"
        >
          <option value="all">{tr(GUIDE_COPY.allCities, language)}</option>
          <option value="Алматы">Алматы</option>
          <option value="Астана">Астана</option>
          <option value="Шымкент">Шымкент</option>
        </select>
      </div>

      {/* Search & Category Tabs */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 space-y-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(GUIDE_COPY.search, language)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm text-[#1A1A1A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['all', 'cinema', 'concerts', 'places', 'landmarks'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
                    : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] dark:text-slate-300 hover:text-[#1A1A1A] dark:hover:text-white'
                }`}
              >
                {tr(GUIDE_COPY.cats[cat], language)}
              </button>
            );
          })}
        </div>
      </div>

      {/* Guide Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-10 text-center text-sm text-[#6B7280] dark:text-slate-400">
          {tr(GUIDE_COPY.empty, language)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const priceVal = convertFromKzt(item.priceKzt, currency);
            return (
              <article
                key={item.id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44 bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                    {!brokenImages[item.id] ? (
                      <img
                        src={item.image}
                        alt={tr(item.title, language)}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenImages((p) => ({ ...p, [item.id]: true }))}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-rose-500/20 to-slate-900 flex items-center justify-center">
                        <Compass className="w-10 h-10 text-[#2563EB]" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                    <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                      <p className="text-[11px] font-semibold opacity-90">
                        {tr(GUIDE_COPY.cats[item.category], language)} · {item.city} · {item.rating.toFixed(1)} ★
                      </p>
                      <h2 className="text-base font-extrabold leading-snug line-clamp-2 mt-0.5">
                        {tr(item.title, language)}
                      </h2>
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1A1A1A] dark:text-slate-200">
                        <MapPin className="w-3.5 h-3.5 text-[#2563EB]" />
                        {item.venue}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {tr(item.schedule, language)}
                      </span>
                    </div>

                    <p className="text-xs text-[#6B7280] dark:text-slate-400 leading-relaxed">
                      {tr(item.description, language)}
                    </p>

                    <div className="pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#6B7280] dark:text-slate-400 truncate">
                        {tr(item.routeSummary, language)}
                      </span>
                      <span className="font-mono font-extrabold text-sm text-[#1A1A1A] dark:text-slate-100 tabular-nums shrink-0">
                        {formatMoney(priceVal, currency, false)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="px-4 pb-4 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRouteItem(item)}
                    className="min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] dark:hover:border-slate-500 text-[#1A1A1A] dark:text-slate-100 font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{tr(GUIDE_COPY.routeBtn, language)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setBookItem(item);
                    }}
                    className="min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>{tr(GUIDE_COPY.bookBtn, language)}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Route Modal */}
      {routeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#059669]">{tr(GUIDE_COPY.routeModalTitle, language)}</p>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                  {routeItem.venue} · {routeItem.address}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setRouteItem(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {routeItem.routeStops.map((stop, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800/80 flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-3">
                    <span className="w-6 h-6 rounded-full bg-[#1A1A1A] dark:bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {idx + 1}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                        {tr(stop.title, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-0.5">
                        {tr(stop.detail, language)}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-[#059669] shrink-0 tabular-nums">
                    {stop.eta}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setRouteItem(null);
                  onOpenModule('maps');
                }}
                className="min-h-[44px] rounded-xl bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-4 h-4" />
                <span>{tr(GUIDE_COPY.openInMaps, language)}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = routeItem;
                  setRouteItem(null);
                  setBookItem(target);
                }}
                className="min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5"
              >
                <Ticket className="w-4 h-4" />
                <span>{tr(GUIDE_COPY.bookBtn, language)}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Ticket Booking Modal */}
      {bookItem && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleBookSubmit}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3.5"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-[#2563EB]">{tr(GUIDE_COPY.ticketModalTitle, language)}</p>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(bookItem.title, language)}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {bookItem.venue} · {bookItem.rating.toFixed(1)} <Star className="w-3 h-3 inline text-amber-500" />
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBookItem(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {error}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(GUIDE_COPY.dateLabel, language)}
                </label>
                <input
                  type="date"
                  value={visitDate}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(GUIDE_COPY.qtyLabel, language)}
                </label>
                <select
                  value={ticketCount}
                  onChange={(e) => setTicketCount(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-bold"
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {tr(KASPI_TEXT.common.yourName, language)} *
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>

            <div>
              <PhoneInputKZ
                language={language}
                label={`${tr(KASPI_TEXT.common.yourPhone, language)} *`}
                value={customerPhone}
                onChange={setCustomerPhone}
                required
              />
            </div>

            <div className="pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <span className="text-xs text-[#6B7280]">{tr(KASPI_TEXT.common.amount, language)}</span>
              <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(convertFromKzt(bookItem.priceKzt * ticketCount, currency), currency, false)}
              </span>
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(KASPI_TEXT.common.submitWhatsapp, language)}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
