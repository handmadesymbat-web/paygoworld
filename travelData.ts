import { LocalizedText } from '../types';
import { MEDIA } from './mediaAssets';

export type TravelCategoryId = 'avia' | 'rail' | 'tours' | 'esim';

export interface TravelHotTour {
  id: string;
  favType: 'tour';
  title: LocalizedText;
  destination: LocalizedText;
  departureCity: string;
  dates: LocalizedText;
  nights: number;
  hotelStars: number;
  board: string;
  priceKzt: number;
  oldPriceKzt: number;
  discountPercent: number;
  image?: string;
  gradientClass: string;
  rating: number;
}

export interface TravelRecommendation {
  id: string;
  favType: 'destination';
  title: LocalizedText;
  country: LocalizedText;
  description: LocalizedText;
  highlights: LocalizedText;
  startingPriceKzt: number;
  rating: number;
  reviewsCount: number;
  flightDuration: LocalizedText;
  bestSeason: LocalizedText;
  image?: string;
  gradientClass: string;
  targetCity: string;
}

export interface TravelFlightOption {
  id: string;
  favType: 'flight';
  airline: string;
  flightCode: string;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: LocalizedText;
  baggage: LocalizedText;
  stops: LocalizedText;
  priceKzt: number;
  date: string;
}

export interface TravelRailOption {
  id: string;
  favType: 'rail';
  trainNumber: string;
  trainName: LocalizedText;
  from: string;
  to: string;
  departTime: string;
  arriveTime: string;
  duration: LocalizedText;
  carriageClass: LocalizedText;
  seatsLeft: number;
  priceKzt: number;
  date: string;
}

export interface EsimCountryOption {
  id: string;
  name: LocalizedText;
  regionLabel: LocalizedText;
  carrier: string;
  basePricePerGbKzt: number;
}

export const AVIA_AIRPORTS = [
  'Алматы (ALA)',
  'Астана (NQZ)',
  'Шымкент (CIT)',
  'Актау (SCO)',
  'Атырау (GUW)',
  'Дубай (DXB)',
  'Стамбул (IST)',
  'Анталья (AYT)',
  'Пхукет (HKT)',
  'Ташкент (TAS)',
  'Тбилиси (TBS)',
  'Сеул (ICN)',
];

export const RAIL_STATIONS = [
  'Алматы-2',
  'Астана Нұрлы Жол',
  'Астана-1',
  'Шымкент',
  'Қарағанды',
  'Түркістан',
  'Бурабай курорты',
  'Ақтөбе',
  'Атырау',
  'Өскемен',
];

export const TOUR_DEPARTURE_CITIES = ['Алматы', 'Астана', 'Шымкент', 'Актау'];

export const TOUR_RESORTS = [
  'Турция · Анталья',
  'ОАЭ · Дубай',
  'Египет · Шарм-эль-Шейх',
  'Таиланд · Пхукет',
  'Мальдивы · Мале',
  'Грузия · Батуми',
  'Вьетнам · Нячанг',
];

export const ESIM_COUNTRIES: EsimCountryOption[] = [
  {
    id: 'tr',
    name: { kk: 'Түркия', ru: 'Турция', en: 'Turkey' },
    regionLabel: { kk: 'Turkcell 5G', ru: 'Turkcell 5G', en: 'Turkcell 5G' },
    carrier: 'Turkcell',
    basePricePerGbKzt: 650,
  },
  {
    id: 'ae',
    name: { kk: 'БАӘ (Дубай)', ru: 'ОАЭ (Дубай)', en: 'UAE (Dubai)' },
    regionLabel: { kk: 'Etisalat 5G', ru: 'Etisalat 5G', en: 'Etisalat 5G' },
    carrier: 'Etisalat / du',
    basePricePerGbKzt: 890,
  },
  {
    id: 'eg',
    name: { kk: 'Мысыр (Шарм-эль-Шейх)', ru: 'Египет', en: 'Egypt' },
    regionLabel: { kk: 'Vodafone 4G/5G', ru: 'Vodafone 4G/5G', en: 'Vodafone' },
    carrier: 'Vodafone EG',
    basePricePerGbKzt: 780,
  },
  {
    id: 'th',
    name: { kk: 'Таиланд', ru: 'Таиланд', en: 'Thailand' },
    regionLabel: { kk: 'AIS 5G', ru: 'AIS 5G', en: 'AIS 5G' },
    carrier: 'AIS Thailand',
    basePricePerGbKzt: 590,
  },
  {
    id: 'eu',
    name: { kk: 'Еуропа (39 ел)', ru: 'Европа (39 стран)', en: 'Europe (39 countries)' },
    regionLabel: { kk: 'Шенген аймағы', ru: 'Шенген и ЕС', en: 'EU & Schengen' },
    carrier: 'Orange / Vodafone EU',
    basePricePerGbKzt: 720,
  },
  {
    id: 'ge',
    name: { kk: 'Грузия', ru: 'Грузия', en: 'Georgia' },
    regionLabel: { kk: 'MagtiCom 5G', ru: 'MagtiCom 5G', en: 'MagtiCom' },
    carrier: 'MagtiCom',
    basePricePerGbKzt: 620,
  },
  {
    id: 'kr',
    name: { kk: 'Оңтүстік Корея', ru: 'Южная Корея', en: 'South Korea' },
    regionLabel: { kk: 'SK Telecom 5G', ru: 'SK Telecom 5G', en: 'SK Telecom' },
    carrier: 'SK Telecom',
    basePricePerGbKzt: 820,
  },
  {
    id: 'global',
    name: { kk: 'Бүкіл әлем (120+ ел)', ru: 'Весь мир (120+ стран)', en: 'Global (120+ countries)' },
    regionLabel: { kk: 'Мульти-аймақ', ru: 'Мульти-регион', en: 'Multi-region' },
    carrier: 'PAYGO Global Roaming',
    basePricePerGbKzt: 1150,
  },
];

export const ESIM_DATA_PLANS = [
  { gb: 1, label: '1 ГБ', multiplier: 1.4 },
  { gb: 3, label: '3 ГБ', multiplier: 2.8 },
  { gb: 5, label: '5 ГБ', multiplier: 4.1 },
  { gb: 10, label: '10 ГБ', multiplier: 6.9 },
  { gb: 20, label: '20 ГБ', multiplier: 11.2 },
  { gb: 999, label: 'Безлимит', multiplier: 15.5 },
];

export const ESIM_DURATIONS = [
  { days: 7, label: { kk: '7 күн', ru: '7 дней', en: '7 days' }, factor: 1.0 },
  { days: 15, label: { kk: '15 күн', ru: '15 дней', en: '15 days' }, factor: 1.25 },
  { days: 30, label: { kk: '30 күн', ru: '30 дней', en: '30 days' }, factor: 1.55 },
];

export const HOT_TOURS: TravelHotTour[] = [
  {
    id: 'tour-antalya-royal',
    favType: 'tour',
    title: {
      kk: 'Kemer Cliffside Resort 5★ (Ultra All Inclusive)',
      ru: 'Kemer Cliffside Resort 5★ · Всё включено',
      en: 'Kemer Cliffside Resort 5★ Ultra All Inclusive',
    },
    destination: { kk: 'Түркия · Анталья', ru: 'Турция · Анталья', en: 'Turkey · Antalya' },
    departureCity: 'Алматы',
    dates: { kk: '14–21 желтоқсан · 7 түн', ru: '14–21 дек · 7 ночей', en: 'Dec 14–21 · 7 nights' },
    nights: 7,
    hotelStars: 5,
    board: 'UAI',
    priceKzt: 348000,
    oldPriceKzt: 465000,
    discountPercent: 25,
    image: MEDIA.travelAntalya,
    gradientClass: 'from-cyan-50 to-sky-100 dark:from-cyan-950/60 dark:to-slate-900',
    rating: 4.9,
  },
  {
    id: 'tour-dubai-marina',
    favType: 'tour',
    title: {
      kk: 'Dubai Marina Beach Palace 5★ + Таңғы ас',
      ru: 'Dubai Marina Beach Palace 5★ · Завтраки',
      en: 'Dubai Marina Beach Palace 5★ + Breakfast',
    },
    destination: { kk: 'БАӘ · Дубай', ru: 'ОАЭ · Дубай', en: 'UAE · Dubai' },
    departureCity: 'Астана',
    dates: { kk: '18–24 желтоқсан · 6 түн', ru: '18–24 дек · 6 ночей', en: 'Dec 18–24 · 6 nights' },
    nights: 6,
    hotelStars: 5,
    board: 'BB',
    priceKzt: 412000,
    oldPriceKzt: 520000,
    discountPercent: 21,
    image: MEDIA.travelDubai,
    gradientClass: 'from-amber-50 to-orange-100 dark:from-amber-950/60 dark:to-slate-900',
    rating: 4.9,
  },
  {
    id: 'tour-phuket-lagoon',
    favType: 'tour',
    title: {
      kk: 'Phuket Emerald Lagoon Villas 5★ (Тікелей рейс)',
      ru: 'Phuket Emerald Lagoon 5★ · Прямой перелёт',
      en: 'Phuket Emerald Lagoon 5★ Direct Flight',
    },
    destination: { kk: 'Таиланд · Пхукет', ru: 'Таиланд · Пхукет', en: 'Thailand · Phuket' },
    departureCity: 'Алматы',
    dates: { kk: '20–30 желтоқсан · 10 түн', ru: '20–30 дек · 10 ночей', en: 'Dec 20–30 · 10 nights' },
    nights: 10,
    hotelStars: 5,
    board: 'BB',
    priceKzt: 545000,
    oldPriceKzt: 680000,
    discountPercent: 20,
    image: MEDIA.travelTropical,
    gradientClass: 'from-emerald-50 to-teal-100 dark:from-emerald-950/60 dark:to-slate-900',
    rating: 4.8,
  },
  {
    id: 'tour-sharm-coral',
    favType: 'tour',
    title: {
      kk: 'Sharm Coral Bay Resort 5★ (All Inclusive)',
      ru: 'Sharm Coral Bay 5★ · Всё включено',
      en: 'Sharm Coral Bay 5★ All Inclusive',
    },
    destination: { kk: 'Мысыр · Шарм-эль-Шейх', ru: 'Египет · Шарм-эль-Шейх', en: 'Egypt · Sharm El-Sheikh' },
    departureCity: 'Алматы',
    dates: { kk: '15–22 желтоқсан · 7 түн', ru: '15–22 дек · 7 ночей', en: 'Dec 15–22 · 7 nights' },
    nights: 7,
    hotelStars: 5,
    board: 'AI',
    priceKzt: 289000,
    oldPriceKzt: 410000,
    discountPercent: 30,
    gradientClass: 'from-rose-50 to-amber-100 dark:from-rose-950/50 dark:to-slate-900',
    rating: 4.8,
  },
];

export const RECOMMENDED_DESTINATIONS: TravelRecommendation[] = [
  {
    id: 'rec-dubai',
    favType: 'destination',
    title: { kk: 'Дубай — Болашақ қаласы', ru: 'Дубай · ОАЭ', en: 'Dubai · UAE' },
    country: { kk: 'БАӘ', ru: 'ОАЭ', en: 'UAE' },
    description: {
      kk: 'Жылы теңіз, футуристік зәулім ғимараттар, шопинг және сафари',
      ru: 'Тёплый залив, небоскрёбы, пляжи JBR и вечерние круизы по Марине',
      en: 'Warm beaches, Dubai Marina cruises, shopping and desert safaris',
    },
    highlights: {
      kk: 'Тікелей рейс 4.5 сағ · Визасыз 30 күн',
      ru: 'Прямой рейс 4.5 ч · Безвизовый въезд 30 дней',
      en: 'Direct flight 4.5h · Visa-free 30 days',
    },
    startingPriceKzt: 148000,
    rating: 4.9,
    reviewsCount: 640,
    flightDuration: { kk: '4 сағ 30 мин', ru: '4 ч 30 мин', en: '4h 30m' },
    bestSeason: { kk: 'Қазан – Сәуір', ru: 'Октябрь – Апрель', en: 'Oct – Apr' },
    image: MEDIA.travelDubai,
    gradientClass: 'from-amber-50 to-orange-100 dark:from-amber-950/40 dark:to-slate-900',
    targetCity: 'Дубай (DXB)',
  },
  {
    id: 'rec-antalya',
    favType: 'destination',
    title: { kk: 'Анталья және Кемер', ru: 'Анталья и Кемер · Турция', en: 'Antalya & Kemer · Turkey' },
    country: { kk: 'Түркия', ru: 'Турция', en: 'Turkey' },
    description: {
      kk: 'Жерорта теңізі, таза жағажайлар, СПА-қонақүйлер және көне қалалар',
      ru: 'Средиземное море, семейные отели Ultra All Inclusive и горы Тавр',
      en: 'Mediterranean coves, Taurus mountains and Ultra All Inclusive resorts',
    },
    highlights: {
      kk: '5★ Ultra All Inclusive · Визасыз 90 күн',
      ru: 'Отели 5★ Ultra All Inclusive · Без визы 90 дней',
      en: '5★ Ultra All Inclusive · Visa-free 90 days',
    },
    startingPriceKzt: 162000,
    rating: 4.9,
    reviewsCount: 918,
    flightDuration: { kk: '5 сағ 20 мин', ru: '5 ч 20 мин', en: '5h 20m' },
    bestSeason: { kk: 'Сәуір – Қараша', ru: 'Апрель – Ноябрь', en: 'Apr – Nov' },
    image: MEDIA.travelAntalya,
    gradientClass: 'from-cyan-50 to-sky-100 dark:from-cyan-950/40 dark:to-slate-900',
    targetCity: 'Анталья (AYT)',
  },
  {
    id: 'rec-phuket',
    favType: 'destination',
    title: { kk: 'Пхукет және Пхи-Пхи аралдары', ru: 'Пхукет · Таиланд', en: 'Phuket · Thailand' },
    country: { kk: 'Таиланд', ru: 'Таиланд', en: 'Thailand' },
    description: {
      kk: 'Ақ құмды лагуналар, экзотикалық жемістер мен тропикалық табиғат',
      ru: 'Белоснежные пляжи, морские прогулки на острова и тропический релакс',
      en: 'Turquoise bays, island hopping and tropical wellness escapes',
    },
    highlights: {
      kk: 'Қысқы демалыс хиті · Тікелей чартер',
      ru: 'Хит зимнего сезона · Прямые рейсы из Алматы',
      en: 'Winter season hit · Direct flights',
    },
    startingPriceKzt: 215000,
    rating: 4.8,
    reviewsCount: 512,
    flightDuration: { kk: '7 сағ 10 мин', ru: '7 ч 10 мин', en: '7h 10m' },
    bestSeason: { kk: 'Қараша – Сәуір', ru: 'Ноябрь – Апрель', en: 'Nov – Apr' },
    image: MEDIA.travelTropical,
    gradientClass: 'from-emerald-50 to-teal-100 dark:from-emerald-950/40 dark:to-slate-900',
    targetCity: 'Пхукет (HKT)',
  },
  {
    id: 'rec-tbilisi',
    favType: 'destination',
    title: { kk: 'Тбилиси және Батуми', ru: 'Тбилиси и Батуми · Грузия', en: 'Tbilisi & Batumi · Georgia' },
    country: { kk: 'Грузия', ru: 'Грузия', en: 'Georgia' },
    description: {
      kk: 'Таулы Казбек, ежелгі көшелер, дәмді асхана және қонақжайлылық',
      ru: 'Колоритный Старый город, горы Казбек и знаменитая грузинская кухня',
      en: 'Historic Old Town, Caucasus peaks and vibrant culinary heritage',
    },
    highlights: {
      kk: 'Тікелей рейс 4 сағ · Визасыз',
      ru: 'Прямой перелёт 4 ч · Без визы 1 год',
      en: 'Direct flight 4h · Visa-free 1 year',
    },
    startingPriceKzt: 118000,
    rating: 4.9,
    reviewsCount: 427,
    flightDuration: { kk: '4 сағ 05 мин', ru: '4 ч 05 мин', en: '4h 05m' },
    bestSeason: { kk: 'Мамыр – Қазан', ru: 'Май – Октябрь', en: 'May – Oct' },
    gradientClass: 'from-violet-50 to-indigo-100 dark:from-violet-950/40 dark:to-slate-900',
    targetCity: 'Тбилиси (TBS)',
  },
];

export function buildFlightSearchOptions(
  from: string,
  to: string,
  date: string,
  passengers: number
): TravelFlightOption[] {
  const isDomestic =
    ['Алматы', 'Астана', 'Шымкент', 'Актау', 'Атырау'].some((c) => from.includes(c)) &&
    ['Алматы', 'Астана', 'Шымкент', 'Актау', 'Атырау'].some((c) => to.includes(c));

  const base = isDomestic ? 29500 : 148000;
  return [
    {
      id: `flt-kc-${from}-${to}`,
      favType: 'flight',
      airline: 'Air Astana',
      flightCode: isDomestic ? 'KC 851' : 'KC 205',
      from,
      to,
      departTime: '08:15',
      arriveTime: isDomestic ? '09:55' : '12:50',
      duration: isDomestic
        ? { kk: '1 сағ 40 мин', ru: '1 ч 40 мин', en: '1h 40m' }
        : { kk: '4 сағ 35 мин', ru: '4 ч 35 мин', en: '4h 35m' },
      baggage: { kk: 'Жүк 23 кг қосылған', ru: 'Багаж 23 кг включён', en: '23kg baggage included' },
      stops: { kk: 'Тікелей рейс', ru: 'Прямой рейс', en: 'Non-stop' },
      priceKzt: base * passengers,
      date,
    },
    {
      id: `flt-fs-${from}-${to}`,
      favType: 'flight',
      airline: 'FlyArystan',
      flightCode: isDomestic ? 'FS 7054' : 'FS 7412',
      from,
      to,
      departTime: '13:40',
      arriveTime: isDomestic ? '15:25' : '18:20',
      duration: isDomestic
        ? { kk: '1 сағ 45 мин', ru: '1 ч 45 мин', en: '1h 45m' }
        : { kk: '4 сағ 40 мин', ru: '4 ч 40 мин', en: '4h 40m' },
      baggage: { kk: 'Қол жүгі 5 кг', ru: 'Ручная кладь 5 кг', en: '5kg cabin bag' },
      stops: { kk: 'Тікелей рейс', ru: 'Прямой рейс', en: 'Non-stop' },
      priceKzt: Math.round(base * 0.72) * passengers,
      date,
    },
    {
      id: `flt-dv-${from}-${to}`,
      favType: 'flight',
      airline: 'SCAT Airlines',
      flightCode: isDomestic ? 'DV 714' : 'DV 821',
      from,
      to,
      departTime: '20:10',
      arriveTime: isDomestic ? '21:55' : '00:55',
      duration: isDomestic
        ? { kk: '1 сағ 45 мин', ru: '1 ч 45 мин', en: '1h 45m' }
        : { kk: '4 сағ 45 мин', ru: '4 ч 45 мин', en: '4h 45m' },
      baggage: { kk: 'Жүк 20 кг қосылған', ru: 'Багаж 20 кг включён', en: '20kg baggage included' },
      stops: { kk: 'Тікелей рейс', ru: 'Прямой рейс', en: 'Non-stop' },
      priceKzt: Math.round(base * 0.88) * passengers,
      date,
    },
  ];
}

export function buildTrainSearchOptions(
  from: string,
  to: string,
  date: string
): TravelRailOption[] {
  return [
    {
      id: `trn-talgo-${from}-${to}`,
      favType: 'rail',
      trainNumber: '003Т',
      trainName: { kk: 'Тұлпар-Тальго (Жүрдек)', ru: 'Тулпар-Тальго · Скоростной', en: 'Tulpar-Talgo Express' },
      from,
      to,
      departTime: '19:45',
      arriveTime: '08:15',
      duration: { kk: '12 сағ 30 мин', ru: '12 ч 30 мин', en: '12h 30m' },
      carriageClass: { kk: 'Турист / Бизнес купе', ru: 'Турист / Купе', en: 'Tourist / Sleeper' },
      seatsLeft: 18,
      priceKzt: 18900,
      date,
    },
    {
      id: `trn-kupe-${from}-${to}`,
      favType: 'rail',
      trainNumber: '015Х',
      trainName: { kk: 'Жібек Жолы (Жаңа вагондар)', ru: 'Жибек Жолы · Купейный', en: 'Silk Way Standard' },
      from,
      to,
      departTime: '21:30',
      arriveTime: '14:10',
      duration: { kk: '16 ч 40 мин', ru: '16 ч 40 мин', en: '16h 40m' },
      carriageClass: { kk: 'Купе (кондиционер, Wi-Fi)', ru: 'Купе (кондиционер)', en: 'Compartment A/C' },
      seatsLeft: 24,
      priceKzt: 14200,
      date,
    },
    {
      id: `trn-platz-${from}-${to}`,
      favType: 'rail',
      trainNumber: '043Ц',
      trainName: { kk: 'ҚТЖ Фирмалық пойызы', ru: 'КТЖ Фирменный · Плацкарт', en: 'KTZ Regional Rail' },
      from,
      to,
      departTime: '11:20',
      arriveTime: '05:45',
      duration: { kk: '18 сағ 25 мин', ru: '18 ч 25 мин', en: '18h 25m' },
      carriageClass: { kk: 'Плацкарт', ru: 'Плацкарт', en: 'Open Berth' },
      seatsLeft: 42,
      priceKzt: 8600,
      date,
    },
  ];
}
