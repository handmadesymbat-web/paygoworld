import { ActiveModule, LocalizedText } from '../types';
import { MEDIA } from './mediaAssets';

/* -------------------- 1. CITY GUIDE (ГИД) -------------------- */
export type GuideCategoryId = 'all' | 'cinema' | 'concerts' | 'places' | 'landmarks';

export interface GuideRouteStop {
  title: LocalizedText;
  detail: LocalizedText;
  eta: string;
}

export interface GuideItem {
  id: string;
  category: Exclude<GuideCategoryId, 'all'>;
  city: string;
  title: LocalizedText;
  venue: string;
  address: string;
  schedule: LocalizedText;
  priceKzt: number;
  rating: number;
  image: string;
  description: LocalizedText;
  routeSummary: LocalizedText;
  routeStops: GuideRouteStop[];
}

export const GUIDE_ITEMS: GuideItem[] = [
  {
    id: 'guide-cinema-imax',
    category: 'cinema',
    city: 'Алматы',
    title: {
      kk: 'IMAX Премьера: Дала сақшысы (4K Laser)',
      ru: 'IMAX Премьера: Страж Великой Степи',
      en: 'IMAX Premiere: Guardian of the Steppe',
    },
    venue: 'Chaplin Mega Alma-Ata IMAX',
    address: 'ул. Розыбакиева, 247А',
    schedule: { kk: 'Бүгін · 19:30, 21:45', ru: 'Сегодня · 19:30, 21:45', en: 'Today · 19:30, 21:45' },
    priceKzt: 3200,
    rating: 4.9,
    image: MEDIA.guideCinema,
    description: {
      kk: 'Dolby Atmos дыбысы мен үлкен IMAX залындағы кешкі көрсетілім.',
      ru: 'Вечерний сеанс в зале IMAX с объёмным звуком Dolby Atmos и VIP-креслами.',
      en: 'Evening IMAX screening with Dolby Atmos surround sound and luxury seating.',
    },
    routeSummary: {
      kk: 'Орталықтан 18 мин · Автобус №32, 70 немесе такси',
      ru: '18 мин от центра · Автобус №32, 70 или паркинг P2',
      en: '18 min from downtown · Bus #32, #70 or P2 parking',
    },
    routeStops: [
      {
        title: { kk: 'Шығу нүктесі: Абай даңғылы', ru: 'Старт: пр. Абая / Достык', en: 'Start: Abay Ave / Dostyk' },
        detail: { kk: 'Розыбакиев көшесіне дейін тіке бағыт', ru: 'Прямой выезд по пр. Абая в сторону Розыбакиева', en: 'Head west on Abay Ave toward Rozybakiev St' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Әл-Фараби айналма жолы', ru: 'Развязка аль-Фараби — Розыбакиева', en: 'Al-Farabi & Rozybakiev Junction' },
        detail: { kk: 'Оңтүстік кіреберіс, оң жақтағы P2 тұрағы', ru: 'Южный въезд к ТРЦ, правый заезд на паркинг P2', en: 'South entrance to mall, turn right into P2' },
        eta: '14 мин',
      },
      {
        title: { kk: 'Chaplin IMAX 3-қабат', ru: 'Chaplin IMAX, 3 этаж', en: 'Chaplin IMAX, 3rd Floor' },
        detail: { kk: 'PAYGO QR арқылы билетті сканерлеу', ru: 'Сканируйте электронный билет PAYGO QR у входа в зал', en: 'Scan your PAYGO QR ticket at the auditorium entrance' },
        eta: '18 мин',
      },
    ],
  },
  {
    id: 'guide-concert-arena',
    category: 'concerts',
    city: 'Алматы',
    title: {
      kk: 'Симфониялық рок және заманауи шоу — Almaty Arena',
      ru: 'Большой концерт: Симфония Степи Live',
      en: 'Live Arena Concert: Symphony of the Steppe',
    },
    venue: 'Almaty Arena',
    address: 'мкр. Нұркент, 7',
    schedule: { kk: 'Сенбі · 20:00', ru: 'Суббота · 20:00', en: 'Saturday · 20:00' },
    priceKzt: 12000,
    rating: 4.8,
    image: MEDIA.guideConcert,
    description: {
      kk: '60 музыканттан тұратын оркестр, жарық шоуы және жанды дауыс.',
      ru: 'Живой звук оркестра из 60 музыкантов, световое шоу и приглашённые хедлайнеры.',
      en: '60-piece live orchestra, arena light design, and guest headliners.',
    },
    routeSummary: {
      kk: '25 мин · Рысқұлов даңғылы бойымен, арнайы шаттлдар',
      ru: '25 мин · По пр. Рыскулова, шаттлы от м. Бауыржана Момышулы',
      en: '25 min · Via Ryskulov Ave, shuttle buses from Momyshuly Metro',
    },
    routeStops: [
      {
        title: { kk: 'Метро: Бауыржан Момышұлы', ru: 'Метро им. Бауыржана Момышулы', en: 'B. Momyshuly Metro Station' },
        detail: { kk: 'Солтүстік шығу, №7 шаттл аялдамасы', ru: 'Северный выход, посадка на экспресс-шаттл к арене', en: 'North exit, express shuttle stop to arena' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Момышұлы — Рысқұлов қиылысы', ru: 'Пересечение Момышулы — Рыскулова', en: 'Momyshuly & Ryskulov Intersection' },
        detail: { kk: 'Универсиада бульварына бұрылыс', ru: 'Поворот на бульвар к спортивному комплексу', en: 'Turn toward the sports boulevard' },
        eta: '12 мин',
      },
      {
        title: { kk: 'Almaty Arena, Сектор А', ru: 'Almaty Arena, Главный вход А', en: 'Almaty Arena, Gate A' },
        detail: { kk: 'Есіктер 18:30-дан бастап ашық', ru: 'Открытие дверей с 18:30, гардероб на 1 уровне', en: 'Doors open 18:30, cloakroom on Level 1' },
        eta: '18 мин',
      },
    ],
  },
  {
    id: 'guide-shymbulak-ridge',
    category: 'landmarks',
    city: 'Алматы',
    title: {
      kk: 'Медеу — Шымбұлақ тау бағыты (3200 м)',
      ru: 'Медеу — Шымбулак: Горный маршрут (3200 м)',
      en: 'Medeu to Shymbulak Alpine Ridge (3,200 m)',
    },
    venue: 'Медеу және Шымбұлақ курорты',
    address: 'ул. Горная, 465',
    schedule: { kk: 'Күн сайын · 08:30–18:00', ru: 'Ежедневно · 08:30–18:00', en: 'Daily · 08:30–18:00' },
    priceKzt: 5500,
    rating: 5.0,
    image: MEDIA.guideMountains,
    description: {
      kk: 'Аспалы жол, панорамалық терраса, тау шаңғысы мен кофеханалар.',
      ru: 'Канатная дорога до Талгарского перевала, смотровые площадки и горные рестораны.',
      en: 'Gondola ascent to Talgar Pass, panoramic decks, and alpine dining.',
    },
    routeSummary: {
      kk: '30 мин · Достық даңғылы бойымен, №12 экспресс автобус',
      ru: '30 мин · По пр. Достык, эко-автобус №12 от гостиницы Казахстан',
      en: '30 min · Up Dostyk Ave via Eco-Bus #12 from Hotel Kazakhstan',
    },
    routeStops: [
      {
        title: { kk: 'Қазақстан қонақ үйі аялдамасы', ru: 'Остановка «Гостиница Казахстан»', en: 'Hotel Kazakhstan Bus Stop' },
        detail: { kk: '№12 эко-автобусқа отыру (әр 15 мин сайын)', ru: 'Посадка на эко-автобус №12 (интервал 15 мин)', en: 'Board Eco-Bus #12 (every 15 mins)' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Медеу базалық станциясы (1691 м)', ru: 'Базовая станция «Медеу» (1691 м)', en: 'Medeu Gondola Base (1,691 m)' },
        detail: { kk: 'Гондола арқылы Шымбұлаққа көтерілу', ru: 'Подъём на гондоле над сосновым ущельем', en: 'Cable car ascent over pine gorge' },
        eta: '25 мин',
      },
      {
        title: { kk: 'Талғар асуы (3200 м)', ru: 'Талгарский перевал (3200 м)', en: 'Talgar Pass Summit (3,200 m)' },
        detail: { kk: 'Шыңдар панорамасы және шайхана', ru: 'Панорамная площадка ледников Заилийского Алатау', en: 'Glacier viewpoint & mountain tea terrace' },
        eta: '45 мин',
      },
    ],
  },
  {
    id: 'guide-astana-boulevard',
    category: 'places',
    city: 'Астана',
    title: {
      kk: 'Нұржол бульвары және Бәйтерек кешкі серуені',
      ru: 'Вечерняя прогулка: Бульвар Нуржол и Байтерек',
      en: 'Evening Walk: Nurzhol Boulevard & Baiterek',
    },
    venue: 'Бәйтерек монументі',
    address: 'б-р Нұржол, 14',
    schedule: { kk: 'Күн сайын · 10:00–22:00', ru: 'Ежедневно · 10:00–22:00', en: 'Daily · 10:00–22:00' },
    priceKzt: 2000,
    rating: 4.9,
    image: MEDIA.guideLandmark,
    description: {
      kk: 'Астананың жүрегіндегі сәулет өнері, жарық субұрқақтары мен панорамалық шолу алаңы.',
      ru: 'Пешеходный маршрут по главной оси левого берега, панорама 97 м и уютные кофейни.',
      en: 'Pedestrian promenade along the Left Bank axis, 97m observation deck & cafes.',
    },
    routeSummary: {
      kk: '20 мин · Мәңгілік Ел даңғылы, жаяу маршрут 2.4 км',
      ru: '20 мин · Пеший маршрут 2.4 км от Хан Шатыра до Акорды',
      en: '20 min · 2.4 km scenic walk from Khan Shatyr to Akorda',
    },
    routeStops: [
      {
        title: { kk: 'Хан Шатыр саябағы', ru: 'Парк у ТРЦ Хан Шатыр', en: 'Khan Shatyr Park' },
        detail: { kk: 'Дөңгелек алаң арқылы шығысқа қарай', ru: 'Начало променада через Круглую площадь', en: 'Begin walk east across Round Square' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Бәйтерек монументі (97 м)', ru: 'Монумент Байтерек (97 м)', en: 'Baiterek Tower (97 m)' },
        detail: { kk: 'Шолу алаңына көтерілу (PAYGO QR билет)', ru: 'Подъём на смотровую сферу, вход по PAYGO QR', en: 'Lift to observation sphere via PAYGO QR' },
        eta: '15 мин',
      },
      {
        title: { kk: 'Сулы-жасыл бульвар субұрқақтары', ru: 'Поющие фонтаны бульвара', en: 'Singing Fountains Plaza' },
        detail: { kk: 'Кешкі жарық шоуы 20:30-да', ru: 'Вечерняя подсветка и кофейни террасы', en: 'Evening illumination & terrace cafes' },
        eta: '25 мин',
      },
    ],
  },
  {
    id: 'guide-gastro-evening',
    category: 'places',
    city: 'Алматы',
    title: {
      kk: 'Панфилов жаяу жүргіншілер көшесі және Гастро-тур',
      ru: 'Куда сходить: Улица Панфилова и Гастро-вечер',
      en: 'Where to Go: Panfilov Street & Gastro Evening',
    },
    venue: 'Арбат & Панфилов көшесі',
    address: 'ул. Панфилова, 92–114',
    schedule: { kk: 'Күн сайын · 12:00–23:30', ru: 'Ежедневно · 12:00–23:30', en: 'Daily · 12:00–23:30' },
    priceKzt: 4500,
    rating: 4.8,
    image: MEDIA.foodFeast,
    description: {
      kk: 'Тарихи ғимараттар, көше музыканттары, авторлық кофеханалар және ұлттық асхана.',
      ru: 'Атмосферный променад среди фонтанов, уличных музыкантов, кофеен и ресторанов.',
      en: 'Historic promenade with fountains, street musicians, coffee houses, and dining.',
    },
    routeSummary: {
      kk: '10 мин · Метро «Жібек жолы» / «Алмалы» станциясы',
      ru: '10 мин · Пешком от станций метро «Жибек Жолы» или «Алмалы»',
      en: '10 min · Walk from Zhibek Zholy or Almaly Metro',
    },
    routeStops: [
      {
        title: { kk: 'Метро «Жібек жолы»', ru: 'Станция метро «Жибек Жолы»', en: 'Zhibek Zholy Metro' },
        detail: { kk: 'Жібек жолы Арбатына шығу', ru: 'Выход на пешеходный Арбат', en: 'Exit onto Arbat pedestrian street' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Панфилов — Бөгенбай батыр', ru: 'Аллея Панфилова — Богенбай батыра', en: 'Panfilov Alley' },
        detail: { kk: 'Абай театры сквері мен кофеханалар', ru: 'Сквер у Театра им. Абая и уютные террасы', en: 'Abay Opera Square & sidewalk cafes' },
        eta: '12 мин',
      },
    ],
  },
  {
    id: 'guide-shymkent-citadel',
    category: 'landmarks',
    city: 'Шымкент',
    title: {
      kk: 'Ескі қалашық (Цитадель) және Арбат саябағы',
      ru: 'Древнее городище Цитадель и Арбат Шымкента',
      en: 'Old Shymkent Citadel & Arbat Park',
    },
    venue: 'Shymkent Citadel',
    address: 'пл. Ордабасы, 1',
    schedule: { kk: 'Күн сайын · 09:00–21:00', ru: 'Ежедневно · 09:00–21:00', en: 'Daily · 09:00–21:00' },
    priceKzt: 1500,
    rating: 4.7,
    image: MEDIA.travelAntalya,
    description: {
      kk: '2200 жылдық тарихы бар ашық аспан астындағы мұражай және қолөнер жәрмеңкесі.',
      ru: 'Музей под открытым небом с панорамой старого города, амфитеатром и ремёслами.',
      en: 'Open-air archaeological museum, amphitheater, and artisan crafts bazaar.',
    },
    routeSummary: {
      kk: '15 мин · Ордабасы алаңынан батысқа қарай',
      ru: '15 мин · От площади Ордабасы вверх по исторической лестнице',
      en: '15 min · Walk up from Ordabasy Square',
    },
    routeStops: [
      {
        title: { kk: 'Ордабасы алаңы', ru: 'Площадь Ордабасы', en: 'Ordabasy Square' },
        detail: { kk: 'Қошқар ата өзені жағалауы арқылы', ru: 'Прогулка вдоль набережной реки Кошкар-Ата', en: 'Stroll along Koshkar-Ata riverfront' },
        eta: '0 мин',
      },
      {
        title: { kk: 'Шымкент Цитаделі', ru: 'Смотровая башня Цитадели', en: 'Citadel Watchtower' },
        detail: { kk: 'Кешкі күн бату көрінісі', ru: 'Панорамный вид на город на закате', en: 'Sunset panoramic city view' },
        eta: '15 мин',
      },
    ],
  },
];

/* -------------------- 2. PROMOTIONS & DEALS (АКЦИИ) -------------------- */
export type PromoFilterId = 'all' | 'cashback' | 'installment' | 'discounts';

export interface PromoOffer {
  id: string;
  category: Exclude<PromoFilterId, 'all'>;
  partner: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  badgeText: LocalizedText;
  validUntil: LocalizedText;
  promoCode: string;
  accentGradient: string;
  targetModule: ActiveModule;
  terms: LocalizedText;
}

export const PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'promo-0012',
    category: 'installment',
    partner: 'PAYGO Магазин',
    title: {
      kk: 'Барлық электроникаға 0-0-12 Бөліп төлеу',
      ru: 'Рассрочка 0-0-12 на технику и товары для дома',
      en: '0-0-12 Zero-Interest Installments Storewide',
    },
    subtitle: {
      kk: 'Алғашқы жарнасыз және артық төлемсіз 12 айға бөліп алыңыз',
      ru: 'Без первоначального взноса и переплат на смартфоны, ноутбуки и мебель',
      en: 'No down payment and 0% markup on phones, laptops, and home goods',
    },
    badgeText: { kk: '0-0-12', ru: '0-0-12', en: '0-0-12' },
    validUntil: { kk: '31 желтоқсанға дейін', ru: 'До 31 декабря', en: 'Until Dec 31' },
    promoCode: 'PAYGO0012',
    accentGradient: 'from-[#2563EB] to-[#1E3A8A]',
    targetModule: 'shop',
    terms: {
      kk: '50 000 ₸ бастап тапсырыстарға жарамды',
      ru: 'Действует на заказы от 50 000 ₸ в PAYGO Магазине',
      en: 'Valid on orders from 50,000 ₸ in PAYGO Marketplace',
    },
  },
  {
    id: 'promo-cashback-15',
    category: 'cashback',
    partner: 'PAYGO QR · Кофеханалар мен АЗС',
    title: {
      kk: 'PAYGO QR арқылы төлемге 15% Кэшбэк',
      ru: 'Повышенный кэшбэк до 15% с PAYGO QR',
      en: 'Up to 15% Cashback with PAYGO QR',
    },
    subtitle: {
      kk: 'Серіктес кофеханаларда, АЗС және дәріханаларда QR-мен төлеңіз',
      ru: 'Оплачивайте кофе, топливо на АЗС и аптеки через PAYGO QR и получайте бонусы',
      en: 'Pay at partner cafes, fuel stations, and pharmacies via PAYGO QR',
    },
    badgeText: { kk: '15% Кэшбэк', ru: '15% Кэшбэк', en: '15% Cashback' },
    validUntil: { kk: 'Жұма–Жексенбі күндері', ru: 'Каждую Пт–Вс', en: 'Every Fri–Sun' },
    promoCode: 'QRBONUS15',
    accentGradient: 'from-[#059669] to-[#047857]',
    targetModule: 'qr',
    terms: {
      kk: 'Күніне 10 000 ₸ дейін бонус қайтарылады',
      ru: 'Максимальный бонус — 10 000 ₸ в сутки на карту PAYGO Gold',
      en: 'Up to 10,000 ₸ cashback daily to PAYGO Gold',
    },
  },
  {
    id: 'promo-food-25',
    category: 'discounts',
    partner: 'PAYGO Тағам',
    title: {
      kk: 'Алғашқы 3 тапсырысқа 25% жеңілдік + Тегін жеткізу',
      ru: 'Скидка 25% в ресторанах + Бесплатная доставка',
      en: '25% Off Partner Kitchens + Free Delivery',
    },
    subtitle: {
      kk: 'Qazaq Dastarkhan, Steppe Grill және Navat мейрамханаларынан тапсырыс беріңіз',
      ru: 'Горячие сеты и национальная кухня за 30 минут по промокоду',
      en: 'Hot combos & local dishes delivered in 30 min with promo code',
    },
    badgeText: { kk: '-25% Жеңілдік', ru: 'Скидка -25%', en: '25% OFF' },
    validUntil: { kk: 'Ай соңына дейін', ru: 'До конца месяца', en: 'End of month' },
    promoCode: 'TASTY25',
    accentGradient: 'from-[#EA580C] to-[#C2410C]',
    targetModule: 'food',
    terms: {
      kk: '3 500 ₸ жоғары тапсырыстарға',
      ru: 'При заказе от 3 500 ₸ в разделе «Еда»',
      en: 'On Food orders starting from 3,500 ₸',
    },
  },
  {
    id: 'promo-pharmacy-10',
    category: 'cashback',
    partner: 'Europharma & PAYGO Аптека',
    title: {
      kk: 'Дәрумендер мен дәрі-дәрмекке 10% Бонус',
      ru: '10% Кэшбэк в сети аптек и PAYGO Аптека',
      en: '10% Cashback at Partner Pharmacies',
    },
    subtitle: {
      kk: 'Күнделікті дәрумендер, балалар тауарлары және алғашқы көмек жиынтықтары',
      ru: 'На все витамины, средства для иммунитета и доставку за 45 минут',
      en: 'Applicable to vitamins, family care, and 45-min express delivery',
    },
    badgeText: { kk: '10% Бонус', ru: '10% Бонус', en: '10% Bonus' },
    validUntil: { kk: 'Күн сайын жарамды', ru: 'Действует ежедневно', en: 'Valid daily' },
    promoCode: 'HEALTH10',
    accentGradient: 'from-[#16A34A] to-[#15803D]',
    targetModule: 'pharmacy',
    terms: {
      kk: 'PAYGO QR немесе онлайн тапсырыс кезінде',
      ru: 'При оплате через PAYGO Аптека или QR на кассе',
      en: 'Valid online or via PAYGO QR at checkout',
    },
  },
  {
    id: 'promo-travel-006',
    category: 'installment',
    partner: 'PAYGO Travel',
    title: {
      kk: 'Дубай және Анталия турларына 0-0-12 Бөліп төлеу',
      ru: 'Туры в Дубай и Анталью в рассрочку 0-0-12',
      en: 'Dubai & Antalya Tour Packages at 0-0-12',
    },
    subtitle: {
      kk: 'Қонақ үй + тікелей рейс + трансфер 0% үстемемен',
      ru: 'Авиаперелёт, отель 5★ и страховка без переплаты на 12 месяцев',
      en: 'Flights, 5★ hotel & transfer split across 12 months with 0% interest',
    },
    badgeText: { kk: 'Travel 0-0-12', ru: 'Travel 0-0-12', en: 'Travel 0-0-12' },
    validUntil: { kk: 'Орындар саны шектеулі', ru: 'Спецтариф сезона', en: 'Seasonal offer' },
    promoCode: 'FLY0012',
    accentGradient: 'from-[#0EA5E9] to-[#0369A1]',
    targetModule: 'travel',
    terms: {
      kk: 'PAYGO Gold иелеріне лезде мақұлдау',
      ru: 'Моментальное оформление заявки через Travel-консьерж',
      en: 'Instant application via PAYGO Travel concierge',
    },
  },
  {
    id: 'promo-fuel-discount',
    category: 'discounts',
    partner: 'Qazaq Oil & Helios АЗС',
    title: {
      kk: 'АИ-95 жанармайына литріне -12 ₸ + 5% Кэшбэк',
      ru: 'Скидка -12 ₸/л на АИ-95 + 5% кэшбэк на АЗС',
      en: '-12 ₸/L on Fuel + 5% Cashback at Stations',
    },
    subtitle: {
      kk: 'Көліктен шықпай-ақ PAYGO Maps арқылы жанармай құю колонкасын төлеңіз',
      ru: 'Находите ближайшую АЗС в PAYGO Maps и оплачивайте топливо по QR',
      en: 'Locate nearby fuel stations in PAYGO Maps and pay via QR',
    },
    badgeText: { kk: '-12 ₸/л', ru: '-12 ₸/л', en: '-12 ₸/L' },
    validUntil: { kk: 'Тұрақты серіктестік', ru: 'Постоянная акция', en: 'Ongoing partner deal' },
    promoCode: 'FUEL12',
    accentGradient: 'from-[#1E293B] to-[#0F172A]',
    targetModule: 'maps',
    terms: {
      kk: 'Күніне 60 литрге дейін',
      ru: 'До 60 литров в сутки на всех АЗС-партнёрах',
      en: 'Up to 60L per day at partner stations',
    },
  },
];

/* -------------------- 3. JOBS (РАБОТА) -------------------- */
export type JobScheduleId = 'all' | 'full' | 'flexible' | 'remote' | 'shift';

export interface JobVacancy {
  id: string;
  title: LocalizedText;
  company: string;
  city: string;
  salaryMinKzt: number;
  salaryMaxKzt: number;
  schedule: Exclude<JobScheduleId, 'all'>;
  experience: LocalizedText;
  description: LocalizedText;
  tags: string[];
  hrPhone: string;
  postedAt: LocalizedText;
}

export const JOB_VACANCIES: JobVacancy[] = [
  {
    id: 'job-frontend-senior',
    title: {
      kk: 'Senior Frontend-әзірлеуші (React / TypeScript)',
      ru: 'Senior Frontend-разработчик (React / TypeScript)',
      en: 'Senior Frontend Engineer (React / TypeScript)',
    },
    company: 'PAYGO FinTech Lab',
    city: 'Алматы',
    salaryMinKzt: 950000,
    salaryMaxKzt: 1450000,
    schedule: 'remote',
    experience: { kk: '3+ жыл', ru: 'От 3 лет', en: '3+ years' },
    description: {
      kk: 'Super App интерфейстерін, дизайн жүйесін және жоғары жүктемелі төлем модулдерін әзірлеу.',
      ru: 'Разработка высоконагруженных финтех-интерфейсов, платёжных сценариев и дизайн-системы.',
      en: 'Build high-throughput fintech UIs, payment flows, and design system modules.',
    },
    tags: ['React 19', 'TypeScript', 'Tailwind CSS'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: 'Бүгін', ru: 'Сегодня', en: 'Today' },
  },
  {
    id: 'job-sales-b2b',
    title: {
      kk: 'Серіктестермен жұмыс жөніндегі менеджер (PAYGO QR)',
      ru: 'Менеджер по подключению партнёров PAYGO QR',
      en: 'B2B Partner Manager (PAYGO QR)',
    },
    company: 'PAYGO Merchant Network',
    city: 'Астана',
    salaryMinKzt: 420000,
    salaryMaxKzt: 680000,
    schedule: 'full',
    experience: { kk: '1–3 жыл', ru: '1–3 года', en: '1–3 years' },
    description: {
      kk: 'Бөлшек сауда желілерін, мейрамханаларды PAYGO QR және 0-0-12 бөліп төлеу жүйесіне қосу.',
      ru: 'Привлечение торговых точек и ресторанов к PAYGO QR и рассрочке 0-0-12. Фикс + бонус.',
      en: 'Onboard retail and hospitality merchants to PAYGO QR & 0-0-12 installments.',
    },
    tags: ['B2B', 'Fintech', 'CRM'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: 'Кеше', ru: 'Вчера', en: 'Yesterday' },
  },
  {
    id: 'job-courier-express',
    title: {
      kk: 'PAYGO Express Курьері (Күнделікті төлем)',
      ru: 'Курьер PAYGO Express (Авто / Мото / Пеший)',
      en: 'PAYGO Express Courier (Daily Payouts)',
    },
    company: 'PAYGO Logistics',
    city: 'Алматы',
    salaryMinKzt: 280000,
    salaryMaxKzt: 490000,
    schedule: 'flexible',
    experience: { kk: 'Тәжірибесіз', ru: 'Без опыта', en: 'No experience' },
    description: {
      kk: 'Магазин, Аптека және Тағам тапсырыстарын жылдам жеткізу. Бос кесте, күнделікті табыс.',
      ru: 'Доставка заказов Магазина, Аптеки и Еды по удобному району. Свободный график и выплаты.',
      en: 'Deliver Marketplace, Pharmacy & Food orders on your own schedule with daily payouts.',
    },
    tags: ['Гибкий график', 'Ежедневные выплаты'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: 'Бүгін', ru: 'Сегодня', en: 'Today' },
  },
  {
    id: 'job-product-designer',
    title: {
      kk: 'UX/UI Дизайнер (Mobile Super App)',
      ru: 'Продуктовый UX/UI дизайнер (Mobile App)',
      en: 'Product UX/UI Designer (Mobile App)',
    },
    company: 'Nomad Digital Studio',
    city: 'Астана',
    salaryMinKzt: 650000,
    salaryMaxKzt: 920000,
    schedule: 'remote',
    experience: { kk: '2+ жыл', ru: 'От 2 лет', en: '2+ years' },
    description: {
      kk: 'Мобильді қосымша экрандарын жобалау, CJM құру және интерактивті прототиптер жасау.',
      ru: 'Проектирование пользовательских сценариев, прототипирование в Figma, работа с исследованиями.',
      en: 'Design mobile flows, Figma prototypes, and conduct usability testing.',
    },
    tags: ['Figma', 'Design Systems', 'Mobile UX'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: '2 күн бұрын', ru: '2 дня назад', en: '2 days ago' },
  },
  {
    id: 'job-barista-specialty',
    title: {
      kk: 'Аға бариста (Specialty Coffee)',
      ru: 'Старший бариста в сеть кофеен',
      en: 'Lead Barista (Specialty Coffee)',
    },
    company: 'Steppe Roasters',
    city: 'Алматы',
    salaryMinKzt: 260000,
    salaryMaxKzt: 360000,
    schedule: 'shift',
    experience: { kk: '1 жылдан бастап', ru: 'От 1 года', en: '1+ year' },
    description: {
      kk: '2/2 ауысымды кесте, ресми тіркеу, латте-арт және жаңа команданы оқыту.',
      ru: 'График 2/2, официальное оформление, премии за выполнение плана и обучение.',
      en: '2/2 shift schedule, official employment, bonuses, and team training.',
    },
    tags: ['2/2 Смена', 'Официально', 'Питание'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: '3 күн бұрын', ru: '3 дня назад', en: '3 days ago' },
  },
  {
    id: 'job-accountant-1c',
    title: {
      kk: 'Бас бухгалтер (1С 8.3 / Салық есебі)',
      ru: 'Бухгалтер по налогам и расчётам (1С 8.3)',
      en: 'Senior Accountant (1C 8.3 & Tax)',
    },
    company: 'Qazaq Retail Group',
    city: 'Шымкент',
    salaryMinKzt: 480000,
    salaryMaxKzt: 620000,
    schedule: 'full',
    experience: { kk: '3+ жыл', ru: 'От 3 лет', en: '3+ years' },
    description: {
      kk: 'Толық есептілік, ЭСФ/СНТ жүргізу, 5/2 жұмыс аптасы, заманауи кеңсе.',
      ru: 'Ведение налоговой отчётности, ЭСФ/СНТ, расчёт зарплаты. График 5/2 в центре города.',
      en: 'Tax reporting, e-invoicing, payroll management. 5/2 full-time office role.',
    },
    tags: ['1С 8.3', 'ЭСФ', '5/2'],
    hrPhone: '+7 708 751 6085',
    postedAt: { kk: '4 күн бұрын', ru: '4 дня назад', en: '4 days ago' },
  },
];

/* -------------------- 4. PAYGO MAPS -------------------- */
export type MapCategoryId = 'all' | 'atm' | 'qr_partner' | 'cafe' | 'fuel' | 'pharmacy';

export interface MapLocationPoint {
  id: string;
  category: Exclude<MapCategoryId, 'all'>;
  city: 'Алматы' | 'Астана' | 'Шымкент';
  name: string;
  address: string;
  hours: LocalizedText;
  cashbackOrNote: LocalizedText;
  distanceKm: number;
  etaMin: number;
  x: number; // 0..1000 SVG canvas
  y: number; // 0..600 SVG canvas
  phone: string;
}

export const MAP_LOCATIONS: MapLocationPoint[] = [
  // ALMATY
  {
    id: 'map-alm-atm-1',
    category: 'atm',
    city: 'Алматы',
    name: 'PAYGO Банкомат 24/7 — Mega Alma-Ata',
    address: 'ул. Розыбакиева, 247А',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: 'KZT / USD беру және салу · 0% комиссия', ru: 'Выдача и приём KZT/USD · 0% комиссия', en: 'Cash in/out KZT/USD · 0% fee' },
    distanceKm: 0.6,
    etaMin: 7,
    x: 245,
    y: 410,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-atm-2',
    category: 'atm',
    city: 'Алматы',
    name: 'PAYGO Банкомат — Esentai Mall',
    address: 'пр. Аль-Фараби, 77/8',
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    cashbackOrNote: { kk: 'NFC және QR арқылы қолма-қол алу', ru: 'Снятие наличных по QR и NFC', en: 'QR & NFC cardless withdrawal' },
    distanceKm: 1.4,
    etaMin: 12,
    x: 560,
    y: 445,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-qr-1',
    category: 'qr_partner',
    city: 'Алматы',
    name: 'Technodom Flagship (PAYGO QR)',
    address: 'ул. Толе би, 189',
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    cashbackOrNote: { kk: '0-0-12 Бөліп төлеу + 5% PAYGO Бонус', ru: 'Рассрочка 0-0-12 + 5% бонус PAYGO QR', en: '0-0-12 Installment + 5% PAYGO Bonus' },
    distanceKm: 0.9,
    etaMin: 9,
    x: 340,
    y: 230,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-qr-2',
    category: 'qr_partner',
    city: 'Алматы',
    name: 'Magnum Super — Достык',
    address: 'пр. Достык, 109Б',
    hours: { kk: '08:00 – 23:00', ru: '08:00 – 23:00', en: '08:00 – 23:00' },
    cashbackOrNote: { kk: 'PAYGO QR арқылы 3% кэшбэк', ru: '3% кэшбэк при оплате PAYGO QR', en: '3% cashback via PAYGO QR' },
    distanceKm: 1.8,
    etaMin: 14,
    x: 745,
    y: 300,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-cafe-1',
    category: 'cafe',
    city: 'Алматы',
    name: 'Coffee Boom — Панфилова',
    address: 'ул. Панфилова, 102',
    hours: { kk: '08:00 – 00:00', ru: '08:00 – 00:00', en: '08:00 – 00:00' },
    cashbackOrNote: { kk: '15% демалыс кэшбэгі · PAYGO QR', ru: '15% кэшбэк по выходным · PAYGO QR', en: '15% weekend cashback · PAYGO QR' },
    distanceKm: 1.1,
    etaMin: 11,
    x: 640,
    y: 195,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-cafe-2',
    category: 'cafe',
    city: 'Алматы',
    name: 'Qazaq Dastarkhan — Абай',
    address: 'пр. Абая, 52',
    hours: { kk: '11:00 – 23:30', ru: '11:00 – 23:30', en: '11:00 – 23:30' },
    cashbackOrNote: { kk: 'Ұлттық тағамдар · QR шот төлеу', ru: 'Национальная кухня · Оплата счёта по QR', en: 'National cuisine · Pay table bill by QR' },
    distanceKm: 0.4,
    etaMin: 5,
    x: 470,
    y: 295,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-fuel-1',
    category: 'fuel',
    city: 'Алматы',
    name: 'Qazaq Oil АЗС №14',
    address: 'пр. Аль-Фараби, 118',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: 'АИ-95 -12 ₸/л + 5% PAYGO QR кэшбэк', ru: 'АИ-95 -12 ₸/л + 5% кэшбэк PAYGO QR', en: 'AI-95 -12 ₸/L + 5% PAYGO QR cashback' },
    distanceKm: 2.2,
    etaMin: 8,
    x: 390,
    y: 475,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-fuel-2',
    category: 'fuel',
    city: 'Алматы',
    name: 'Helios АЗС — Сейфуллина',
    address: 'пр. Сейфуллина, 412',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: 'Колонкадан QR арқылы лезде төлеу', ru: 'Быстрая оплата на колонке через QR', en: 'Pay directly at pump via QR' },
    distanceKm: 2.7,
    etaMin: 10,
    x: 485,
    y: 120,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-pharm-1',
    category: 'pharmacy',
    city: 'Алматы',
    name: 'Europharma 24/7 — Гоголь',
    address: 'ул. Гоголя, 84',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: '10% бонус дәрумендерге · 45 мин жеткізу', ru: '10% бонус на витамины · Самовывоз 15 мин', en: '10% vitamin bonus · 15 min pickup' },
    distanceKm: 1.3,
    etaMin: 13,
    x: 705,
    y: 145,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-alm-pharm-2',
    category: 'pharmacy',
    city: 'Алматы',
    name: 'Садыхан Аптека — Тимирязева',
    address: 'ул. Тимирязева, 65',
    hours: { kk: '08:00 – 23:00', ru: '08:00 – 23:00', en: '08:00 – 23:00' },
    cashbackOrNote: { kk: 'PAYGO QR қабылданады · Рецепттік дәрілер', ru: 'Приём PAYGO QR · Рецептурный отдел', en: 'PAYGO QR accepted · Rx counter' },
    distanceKm: 0.8,
    etaMin: 8,
    x: 310,
    y: 350,
    phone: '+7 708 751 6085',
  },

  // ASTANA
  {
    id: 'map-ast-atm-1',
    category: 'atm',
    city: 'Астана',
    name: 'PAYGO Банкомат — ТРЦ Хан Шатыр',
    address: 'пр. Туран, 37',
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    cashbackOrNote: { kk: '0% комиссия KZT/USD', ru: '0% комиссия KZT/USD', en: '0% fee KZT/USD' },
    distanceKm: 1.1,
    etaMin: 10,
    x: 240,
    y: 310,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-ast-qr-1',
    category: 'qr_partner',
    city: 'Астана',
    name: 'MEGA Silk Way (PAYGO QR Партнер)',
    address: 'пр. Кабанбай батыра, 62',
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    cashbackOrNote: { kk: '0-0-12 Бөліп төлеу барлық бутиктерде', ru: 'Рассрочка 0-0-12 в 120+ бутиках', en: '0-0-12 across 120+ stores' },
    distanceKm: 2.3,
    etaMin: 14,
    x: 420,
    y: 470,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-ast-cafe-1',
    category: 'cafe',
    city: 'Астана',
    name: 'Navat Tea House — Нуржол',
    address: 'б-р Нуржол, 12',
    hours: { kk: '10:00 – 00:00', ru: '10:00 – 00:00', en: '10:00 – 00:00' },
    cashbackOrNote: { kk: '15% демалыс кэшбэгі · PAYGO QR', ru: '15% кэшбэк по выходным · PAYGO QR', en: '15% weekend cashback · PAYGO QR' },
    distanceKm: 0.5,
    etaMin: 6,
    x: 540,
    y: 280,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-ast-fuel-1',
    category: 'fuel',
    city: 'Астана',
    name: 'Qazaq Oil АЗС — Мангилик Ел',
    address: 'пр. Мангилик Ел, 44',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: '-12 ₸/л АИ-95 + 5% Кэшбэк', ru: '-12 ₸/л АИ-95 + 5% Кэшбэк', en: '-12 ₸/L AI-95 + 5% Cashback' },
    distanceKm: 1.9,
    etaMin: 7,
    x: 680,
    y: 390,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-ast-pharm-1',
    category: 'pharmacy',
    city: 'Астана',
    name: 'Europharma 24/7 — Достык',
    address: 'ул. Достык, 18',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: '10% PAYGO бонус', ru: '10% бонус PAYGO QR', en: '10% PAYGO QR bonus' },
    distanceKm: 0.9,
    etaMin: 8,
    x: 615,
    y: 210,
    phone: '+7 708 751 6085',
  },

  // SHYMKENT
  {
    id: 'map-shy-atm-1',
    category: 'atm',
    city: 'Шымкент',
    name: 'PAYGO Банкомат — Shymkent Plaza',
    address: 'пл. Аль-Фараби, 3/1',
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    cashbackOrNote: { kk: '0% комиссия KZT/USD', ru: '0% комиссия KZT/USD', en: '0% fee KZT/USD' },
    distanceKm: 0.7,
    etaMin: 8,
    x: 490,
    y: 290,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-shy-qr-1',
    category: 'qr_partner',
    city: 'Шымкент',
    name: 'Sulpak (PAYGO QR Партнер)',
    address: 'пр. Тауке хана, 88',
    hours: { kk: '10:00 – 21:00', ru: '10:00 – 21:00', en: '10:00 – 21:00' },
    cashbackOrNote: { kk: '0-0-12 Бөліп төлеу + 5% бонус', ru: 'Рассрочка 0-0-12 + 5% бонус', en: '0-0-12 + 5% bonus' },
    distanceKm: 1.3,
    etaMin: 11,
    x: 340,
    y: 245,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-shy-cafe-1',
    category: 'cafe',
    city: 'Шымкент',
    name: 'Samarkand Plov & Tea — Арбат',
    address: 'пр. Бейбитшилик, 14',
    hours: { kk: '10:00 – 23:30', ru: '10:00 – 23:30', en: '10:00 – 23:30' },
    cashbackOrNote: { kk: 'PAYGO QR · 15% кэшбэк', ru: 'PAYGO QR · 15% кэшбэк', en: 'PAYGO QR · 15% cashback' },
    distanceKm: 0.9,
    etaMin: 9,
    x: 615,
    y: 240,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-shy-fuel-1',
    category: 'fuel',
    city: 'Шымкент',
    name: 'Sinooil АЗС №8',
    address: 'пр. Байдибек би, 112',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: '-12 ₸/л АИ-95 + QR төлем', ru: '-12 ₸/л АИ-95 + QR оплата', en: '-12 ₸/L AI-95 + QR pay' },
    distanceKm: 2.1,
    etaMin: 9,
    x: 690,
    y: 410,
    phone: '+7 708 751 6085',
  },
  {
    id: 'map-shy-pharm-1',
    category: 'pharmacy',
    city: 'Шымкент',
    name: 'Зерде Аптека 24/7',
    address: 'пр. Республики, 41',
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    cashbackOrNote: { kk: '10% бонус PAYGO QR', ru: '10% бонус PAYGO QR', en: '10% PAYGO QR bonus' },
    distanceKm: 1.0,
    etaMin: 10,
    x: 390,
    y: 390,
    phone: '+7 708 751 6085',
  },
];
