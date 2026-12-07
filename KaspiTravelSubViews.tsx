import { FormEvent, useState } from 'react';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  Globe2,
  Heart,
  Luggage,
  Palmtree,
  Plane,
  QrCode,
  ShieldCheck,
  Smartphone,
  Star,
  Ticket,
  Train,
  Trash2,
  User as UserIcon,
  X,
} from 'lucide-react';
import { Currency, Language } from '../types';
import { tr } from '../data/kaspiData';
import { TravelCategoryId } from '../data/travelData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { PhoneInputKZ } from './PhoneInputKZ';

export interface TravelFavoriteItem {
  id: string;
  kind: 'tour' | 'flight' | 'rail' | 'destination';
  title: string;
  subtitle: string;
  priceKzt: number;
  meta: string;
  actionCategory: TravelCategoryId;
  targetCity?: string;
}

export interface TravelBookingRecord {
  id: string;
  referenceCode: string;
  type: TravelCategoryId;
  title: string;
  subtitle: string;
  routeOrCountry: string;
  travelDate: string;
  passengerName: string;
  documentInfo: string;
  details: string[];
  priceKzt: number;
  currency: Currency;
  status: 'active' | 'completed';
  qrPayload: string;
  createdAt: string;
  whatsappUrl: string;
}

export interface TravelerProfileData {
  fullNameCyrillic: string;
  latinName: string;
  iin: string;
  idCardNumber: string;
  idCardExpiry: string;
  passportNumber: string;
  passportExpiry: string;
  birthDate: string;
  phone: string;
  email: string;
  notifyFlightReminders: boolean;
  notifyPriceAlerts: boolean;
  notifyWhatsappTickets: boolean;
}

function DeterministicQrSvg({ seed }: { seed: string }) {
  const size = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const cells: { x: number; y: number }[] = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const inFinderTL = r < 7 && c < 7;
      const inFinderTR = r < 7 && c >= size - 7;
      const inFinderBL = r >= size - 7 && c < 7;
      if (inFinderTL || inFinderTR || inFinderBL) continue;
      const bit = ((hash ^ (r * 31 + c * 17)) >>> ((r + c) % 16)) & 1;
      if (bit === 1) cells.push({ x: c, y: r });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-40 h-40 mx-auto rounded-xl bg-white p-2 border border-[#E5E7EB]"
      aria-label="Digital Ticket QR"
    >
      {/* Finder patterns */}
      {[
        [0, 0],
        [size - 7, 0],
        [0, size - 7],
      ].map(([fx, fy], idx) => (
        <g key={idx}>
          <rect x={fx} y={fy} width={7} height={7} fill="#1A1A1A" rx={0.8} />
          <rect x={fx + 1} y={fy + 1} width={5} height={5} fill="#FFFFFF" rx={0.4} />
          <rect x={fx + 2} y={fy + 2} width={3} height={3} fill="#1A1A1A" rx={0.3} />
        </g>
      ))}
      {cells.map((cell, i) => (
        <rect key={i} x={cell.x} y={cell.y} width={1} height={1} fill="#1A1A1A" />
      ))}
    </svg>
  );
}

const SUB_COPY = {
  favEmptyTitle: {
    kk: 'Таңдаулы сапарлар бос',
    ru: 'В избранном пока пусто',
    en: 'No saved trips yet',
  },
  favEmptyHint: {
    kk: '«Travel» бетіндегі ыстық турларға, рейстерге немесе бағыттарға жүрекше басыңыз.',
    ru: 'Нажимайте сердечко на горячих турах, рейсах и направлениях, чтобы сохранить их здесь.',
    en: 'Tap the heart on hot tours, flights, or destinations to save them here.',
  },
  goToSearch: { kk: 'Іздеуге өту', ru: 'К поиску', en: 'Explore Travel' },
  bookNow: { kk: 'Брондау', ru: 'Оформить', en: 'Book now' },
  tripsEmptyTitle: {
    kk: 'Белсенді сапарлар жоқ',
    ru: 'Мои поездки пока пусты',
    en: 'No trips booked yet',
  },
  tripsEmptyHint: {
    kk: 'Әуе/ТЖ билетін, турды немесе eSIM пакетін сатып алған соң электронды билет осында пайда болады.',
    ru: 'После покупки авиа/ЖД билета, тура или eSIM электронный билет и QR-код появятся здесь.',
    en: 'Your flights, trains, tours and active eSIM QR passes will appear here.',
  },
  openTicket: {
    kk: 'Билет / QR-кодты ашу',
    ru: 'Открыть билет / QR-код',
    en: 'Open Ticket / QR',
  },
  profileTitle: {
    kk: 'Саяхатшы профилі және Құжаттар',
    ru: 'Профиль путешественника',
    en: 'Traveler Profile & Documents',
  },
  profileSub: {
    kk: 'Билеттерді лезде рәсімдеу үшін төлқұжат пен жеке куәлікті сақтаңыз',
    ru: 'Сохраните документы один раз для мгновенной покупки авиа и Ж/Д билетов',
    en: 'Save your ID & Passport for fast one-tap ticket checkout',
  },
  savedBadge: {
    kk: 'Саяхатшы деректері сақталды',
    ru: 'Данные путешественника сохранены',
    en: 'Traveler profile saved',
  },
};

/* ---------------- 1. FAVORITES TAB ---------------- */
export function TravelFavoritesTab({
  language,
  currency,
  favorites,
  onRemoveFavorite,
  onSelectFavorite,
  onGoToTravel,
}: {
  language: Language;
  currency: Currency;
  favorites: TravelFavoriteItem[];
  onRemoveFavorite: (id: string) => void;
  onSelectFavorite: (item: TravelFavoriteItem) => void;
  onGoToTravel: () => void;
}) {
  if (favorites.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 sm:p-10 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-[#2563EB] flex items-center justify-center mx-auto">
          <Heart className="w-8 h-8" />
        </div>
        <div className="space-y-1 max-w-sm mx-auto">
          <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(SUB_COPY.favEmptyTitle, language)}
          </h2>
          <p className="text-sm text-[#6B7280] dark:text-slate-400">
            {tr(SUB_COPY.favEmptyHint, language)}
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToTravel}
          className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
        >
          {tr(SUB_COPY.goToSearch, language)}
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {favorites.map((item) => (
        <article
          key={item.id}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 flex flex-col justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#2563EB]">
                {item.kind === 'flight' ? (
                  <Plane className="w-3.5 h-3.5" />
                ) : item.kind === 'rail' ? (
                  <Train className="w-3.5 h-3.5" />
                ) : item.kind === 'tour' ? (
                  <Palmtree className="w-3.5 h-3.5" />
                ) : (
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                )}
                <span>{item.meta}</span>
              </div>
              <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {item.title}
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-slate-400">{item.subtitle}</p>
            </div>

            <button
              type="button"
              onClick={() => onRemoveFavorite(item.id)}
              aria-label="Remove from favorites"
              className="w-9 h-9 rounded-xl text-[#2563EB] hover:bg-red-50 dark:hover:bg-red-950/30 flex items-center justify-center shrink-0"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#E5E7EB] dark:border-slate-800">
            <div className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
              {formatMoney(convertFromKzt(item.priceKzt, currency), currency, false)}
            </div>
            <button
              type="button"
              onClick={() => onSelectFavorite(item)}
              className="min-h-[40px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs"
            >
              {tr(SUB_COPY.bookNow, language)}
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}

/* ---------------- 2. MY TRIPS TAB ---------------- */
export function TravelTripsTab({
  language,
  currency,
  bookings,
  justBookedCode,
  onDismissBanner,
  onGoToTravel,
}: {
  language: Language;
  currency: Currency;
  bookings: TravelBookingRecord[];
  justBookedCode: string | null;
  onDismissBanner: () => void;
  onGoToTravel: () => void;
}) {
  const [filter, setFilter] = useState<'all' | TravelCategoryId>('all');
  const [ticketModalBooking, setTicketModalBooking] = useState<TravelBookingRecord | null>(null);

  const filtered =
    filter === 'all' ? bookings : bookings.filter((b) => b.type === filter);

  const filterChips: { id: 'all' | TravelCategoryId; label: string }[] = [
    { id: 'all', label: language === 'kk' ? 'Барлығы' : language === 'ru' ? 'Все' : 'All' },
    { id: 'avia', label: language === 'kk' ? 'Авиа' : language === 'ru' ? 'Авиа' : 'Flights' },
    { id: 'rail', label: language === 'kk' ? 'ТЖ' : language === 'ru' ? 'ЖД' : 'Rail' },
    { id: 'tours', label: language === 'kk' ? 'Турлар' : language === 'ru' ? 'Туры' : 'Tours' },
    { id: 'esim', label: 'eSIM' },
  ];

  const getTypeIcon = (type: TravelCategoryId) => {
    switch (type) {
      case 'avia':
        return <Plane className="w-5 h-5" />;
      case 'rail':
        return <Train className="w-5 h-5" />;
      case 'tours':
        return <Palmtree className="w-5 h-5" />;
      case 'esim':
        return <Smartphone className="w-5 h-5" />;
    }
  };

  return (
    <div className="space-y-4">
      {justBookedCode && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>
              {language === 'kk'
                ? `Бронь ${justBookedCode} «Менің сапарларым» бөліміне сақталды`
                : language === 'ru'
                  ? `Бронирование ${justBookedCode} добавлено в «Мои поездки»`
                  : `Booking ${justBookedCode} saved to My Trips`}
            </span>
          </div>
          <button
            type="button"
            onClick={onDismissBanner}
            aria-label="Close banner"
            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {filterChips.map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setFilter(chip.id)}
            className={`min-h-[38px] px-4 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border ${
              filter === chip.id
                ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-[#1A1A1A] dark:border-[#2563EB]'
                : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 sm:p-10 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 text-[#2563EB] flex items-center justify-center mx-auto">
            <Luggage className="w-8 h-8" />
          </div>
          <div className="space-y-1 max-w-sm mx-auto">
            <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(SUB_COPY.tripsEmptyTitle, language)}
            </h2>
            <p className="text-sm text-[#6B7280] dark:text-slate-400">
              {tr(SUB_COPY.tripsEmptyHint, language)}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToTravel}
            className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
          >
            {tr(SUB_COPY.goToSearch, language)}
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((booking) => (
            <article
              key={booking.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 space-y-3.5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                    {getTypeIcon(booking.type)}
                  </div>
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#6B7280] dark:text-slate-400">
                      <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-200">
                        {booking.referenceCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{booking.travelDate}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {booking.title}
                    </h3>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {booking.subtitle}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <div className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                    {formatMoney(convertFromKzt(booking.priceKzt, currency), currency, false)}
                  </div>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {booking.type === 'esim'
                      ? language === 'ru'
                        ? 'eSIM активна'
                        : 'eSIM Active'
                      : language === 'ru'
                        ? 'Подтверждено'
                        : 'Confirmed'}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-xs text-[#6B7280] dark:text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  <strong className="text-[#1A1A1A] dark:text-slate-100">
                    {booking.passengerName}
                  </strong>{' '}
                  · {booking.documentInfo}
                </span>
                <span>{booking.createdAt}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTicketModalBooking(booking)}
                  className="min-h-[42px] px-4 rounded-xl bg-[#1A1A1A] dark:bg-[#2563EB] hover:opacity-90 text-white font-bold text-xs flex items-center gap-2"
                >
                  <QrCode className="w-4 h-4" />
                  <span>{tr(SUB_COPY.openTicket, language)}</span>
                </button>
                <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>PAYGO.WORLD</span>
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ELECTRONIC TICKET / QR PASS MODAL */}
      {ticketModalBooking && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={ticketModalBooking.title}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="bg-[#2563EB] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Ticket className="w-5 h-5" />
                <div>
                  <p className="text-[11px] font-semibold opacity-90">PAYGO Travel E-Pass</p>
                  <p className="text-sm font-extrabold font-mono">
                    {ticketModalBooking.referenceCode}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setTicketModalBooking(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="text-center space-y-2">
                <DeterministicQrSvg seed={ticketModalBooking.qrPayload} />
                <p className="text-[11px] font-mono text-[#6B7280] dark:text-slate-400 break-all">
                  {ticketModalBooking.type === 'esim'
                    ? ticketModalBooking.qrPayload
                    : `BOARDING PASS · ${ticketModalBooking.referenceCode}`}
                </p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Маршрут / Пакет' : 'Route / Plan'}
                  </span>
                  <span className="font-extrabold text-[#1A1A1A] dark:text-slate-100 text-right">
                    {ticketModalBooking.title}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Дата' : 'Date'}
                  </span>
                  <span className="font-bold text-[#1A1A1A] dark:text-slate-100">
                    {ticketModalBooking.travelDate}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Пассажир' : 'Traveler'}
                  </span>
                  <span className="font-bold text-[#1A1A1A] dark:text-slate-100">
                    {ticketModalBooking.passengerName}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Документ' : 'Document'}
                  </span>
                  <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100">
                    {ticketModalBooking.documentInfo}
                  </span>
                </div>
                {ticketModalBooking.details.map((d, idx) => (
                  <div key={idx} className="text-[11px] text-[#6B7280] dark:text-slate-400 pt-1 border-t border-[#E5E7EB] dark:border-slate-700">
                    {d}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setTicketModalBooking(null)}
                className="w-full min-h-[44px] rounded-xl bg-[#1A1A1A] dark:bg-slate-800 text-white font-bold text-sm"
              >
                {language === 'kk' ? 'Жабу' : language === 'ru' ? 'Закрыть' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- 3. TRAVELER PROFILE TAB ---------------- */
export function TravelProfileTab({
  language,
  profile,
  onSaveProfile,
}: {
  language: Language;
  profile: TravelerProfileData;
  onSaveProfile: (next: TravelerProfileData) => void;
}) {
  const [form, setForm] = useState<TravelerProfileData>(profile);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
            <UserIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(SUB_COPY.profileTitle, language)}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-slate-400">
              {tr(SUB_COPY.profileSub, language)}
            </p>
          </div>
        </div>

        {savedNotice && (
          <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{tr(SUB_COPY.savedBadge, language)}</span>
          </div>
        )}

        {/* Saved Documents: ID Card */}
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800/70 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100">
            <CreditCard className="w-4 h-4 text-[#2563EB]" />
            <span>
              {language === 'kk'
                ? 'Жеке куәлік (ҚР бойынша ұшу және ТЖ үшін)'
                : language === 'ru'
                  ? 'Удостоверение личности (для Ж/Д и внутренних рейсов)'
                  : 'National ID Card (Domestic Flights & Rail)'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'ФИО (Кириллица)' : 'Full Name'}
              </label>
              <input
                type="text"
                value={form.fullNameCyrillic}
                onChange={(e) => setForm({ ...form, fullNameCyrillic: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'kk' ? 'ЖСН (12 сан)' : language === 'ru' ? 'ИИН (12 цифр)' : 'IIN'}
              </label>
              <input
                type="text"
                maxLength={12}
                value={form.iin}
                onChange={(e) => setForm({ ...form, iin: e.target.value.replace(/\D/g, '') })}
                placeholder="950412300412"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Номер удостоверения' : 'ID Number'}
              </label>
              <input
                type="text"
                value={form.idCardNumber}
                onChange={(e) => setForm({ ...form, idCardNumber: e.target.value })}
                placeholder="045819201"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono"
              />
            </div>
          </div>
        </div>

        {/* Saved Documents: International Passport */}
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800/70 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100">
            <Globe2 className="w-4 h-4 text-[#2563EB]" />
            <span>
              {language === 'kk'
                ? 'Халықаралық төлқұжат (Шетелдік рейстер мен турлар)'
                : language === 'ru'
                  ? 'Загранпаспорт (для международных рейсов и туров)'
                  : 'International Passport (Flights & Tours)'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Имя и фамилия (ЛАТИНИЦЕЙ)' : 'Full Name (LATIN)'}
              </label>
              <input
                type="text"
                value={form.latinName}
                onChange={(e) => setForm({ ...form, latinName: e.target.value.toUpperCase() })}
                placeholder="AIBEK NURLANOV"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Номер паспорта' : 'Passport Number'}
              </label>
              <input
                type="text"
                value={form.passportNumber}
                onChange={(e) => setForm({ ...form, passportNumber: e.target.value.toUpperCase() })}
                placeholder="N12345678"
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Дата рождения' : 'Date of Birth'}
              </label>
              <input
                type="date"
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Срок действия до' : 'Valid Until'}
              </label>
              <input
                type="date"
                value={form.passportExpiry}
                onChange={(e) => setForm({ ...form, passportExpiry: e.target.value })}
                className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Contacts */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <PhoneInputKZ
              language={language}
              label={language === 'ru' ? 'Телефон для билетов' : 'Contact Phone'}
              value={form.phone}
              onChange={(val) => setForm({ ...form, phone: val })}
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              E-mail
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
            />
          </div>
        </div>

        {/* Notification Settings */}
        <div className="pt-2 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100">
            <Bell className="w-4 h-4 text-[#2563EB]" />
            <span>
              {language === 'kk'
                ? 'Хабарлама баптаулары'
                : language === 'ru'
                  ? 'Настройки уведомлений'
                  : 'Notification Preferences'}
            </span>
          </div>

          {[
            {
              key: 'notifyFlightReminders' as const,
              label:
                language === 'ru'
                  ? 'Напоминания об онлайн-регистрации и вылете'
                  : 'Online check-in & departure reminders',
            },
            {
              key: 'notifyPriceAlerts' as const,
              label:
                language === 'ru'
                  ? 'Уведомления о скидках на горячие туры'
                  : 'Hot tour price drop alerts',
            },
            {
              key: 'notifyWhatsappTickets' as const,
              label:
                language === 'ru'
                  ? 'Дублировать маршрутные квитанции в PAYGO'
                  : 'Save digital ticket copies in PAYGO',
            },
          ].map((setting) => {
            const checked = form[setting.key];
            return (
              <label
                key={setting.key}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 cursor-pointer"
              >
                <span className="text-xs sm:text-sm font-semibold text-[#1A1A1A] dark:text-slate-200">
                  {setting.label}
                </span>
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(e) => setForm({ ...form, [setting.key]: e.target.checked })}
                  className="w-5 h-5 accent-[#2563EB] rounded"
                />
              </label>
            );
          })}
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>
            {language === 'kk'
              ? 'Құжаттар мен баптауларды сақтау'
              : language === 'ru'
                ? 'Сохранить профиль путешественника'
                : 'Save Traveler Profile'}
          </span>
        </button>
      </div>
    </form>
  );
}
