import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  Compass,
  Globe2,
  Heart,
  Luggage,
  Palmtree,
  Plane,
  ShieldCheck,
  Smartphone,
  Star,
  Train,
  User as UserIcon,
  Wifi,
  X,
} from 'lucide-react';
import { Currency, Language, OrderBooking, UserProfile } from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import {
  AVIA_AIRPORTS,
  buildFlightSearchOptions,
  buildTrainSearchOptions,
  ESIM_COUNTRIES,
  ESIM_DATA_PLANS,
  ESIM_DURATIONS,
  HOT_TOURS,
  RAIL_STATIONS,
  RECOMMENDED_DESTINATIONS,
  TOUR_DEPARTURE_CITIES,
  TOUR_RESORTS,
  TravelCategoryId,
  TravelFlightOption,
  TravelHotTour,
  TravelRailOption,
  TravelRecommendation,
} from '../data/travelData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import {
  TravelBookingRecord,
  TravelerProfileData,
  TravelFavoriteItem,
  TravelFavoritesTab,
  TravelProfileTab,
  TravelTripsTab,
} from './KaspiTravelSubViews';

type TravelBottomTab = 'home' | 'favorites' | 'trips' | 'profile';

interface PendingCheckoutItem {
  type: TravelCategoryId;
  title: string;
  subtitle: string;
  routeOrCountry: string;
  travelDate: string;
  priceKzt: number;
  details: string[];
  qrPayloadPrefix: string;
}

function loadTravelJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const TRAVEL_COPY = {
  title: { kk: 'PAYGO Travel', ru: 'Travel', en: 'Travel' },
  tabs: {
    home: { kk: 'Travel', ru: 'Travel', en: 'Travel' },
    favorites: { kk: 'Таңдаулы', ru: 'Избранное', en: 'Favorites' },
    trips: { kk: 'Сапарларым', ru: 'Мои поездки', en: 'My Trips' },
    profile: { kk: 'Профиль', ru: 'Профиль', en: 'Profile' },
  },
  cats: {
    avia: {
      title: { kk: 'АВИА', ru: 'АВИА', en: 'FLIGHTS' },
      sub: { kk: 'Әуе билеттері', ru: 'Авиабилеты', en: 'Air tickets' },
    },
    rail: {
      title: { kk: 'ТЖ', ru: 'ЖД', en: 'RAIL' },
      sub: { kk: 'Пойыз билеттері', ru: 'Ж/Д билеты', en: 'Train tickets' },
    },
    tours: {
      title: { kk: 'ТУРЛАР', ru: 'ТУРЫ', en: 'TOURS' },
      sub: { kk: 'Пакеттік турлар', ru: 'Пакетные туры', en: 'Package tours' },
    },
    esim: {
      title: { kk: 'eSIM', ru: 'eSIM', en: 'eSIM' },
      sub: { kk: 'Саяхат интернеті', ru: 'Интернет в роуминге', en: 'Travel data' },
    },
  },
  hotToursHeading: { kk: 'Ыстық турлар', ru: 'Горячие туры', en: 'Hot Tours' },
  recsHeading: { kk: 'Ұсыныстар', ru: 'Рекомендации', en: 'Recommended' },
  findFlights: { kk: 'Билет іздеу', ru: 'Найти билеты', en: 'Find Flights' },
  findTrains: { kk: 'Пойыз іздеу', ru: 'Найти поезда', en: 'Find Trains' },
  findTours: { kk: 'Тур іздеу', ru: 'Найти туры', en: 'Find Tours' },
  buyEsim: { kk: 'eSIM сатып алу', ru: 'Купить eSIM', en: 'Buy eSIM' },
  detailsBtn: { kk: 'Толығырақ', ru: 'Подробнее', en: 'Details' },
  bookBtn: { kk: 'Брондау', ru: 'Забронировать', en: 'Book Now' },
  fromLabel: { kk: 'Қайдан', ru: 'Откуда', en: 'From' },
  toLabel: { kk: 'Қайда', ru: 'Куда', en: 'To' },
  departDateLabel: { kk: 'Ұшу күні', ru: 'Дата вылета', en: 'Departure' },
  returnDateLabel: { kk: 'Қайту (міндетті емес)', ru: 'Обратно (необяз.)', en: 'Return (opt.)' },
  passengersLabel: { kk: 'Жолаушылар', ru: 'Пассажиры', en: 'Passengers' },
  stationFrom: { kk: 'Жөнелту станциясы', ru: 'Станция отправления', en: 'Departure Station' },
  stationTo: { kk: 'Бару станциясы', ru: 'Станция назначения', en: 'Arrival Station' },
  railDateLabel: { kk: 'Сапар күні', ru: 'Дата поездки', en: 'Travel Date' },
  tourDepartureLabel: { kk: 'Ұшу қаласы', ru: 'Город вылета', en: 'Departure City' },
  tourResortLabel: { kk: 'Ел / Курорт', ru: 'Страна / курорт', en: 'Country / Resort' },
  tourNightsLabel: { kk: 'Түн саны', ru: 'Количество ночей', en: 'Nights' },
  touristsLabel: { kk: 'Туристер', ru: 'Туристы', en: 'Tourists' },
  esimCountryLabel: { kk: 'Ел немесе аймақ', ru: 'Страна или регион', en: 'Country / Region' },
  esimDataLabel: { kk: 'ГБ көлемі', ru: 'Объем ГБ', en: 'Data Volume' },
  esimDaysLabel: { kk: 'Жарамдылық мерзімі', ru: 'Срок действия', en: 'Validity' },
};

export function KaspiTravelView({
  language,
  currency,
  user,
  onBack,
  onDone: _onDone,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}) {
  const [bottomTab, setBottomTab] = useState<TravelBottomTab>('home');
  const [activeCat, setActiveCat] = useState<TravelCategoryId>('avia');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  // Persistent Favorites, Bookings, Traveler Profile
  const [favorites, setFavorites] = useState<TravelFavoriteItem[]>(() =>
    loadTravelJson<TravelFavoriteItem[]>('paygo_travel_favorites', [])
  );
  const [bookings, setBookings] = useState<TravelBookingRecord[]>(() =>
    loadTravelJson<TravelBookingRecord[]>('paygo_travel_bookings', [])
  );
  const [travelerProfile, setTravelerProfile] = useState<TravelerProfileData>(() =>
    loadTravelJson<TravelerProfileData>('paygo_travel_profile', {
      fullNameCyrillic: user?.name || 'Айбек Нұрланов',
      latinName: 'AIBEK NURLANOV',
      iin: user?.iin || '950412300412',
      idCardNumber: '045819201',
      idCardExpiry: '2031-05-20',
      passportNumber: 'N12489302',
      passportExpiry: '2032-08-14',
      birthDate: '1995-04-12',
      phone: user?.phone ? formatKzPhone(user.phone) : '',
      email: user?.email || 'aibek@paygo.world',
      notifyFlightReminders: true,
      notifyPriceAlerts: true,
      notifyWhatsappTickets: true,
    })
  );

  useEffect(() => {
    try {
      localStorage.setItem('paygo_travel_favorites', JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_travel_bookings', JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_travel_profile', JSON.stringify(travelerProfile));
    } catch {
      // ignore
    }
  }, [travelerProfile]);

  // 1. AVIA search state
  const [flightFrom, setFlightFrom] = useState('Алматы (ALA)');
  const [flightTo, setFlightTo] = useState('Астана (NQZ)');
  const [flightDate, setFlightDate] = useState(() =>
    new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  );
  const [flightReturnDate, setFlightReturnDate] = useState('');
  const [flightPassengers, setFlightPassengers] = useState(1);
  const [flightResults, setFlightResults] = useState<TravelFlightOption[] | null>(null);

  // 2. RAIL search state
  const [railFrom, setRailFrom] = useState('Алматы-2');
  const [railTo, setRailTo] = useState('Астана Нұрлы Жол');
  const [railDate, setRailDate] = useState(() =>
    new Date(Date.now() + 3 * 86400000).toISOString().split('T')[0]
  );
  const [railResults, setRailResults] = useState<TravelRailOption[] | null>(null);

  // 3. TOURS search state
  const [tourFromCity, setTourFromCity] = useState('Алматы');
  const [tourResort, setTourResort] = useState('Турция · Анталья');
  const [tourNights, setTourNights] = useState(7);
  const [tourists, setTourists] = useState(2);
  const [tourResults, setTourResults] = useState<TravelHotTour[] | null>(null);

  // 4. eSIM config state
  const [esimCountryId, setEsimCountryId] = useState('tr');
  const [esimGb, setEsimGb] = useState(5);
  const [esimDays, setEsimDays] = useState(15);

  // Modals: Destination Details & Booking Confirmation Checkout
  const [recDetail, setRecDetail] = useState<TravelRecommendation | null>(null);
  const [pendingCheckout, setPendingCheckout] = useState<PendingCheckoutItem | null>(null);
  const [checkoutPassenger, setCheckoutPassenger] = useState(travelerProfile.fullNameCyrillic);
  const [checkoutDoc, setCheckoutDoc] = useState(travelerProfile.passportNumber);
  const [checkoutPhone, setCheckoutPhone] = useState(travelerProfile.phone);
  const [justBookedCode, setJustBookedCode] = useState<string | null>(null);

  const selectedEsimCountry =
    ESIM_COUNTRIES.find((c) => c.id === esimCountryId) || ESIM_COUNTRIES[0];
  const selectedEsimPlan =
    ESIM_DATA_PLANS.find((p) => p.gb === esimGb) || ESIM_DATA_PLANS[2];
  const selectedEsimDuration =
    ESIM_DURATIONS.find((d) => d.days === esimDays) || ESIM_DURATIONS[1];

  const computedEsimPriceKzt = useMemo(
    () =>
      Math.round(
        (selectedEsimCountry.basePricePerGbKzt *
          selectedEsimPlan.multiplier *
          selectedEsimDuration.factor) /
          100
      ) * 100,
    [selectedEsimCountry, selectedEsimDuration, selectedEsimPlan]
  );

  const isFavorite = (id: string) => favorites.some((f) => f.id === id);

  const toggleFavorite = (item: TravelFavoriteItem) => {
    setFavorites((prev) =>
      prev.some((f) => f.id === item.id) ? prev.filter((f) => f.id !== item.id) : [item, ...prev]
    );
  };

  const openCheckoutModal = (item: PendingCheckoutItem) => {
    setPendingCheckout(item);
    setCheckoutPassenger(
      item.type === 'avia' || item.type === 'tours'
        ? travelerProfile.latinName || travelerProfile.fullNameCyrillic
        : travelerProfile.fullNameCyrillic
    );
    setCheckoutDoc(
      item.type === 'avia' || item.type === 'tours' || item.type === 'esim'
        ? travelerProfile.passportNumber || travelerProfile.idCardNumber
        : travelerProfile.idCardNumber || travelerProfile.iin
    );
    setCheckoutPhone(
      travelerProfile.phone || (user?.phone ? formatKzPhone(user.phone) : '')
    );
  };

  const handleConfirmBooking = (e: FormEvent) => {
    e.preventDefault();
    if (!pendingCheckout || !checkoutPassenger.trim() || !checkoutPhone.trim()) return;

    const referenceCode = `TRV-${Math.floor(100000 + Math.random() * 899999)}`;
    const convertedPrice = convertFromKzt(pendingCheckout.priceKzt, currency);
    const qrPayload =
      pendingCheckout.type === 'esim'
        ? `LPA:1$travel.paygo.world$${referenceCode}`
        : `PAYGO-TRAVEL:${referenceCode}:${pendingCheckout.routeOrCountry}:${pendingCheckout.travelDate}`;

    const catTitleMap: Record<TravelCategoryId, string> = {
      avia: tr(TRAVEL_COPY.cats.avia.sub, language),
      rail: tr(TRAVEL_COPY.cats.rail.sub, language),
      tours: tr(TRAVEL_COPY.cats.tours.sub, language),
      esim: 'Travel eSIM',
    };

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 6,
      categoryTitle: 'PAYGO Travel',
      subServiceTitle: `${catTitleMap[pendingCheckout.type]} — ${pendingCheckout.title}`,
      provider: 'PAYGO Travel Desk',
      customerName: checkoutPassenger.trim(),
      customerPhone: checkoutPhone.trim(),
      quantity: 1,
      totalFormatted: formatMoney(convertedPrice, currency, true),
      paymentMethodLabel: 'PAYGO Travel Direct',
      details: [
        { label: language === 'ru' ? 'Маршрут / Пакет' : 'Route / Package', value: pendingCheckout.routeOrCountry },
        { label: language === 'ru' ? 'Дата' : 'Date', value: pendingCheckout.travelDate },
        { label: language === 'ru' ? 'Документ' : 'Document', value: checkoutDoc.trim() || '—' },
      ],
    });

    const newBooking: TravelBookingRecord = {
      id: `trv-bk-${Date.now()}`,
      referenceCode,
      type: pendingCheckout.type,
      title: pendingCheckout.title,
      subtitle: pendingCheckout.subtitle,
      routeOrCountry: pendingCheckout.routeOrCountry,
      travelDate: pendingCheckout.travelDate,
      passengerName: checkoutPassenger.trim(),
      documentInfo: checkoutDoc.trim() || travelerProfile.iin,
      details: pendingCheckout.details,
      priceKzt: pendingCheckout.priceKzt,
      currency,
      status: 'active',
      qrPayload,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      whatsappUrl: url,
    };

    const orderRecord: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'travel',
      categoryTitle: KASPI_TEXT.travel.title,
      subServiceTitle: {
        kk: pendingCheckout.title,
        ru: pendingCheckout.title,
        en: pendingCheckout.title,
      },
      provider: 'PAYGO Travel',
      customerName: checkoutPassenger.trim(),
      customerPhone: checkoutPhone.trim(),
      amount: convertedPrice,
      currency,
      paymentMethod: 'card',
      details: {
        Route: pendingCheckout.routeOrCountry,
        Date: pendingCheckout.travelDate,
        Document: checkoutDoc.trim(),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: newBooking.createdAt,
    };

    setBookings((prev) => [newBooking, ...prev]);
    onRecordOrder(orderRecord);
    setPendingCheckout(null);
    setJustBookedCode(referenceCode);
    setBottomTab('trips');
  };

  const handleSearchFlights = (e: FormEvent) => {
    e.preventDefault();
    const list = buildFlightSearchOptions(
      flightFrom,
      flightTo,
      flightReturnDate ? `${flightDate} ↔ ${flightReturnDate}` : flightDate,
      flightPassengers
    );
    setFlightResults(list);
  };

  const handleSearchTrains = (e: FormEvent) => {
    e.preventDefault();
    setRailResults(buildTrainSearchOptions(railFrom, railTo, railDate));
  };

  const handleSearchTours = (e: FormEvent) => {
    e.preventDefault();
    const resortKeyword = tourResort.split('·')[1]?.trim().toLowerCase() || '';
    const matching = HOT_TOURS.filter(
      (t) =>
        t.destination.ru.toLowerCase().includes(resortKeyword) ||
        t.destination.kk.toLowerCase().includes(resortKeyword) ||
        t.title.ru.toLowerCase().includes(resortKeyword)
    );
    const list = matching.length > 0 ? matching : HOT_TOURS;
    setTourResults(
      list.map((t) => ({
        ...t,
        departureCity: tourFromCity,
        nights: tourNights,
        priceKzt: Math.round((t.priceKzt / 7) * tourNights * tourists),
      }))
    );
  };

  const categoryCards: {
    id: TravelCategoryId;
    icon: typeof Plane;
    gradient: string;
    iconBox: string;
  }[] = [
    {
      id: 'avia',
      icon: Plane,
      gradient:
        'from-sky-50 via-blue-50/70 to-white dark:from-sky-950/50 dark:via-slate-900 dark:to-slate-900',
      iconBox: 'bg-sky-500 text-white',
    },
    {
      id: 'rail',
      icon: Train,
      gradient:
        'from-emerald-50 via-teal-50/70 to-white dark:from-emerald-950/50 dark:via-slate-900 dark:to-slate-900',
      iconBox: 'bg-emerald-600 text-white',
    },
    {
      id: 'tours',
      icon: Palmtree,
      gradient:
        'from-amber-50 via-orange-50/70 to-white dark:from-amber-950/50 dark:via-slate-900 dark:to-slate-900',
      iconBox: 'bg-[#2563EB] text-white',
    },
    {
      id: 'esim',
      icon: Wifi,
      gradient:
        'from-violet-50 via-indigo-50/70 to-white dark:from-violet-950/50 dark:via-slate-900 dark:to-slate-900',
      iconBox: 'bg-violet-600 text-white',
    },
  ];

  const headerTitle =
    bottomTab === 'favorites'
      ? tr(TRAVEL_COPY.tabs.favorites, language)
      : bottomTab === 'trips'
        ? tr(TRAVEL_COPY.tabs.trips, language)
        : bottomTab === 'profile'
          ? tr(TRAVEL_COPY.tabs.profile, language)
          : tr(TRAVEL_COPY.title, language);

  return (
    <div className="space-y-5 pb-28">
      {/* TOP BAR */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (bottomTab !== 'home' ? setBottomTab('home') : onBack())}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {headerTitle}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setBottomTab('trips')}
          className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold text-[#1A1A1A] dark:text-slate-100 flex items-center gap-1.5 shrink-0"
        >
          <Luggage className="w-4 h-4 text-[#2563EB]" />
          <span className="hidden sm:inline">{tr(TRAVEL_COPY.tabs.trips, language)}</span>
          {bookings.length > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#2563EB] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
              {bookings.length}
            </span>
          )}
        </button>
      </div>

      {/* ---------------- TAB VIEWS ---------------- */}
      {bottomTab === 'favorites' ? (
        <TravelFavoritesTab
          language={language}
          currency={currency}
          favorites={favorites}
          onRemoveFavorite={(id) => setFavorites((prev) => prev.filter((f) => f.id !== id))}
          onSelectFavorite={(item) => {
            setBottomTab('home');
            setActiveCat(item.actionCategory);
            if (item.targetCity && item.actionCategory === 'avia') {
              setFlightTo(item.targetCity);
            }
            openCheckoutModal({
              type: item.actionCategory,
              title: item.title,
              subtitle: item.subtitle,
              routeOrCountry: item.meta,
              travelDate: flightDate,
              priceKzt: item.priceKzt,
              details: [item.subtitle],
              qrPayloadPrefix: item.id,
            });
          }}
          onGoToTravel={() => setBottomTab('home')}
        />
      ) : bottomTab === 'trips' ? (
        <TravelTripsTab
          language={language}
          currency={currency}
          bookings={bookings}
          justBookedCode={justBookedCode}
          onDismissBanner={() => setJustBookedCode(null)}
          onGoToTravel={() => setBottomTab('home')}
        />
      ) : bottomTab === 'profile' ? (
        <TravelProfileTab
          language={language}
          profile={travelerProfile}
          onSaveProfile={setTravelerProfile}
        />
      ) : (
        /* ---------------- MAIN TRAVEL TAB ---------------- */
        <div className="space-y-6">
          {/* 1. FOUR LARGE CATEGORY CARDS (АВИА | ЖД | ТУРЫ | eSIM) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {categoryCards.map((card) => {
              const Icon = card.icon;
              const isActive = activeCat === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setActiveCat(card.id)}
                  className={`text-left p-4 rounded-2xl bg-gradient-to-br ${card.gradient} transition-all flex flex-col justify-between gap-3 min-h-[106px] ${
                    isActive
                      ? 'border-2 border-[#2563EB] shadow-md -translate-y-0.5'
                      : 'border border-[#E5E7EB]/85 dark:border-slate-800 hover:border-[#2563EB]/60 shadow-xs'
                  }`}
                >
                  <div
                    className={`w-11 h-11 rounded-2xl ${card.iconBox} flex items-center justify-center shadow-xs`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {tr(TRAVEL_COPY.cats[card.id].title, language)}
                    </div>
                    <div className="text-[11px] font-medium text-[#6B7280] dark:text-slate-400">
                      {tr(TRAVEL_COPY.cats[card.id].sub, language)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* ACTIVE CATEGORY SEARCH FORM */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs space-y-4">
            {activeCat === 'avia' && (
              <>
                <form onSubmit={handleSearchFlights} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-end">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.fromLabel, language)}
                      </label>
                      <select
                        value={flightFrom}
                        onChange={(e) => setFlightFrom(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {AVIA_AIRPORTS.map((ap) => (
                          <option key={ap} value={ap}>
                            {ap}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const prevFrom = flightFrom;
                        setFlightFrom(flightTo);
                        setFlightTo(prevFrom);
                      }}
                      aria-label="Swap airports"
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] flex items-center justify-center text-[#2563EB] self-end"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>

                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.toLabel, language)}
                      </label>
                      <select
                        value={flightTo}
                        onChange={(e) => setFlightTo(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {AVIA_AIRPORTS.map((ap) => (
                          <option key={ap} value={ap}>
                            {ap}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.departDateLabel, language)}
                      </label>
                      <input
                        type="date"
                        value={flightDate}
                        onChange={(e) => setFlightDate(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.returnDateLabel, language)}
                      </label>
                      <input
                        type="date"
                        value={flightReturnDate}
                        onChange={(e) => setFlightReturnDate(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.passengersLabel, language)}
                      </label>
                      <select
                        value={flightPassengers}
                        onChange={(e) => setFlightPassengers(Number(e.target.value))}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {language === 'ru' ? 'пасс.' : 'pax'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Plane className="w-4 h-4" />
                    <span>{tr(TRAVEL_COPY.findFlights, language)}</span>
                  </button>
                </form>

                {flightResults && (
                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
                    {flightResults.map((flt) => {
                      const fav = isFavorite(flt.id);
                      return (
                        <div
                          key={flt.id}
                          className="p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#6B7280] dark:text-slate-400">
                              <span className="text-[#1A1A1A] dark:text-slate-100">{flt.airline}</span>
                              <span aria-hidden="true">·</span>
                              <span className="font-mono">{flt.flightCode}</span>
                              <span aria-hidden="true">·</span>
                              <span>{tr(flt.stops, language)}</span>
                            </div>
                            <div className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                              {flt.departTime} — {flt.arriveTime}{' '}
                              <span className="text-xs font-semibold text-[#6B7280]">
                                ({tr(flt.duration, language)})
                              </span>
                            </div>
                            <p className="text-xs text-[#6B7280] dark:text-slate-400">
                              {flt.from} → {flt.to} · {tr(flt.baggage, language)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                toggleFavorite({
                                  id: flt.id,
                                  kind: 'flight',
                                  title: `${flt.from} → ${flt.to} (${flt.airline})`,
                                  subtitle: `${flt.departTime}–${flt.arriveTime} · ${tr(flt.baggage, language)}`,
                                  priceKzt: flt.priceKzt,
                                  meta: flt.flightCode,
                                  actionCategory: 'avia',
                                })
                              }
                              aria-label="Favorite flight"
                              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                                fav
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-white dark:bg-slate-900 border-[#E5E7EB] dark:border-slate-700 text-[#6B7280]'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                openCheckoutModal({
                                  type: 'avia',
                                  title: `${flt.airline} ${flt.flightCode}: ${flt.from} → ${flt.to}`,
                                  subtitle: `${flt.departTime} — ${flt.arriveTime} · ${tr(flt.baggage, language)}`,
                                  routeOrCountry: `${flt.from} → ${flt.to}`,
                                  travelDate: flt.date,
                                  priceKzt: flt.priceKzt,
                                  details: [`${flightPassengers} pax · ${tr(flt.duration, language)}`],
                                  qrPayloadPrefix: flt.flightCode,
                                })
                              }
                              className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono text-sm font-extrabold tabular-nums"
                            >
                              {formatMoney(convertFromKzt(flt.priceKzt, currency), currency, false)}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {activeCat === 'rail' && (
              <>
                <form onSubmit={handleSearchTrains} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] gap-2 items-end">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.stationFrom, language)}
                      </label>
                      <select
                        value={railFrom}
                        onChange={(e) => setRailFrom(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {RAIL_STATIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const prev = railFrom;
                        setRailFrom(railTo);
                        setRailTo(prev);
                      }}
                      aria-label="Swap stations"
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] flex items-center justify-center text-[#2563EB] self-end"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>

                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.stationTo, language)}
                      </label>
                      <select
                        value={railTo}
                        onChange={(e) => setRailTo(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {RAIL_STATIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TRAVEL_COPY.railDateLabel, language)}
                    </label>
                    <input
                      type="date"
                      value={railDate}
                      onChange={(e) => setRailDate(e.target.value)}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Train className="w-4 h-4" />
                    <span>{tr(TRAVEL_COPY.findTrains, language)}</span>
                  </button>
                </form>

                {railResults && (
                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
                    {railResults.map((trn) => {
                      const fav = isFavorite(trn.id);
                      return (
                        <div
                          key={trn.id}
                          className="p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#6B7280] dark:text-slate-400">
                              <span className="font-mono text-[#1A1A1A] dark:text-slate-100">
                                №{trn.trainNumber}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>{tr(trn.trainName, language)}</span>
                            </div>
                            <div className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                              {trn.departTime} — {trn.arriveTime}{' '}
                              <span className="text-xs font-semibold text-[#6B7280]">
                                ({tr(trn.duration, language)})
                              </span>
                            </div>
                            <p className="text-xs text-[#6B7280] dark:text-slate-400">
                              {trn.from} → {trn.to} · {tr(trn.carriageClass, language)} ·{' '}
                              {trn.seatsLeft} {language === 'ru' ? 'мест' : 'seats'}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                toggleFavorite({
                                  id: trn.id,
                                  kind: 'rail',
                                  title: `Поезд №${trn.trainNumber}: ${trn.from} → ${trn.to}`,
                                  subtitle: `${trn.departTime}–${trn.arriveTime} · ${tr(trn.carriageClass, language)}`,
                                  priceKzt: trn.priceKzt,
                                  meta: tr(trn.trainName, language),
                                  actionCategory: 'rail',
                                })
                              }
                              aria-label="Favorite train"
                              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${
                                fav
                                  ? 'bg-[#2563EB] text-white border-[#2563EB]'
                                  : 'bg-white dark:bg-slate-900 border-[#E5E7EB] dark:border-slate-700 text-[#6B7280]'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                openCheckoutModal({
                                  type: 'rail',
                                  title: `Поезд №${trn.trainNumber} (${trn.from} → ${trn.to})`,
                                  subtitle: `${tr(trn.trainName, language)} · ${tr(trn.carriageClass, language)}`,
                                  routeOrCountry: `${trn.from} → ${trn.to}`,
                                  travelDate: trn.date,
                                  priceKzt: trn.priceKzt,
                                  details: [`${trn.departTime} — ${trn.arriveTime} (${tr(trn.duration, language)})`],
                                  qrPayloadPrefix: trn.trainNumber,
                                })
                              }
                              className="min-h-[42px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-mono text-sm font-extrabold tabular-nums"
                            >
                              {formatMoney(convertFromKzt(trn.priceKzt, currency), currency, false)}
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </>
            )}

            {activeCat === 'tours' && (
              <>
                <form onSubmit={handleSearchTours} className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.tourDepartureLabel, language)}
                      </label>
                      <select
                        value={tourFromCity}
                        onChange={(e) => setTourFromCity(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {TOUR_DEPARTURE_CITIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.tourResortLabel, language)}
                      </label>
                      <select
                        value={tourResort}
                        onChange={(e) => setTourResort(e.target.value)}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {TOUR_RESORTS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.tourNightsLabel, language)}
                      </label>
                      <select
                        value={tourNights}
                        onChange={(e) => setTourNights(Number(e.target.value))}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {[5, 7, 10, 14].map((n) => (
                          <option key={n} value={n}>
                            {n} {language === 'kk' ? 'түн' : language === 'ru' ? 'ночей' : 'nights'}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(TRAVEL_COPY.touristsLabel, language)}
                      </label>
                      <select
                        value={tourists}
                        onChange={(e) => setTourists(Number(e.target.value))}
                        className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                      >
                        {[1, 2, 3, 4, 5, 6].map((n) => (
                          <option key={n} value={n}>
                            {n} {language === 'ru' ? 'чел.' : 'pax'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
                  >
                    <Palmtree className="w-4 h-4" />
                    <span>{tr(TRAVEL_COPY.findTours, language)}</span>
                  </button>
                </form>

                {tourResults && (
                  <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
                    {tourResults.map((tour) => (
                      <div
                        key={tour.id}
                        className="p-3.5 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="text-xs font-bold text-[#2563EB]">
                            {tr(tour.destination, language)} · {tour.departureCity} · {tour.nights}{' '}
                            {language === 'ru' ? 'ночей' : 'nights'}
                          </div>
                          <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                            {tr(tour.title, language)}
                          </h3>
                          <p className="text-xs text-[#6B7280] dark:text-slate-400">
                            {tour.board} · {tourists} {language === 'ru' ? 'турист(а)' : 'tourists'}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            openCheckoutModal({
                              type: 'tours',
                              title: tr(tour.title, language),
                              subtitle: `${tour.departureCity} → ${tr(tour.destination, language)} (${tour.nights} ночей)`,
                              routeOrCountry: tr(tour.destination, language),
                              travelDate: tr(tour.dates, language),
                              priceKzt: tour.priceKzt,
                              details: [`${tourists} pax · ${tour.board}`],
                              qrPayloadPrefix: tour.id,
                            })
                          }
                          className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-mono text-sm font-extrabold tabular-nums shrink-0"
                        >
                          {formatMoney(convertFromKzt(tour.priceKzt, currency), currency, false)}
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {activeCat === 'esim' && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TRAVEL_COPY.esimCountryLabel, language)}
                    </label>
                    <select
                      value={esimCountryId}
                      onChange={(e) => setEsimCountryId(e.target.value)}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                    >
                      {ESIM_COUNTRIES.map((c) => (
                        <option key={c.id} value={c.id}>
                          {tr(c.name, language)} ({c.carrier})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TRAVEL_COPY.esimDataLabel, language)}
                    </label>
                    <select
                      value={esimGb}
                      onChange={(e) => setEsimGb(Number(e.target.value))}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                    >
                      {ESIM_DATA_PLANS.map((p) => (
                        <option key={p.gb} value={p.gb}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TRAVEL_COPY.esimDaysLabel, language)}
                    </label>
                    <select
                      value={esimDays}
                      onChange={(e) => setEsimDays(Number(e.target.value))}
                      className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                    >
                      {ESIM_DURATIONS.map((d) => (
                        <option key={d.days} value={d.days}>
                          {tr(d.label, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-violet-50/70 dark:bg-violet-950/30 border border-violet-200/80 dark:border-violet-900/50 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-violet-600 text-white flex items-center justify-center shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                        {tr(selectedEsimCountry.name, language)} · {selectedEsimPlan.label} /{' '}
                        {tr(selectedEsimDuration.label, language)}
                      </div>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">
                        {selectedEsimCountry.carrier} · QR-активация за 1 минуту
                      </p>
                    </div>
                  </div>
                  <div className="font-mono text-xl font-extrabold text-violet-700 dark:text-violet-300 tabular-nums">
                    {formatMoney(convertFromKzt(computedEsimPriceKzt, currency), currency, false)}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    openCheckoutModal({
                      type: 'esim',
                      title: `eSIM ${tr(selectedEsimCountry.name, language)} (${selectedEsimPlan.label})`,
                      subtitle: `${selectedEsimCountry.carrier} · ${tr(selectedEsimDuration.label, language)}`,
                      routeOrCountry: tr(selectedEsimCountry.name, language),
                      travelDate: new Date().toISOString().split('T')[0],
                      priceKzt: computedEsimPriceKzt,
                      details: [
                        `${selectedEsimPlan.label} · ${tr(selectedEsimDuration.label, language)}`,
                        `Network: ${selectedEsimCountry.carrier}`,
                      ],
                      qrPayloadPrefix: `ESIM-${selectedEsimCountry.id.toUpperCase()}`,
                    })
                  }
                  className="w-full min-h-[48px] rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold text-sm flex items-center justify-center gap-2"
                >
                  <Wifi className="w-4 h-4" />
                  <span>{tr(TRAVEL_COPY.buyEsim, language)}</span>
                </button>
              </div>
            )}
          </div>

          {/* 2. ВИТРИНА: БЛОК «ГОРЯЧИЕ ТУРЫ» (Horizontal Feed with Discount, Dates & Heart) */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(TRAVEL_COPY.hotToursHeading, language)}
              </h2>
              <span className="text-xs font-semibold text-[#2563EB]">
                {HOT_TOURS.length} {language === 'ru' ? 'предложения' : 'deals'}
              </span>
            </div>

            <div className="flex overflow-x-auto gap-3.5 pb-2 snap-x no-scrollbar">
              {HOT_TOURS.map((tour) => {
                const fav = isFavorite(tour.id);
                const price = convertFromKzt(tour.priceKzt, currency);
                const oldPrice = convertFromKzt(tour.oldPriceKzt, currency);
                const showStub = !tour.image || brokenImages[tour.id];

                return (
                  <article
                    key={tour.id}
                    className="snap-start w-[278px] sm:w-[300px] shrink-0 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
                  >
                    <div>
                      <div className="relative aspect-[4/3] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                        {!showStub ? (
                          <img
                            src={tour.image}
                            alt={tr(tour.title, language)}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [tour.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className={`w-full h-full bg-gradient-to-br ${tour.gradientClass} flex flex-col items-center justify-center p-4`}
                          >
                            <Palmtree className="w-10 h-10 text-[#2563EB] mb-1" />
                            <span className="text-xs font-bold text-[#6B7280] dark:text-slate-300">
                              {tr(tour.destination, language)}
                            </span>
                          </div>
                        )}

                        <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-xs font-extrabold tabular-nums shadow-sm">
                          -{tour.discountPercent}%
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite({
                              id: tour.id,
                              kind: 'tour',
                              title: tr(tour.title, language),
                              subtitle: `${tour.departureCity} · ${tr(tour.dates, language)}`,
                              priceKzt: tour.priceKzt,
                              meta: tr(tour.destination, language),
                              actionCategory: 'tours',
                            })
                          }
                          aria-label="Favorite hot tour"
                          className={`absolute top-2.5 right-2.5 w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                            fav
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white/90 dark:bg-slate-900/90 text-[#6B7280] hover:text-[#2563EB]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
                        </button>
                      </div>

                      <div className="p-4 pb-2 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-bold text-[#6B7280] dark:text-slate-400">
                          <span>{tr(tour.destination, language)}</span>
                          <span className="inline-flex items-center gap-0.5 text-[#1A1A1A] dark:text-slate-200">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            {tour.rating.toFixed(1)}
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 line-clamp-2 min-h-[40px]">
                          {tr(tour.title, language)}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">
                          {tour.departureCity} · {tr(tour.dates, language)}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-2">
                      <div>
                        <div className="text-[11px] line-through text-[#9CA3AF] font-mono tabular-nums">
                          {formatMoney(oldPrice, currency, false)}
                        </div>
                        <div className="font-mono text-base font-extrabold text-[#2563EB] tabular-nums">
                          {formatMoney(price, currency, false)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          openCheckoutModal({
                            type: 'tours',
                            title: tr(tour.title, language),
                            subtitle: `${tour.departureCity} → ${tr(tour.destination, language)} · ${tour.board}`,
                            routeOrCountry: tr(tour.destination, language),
                            travelDate: tr(tour.dates, language),
                            priceKzt: tour.priceKzt,
                            details: [`${tour.nights} nights · Hotel ${tour.hotelStars}★`],
                            qrPayloadPrefix: tour.id,
                          })
                        }
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#1A1A1A] dark:bg-[#2563EB] hover:opacity-90 text-white font-bold text-xs whitespace-nowrap"
                      >
                        {tr(TRAVEL_COPY.bookBtn, language)}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          {/* 3. ВИТРИНА: БЛОК «РЕКОМЕНДАЦИИ» */}
          <section className="space-y-3">
            <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(TRAVEL_COPY.recsHeading, language)}
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RECOMMENDED_DESTINATIONS.map((rec) => {
                const fav = isFavorite(rec.id);
                const startPrice = convertFromKzt(rec.startingPriceKzt, currency);
                const showStub = !rec.image || brokenImages[rec.id];

                return (
                  <article
                    key={rec.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs"
                  >
                    <div>
                      <div className="relative aspect-[16/10] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                        {!showStub ? (
                          <img
                            src={rec.image}
                            alt={tr(rec.title, language)}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setBrokenImages((prev) => ({ ...prev, [rec.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div
                            className={`w-full h-full bg-gradient-to-br ${rec.gradientClass} flex flex-col items-center justify-center p-4`}
                          >
                            <Globe2 className="w-10 h-10 text-[#2563EB] mb-1" />
                            <span className="text-xs font-bold text-[#6B7280] dark:text-slate-300">
                              {tr(rec.country, language)}
                            </span>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            toggleFavorite({
                              id: rec.id,
                              kind: 'destination',
                              title: tr(rec.title, language),
                              subtitle: tr(rec.description, language),
                              priceKzt: rec.startingPriceKzt,
                              meta: tr(rec.country, language),
                              actionCategory: 'avia',
                              targetCity: rec.targetCity,
                            })
                          }
                          aria-label="Favorite destination"
                          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm ${
                            fav
                              ? 'bg-[#2563EB] text-white'
                              : 'bg-white/90 dark:bg-slate-900/90 text-[#6B7280] hover:text-[#2563EB]'
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${fav ? 'fill-white' : ''}`} />
                        </button>
                      </div>

                      <div className="p-4 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-bold text-[#2563EB]">
                            {tr(rec.country, language)} · {tr(rec.flightDuration, language)}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-[#1A1A1A] dark:text-slate-200 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            {rec.rating.toFixed(1)} ({rec.reviewsCount})
                          </span>
                        </div>
                        <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                          {tr(rec.title, language)}
                        </h3>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-2">
                          {tr(rec.description, language)}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[11px] text-[#6B7280] dark:text-slate-400">
                          {language === 'ru' ? 'от ' : 'from '}
                        </span>
                        <span className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                          {formatMoney(startPrice, currency, false)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRecDetail(rec)}
                          className="min-h-[40px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-xs font-bold text-[#1A1A1A] dark:text-slate-100"
                        >
                          {tr(TRAVEL_COPY.detailsBtn, language)}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            openCheckoutModal({
                              type: 'avia',
                              title: tr(rec.title, language),
                              subtitle: tr(rec.highlights, language),
                              routeOrCountry: `Алматы → ${rec.targetCity}`,
                              travelDate: flightDate,
                              priceKzt: rec.startingPriceKzt,
                              details: [tr(rec.bestSeason, language)],
                              qrPayloadPrefix: rec.id,
                            })
                          }
                          className="min-h-[40px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs"
                        >
                          {tr(TRAVEL_COPY.bookBtn, language)}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TRAVEL INTERNAL BOTTOM NAVIGATION BAR (4 TABS: Travel | Избранное | Мои поездки | Профиль) */}
      <div className="sticky bottom-[66px] md:bottom-[86px] z-30 pt-2">
        <nav
          aria-label="Travel Navigation"
          className="grid grid-cols-4 gap-1 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-[#E5E7EB] dark:border-slate-700 shadow-lg"
        >
          {(
            [
              { id: 'home' as const, icon: Compass, label: tr(TRAVEL_COPY.tabs.home, language) },
              {
                id: 'favorites' as const,
                icon: Heart,
                label: tr(TRAVEL_COPY.tabs.favorites, language),
                badge: favorites.length > 0 ? favorites.length : undefined,
              },
              {
                id: 'trips' as const,
                icon: Luggage,
                label: tr(TRAVEL_COPY.tabs.trips, language),
                badge: bookings.length > 0 ? bookings.length : undefined,
              },
              { id: 'profile' as const, icon: UserIcon, label: tr(TRAVEL_COPY.tabs.profile, language) },
            ]
          ).map((tab) => {
            const Icon = tab.icon;
            const active = bottomTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setBottomTab(tab.id)}
                aria-current={active ? 'page' : undefined}
                className={`relative min-h-[46px] px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-xs'
                    : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100 hover:bg-[#F5F5F7] dark:hover:bg-slate-800'
                }`}
              >
                <div className="relative">
                  <Icon className="w-4 h-4" />
                  {tab.badge !== undefined && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 min-w-[15px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center tabular-nums ${
                        active ? 'bg-white text-[#2563EB]' : 'bg-[#2563EB] text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </div>
                <span className="text-[10px] sm:text-[11px] font-bold whitespace-nowrap truncate max-w-full">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* RECOMMENDATION DETAILS MODAL */}
      {recDetail && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(recDetail.title, language)}
        >
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="relative aspect-[16/10] bg-[#F5F5F7] dark:bg-slate-800">
              {recDetail.image && !brokenImages[recDetail.id] ? (
                <img
                  src={recDetail.image}
                  alt={tr(recDetail.title, language)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${recDetail.gradientClass} flex items-center justify-center`}
                >
                  <Globe2 className="w-12 h-12 text-[#2563EB]" />
                </div>
              )}
              <button
                type="button"
                onClick={() => setRecDetail(null)}
                aria-label="Close"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 text-[#1A1A1A] dark:text-slate-100 flex items-center justify-center shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#2563EB]">
                  {tr(recDetail.country, language)} · {tr(recDetail.highlights, language)}
                </p>
                <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(recDetail.title, language)}
                </h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-400">
                  {tr(recDetail.description, language)}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
                  <div className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Время перелёта' : 'Flight time'}
                  </div>
                  <div className="font-bold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                    {tr(recDetail.flightDuration, language)}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
                  <div className="text-[#6B7280] dark:text-slate-400">
                    {language === 'ru' ? 'Лучший сезон' : 'Best season'}
                  </div>
                  <div className="font-bold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                    {tr(recDetail.bestSeason, language)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                <div className="font-mono text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(convertFromKzt(recDetail.startingPriceKzt, currency), currency, false)}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const target = recDetail;
                    setRecDetail(null);
                    openCheckoutModal({
                      type: 'avia',
                      title: tr(target.title, language),
                      subtitle: tr(target.highlights, language),
                      routeOrCountry: `Алматы → ${target.targetCity}`,
                      travelDate: flightDate,
                      priceKzt: target.startingPriceKzt,
                      details: [tr(target.bestSeason, language)],
                      qrPayloadPrefix: target.id,
                    });
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
                >
                  {tr(TRAVEL_COPY.bookBtn, language)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRAVEL BOOKING CHECKOUT MODAL (with auto-filled Traveler Document from Profile) */}
      {pendingCheckout && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={pendingCheckout.title}
        >
          <form
            onSubmit={handleConfirmBooking}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#2563EB]">
                  {pendingCheckout.routeOrCountry} · {pendingCheckout.travelDate}
                </p>
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {pendingCheckout.title}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {pendingCheckout.subtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPendingCheckout(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] flex items-center justify-center shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
              <span className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                {language === 'ru' ? 'Итого к оформлению' : 'Total'}
              </span>
              <span className="font-mono text-lg font-extrabold text-[#2563EB] tabular-nums">
                {formatMoney(convertFromKzt(pendingCheckout.priceKzt, currency), currency, false)}
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                  {language === 'ru' ? 'Пассажир / Покупатель' : 'Traveler Name'} *
                </label>
                <input
                  type="text"
                  value={checkoutPassenger}
                  onChange={(e) => setCheckoutPassenger(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                  {language === 'ru'
                    ? 'Документ (подставлено из Профиля Travel)'
                    : 'ID / Passport (from Travel Profile)'}
                </label>
                <input
                  type="text"
                  value={checkoutDoc}
                  onChange={(e) => setCheckoutDoc(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
                />
              </div>

              <div>
                <PhoneInputKZ
                  language={language}
                  label={`${tr(KASPI_TEXT.common.yourPhone, language)} *`}
                  value={checkoutPhone}
                  onChange={setCheckoutPhone}
                  required
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#6B7280] dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                {language === 'ru'
                  ? 'После подтверждения электронный билет с QR-кодом сразу появится в «Мои поездки»'
                  : 'Your QR boarding pass / eSIM will immediately appear in My Trips'}
              </span>
            </div>

            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {language === 'ru' ? 'Подтвердить и получить билет' : 'Confirm & Issue Pass'}
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
