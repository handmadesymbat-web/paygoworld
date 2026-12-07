import {
  ActiveModule,
  FoodCategoryId,
  FoodMenuItem,
  Language,
  LocalizedText,
  MobileOperatorId,
} from '../types';
import { MEDIA } from './mediaAssets';
export { SHOP_PRODUCTS as MARKETPLACE_PRODUCTS } from './shopData';

export const KASPI_LANGUAGE_LABELS: Record<Language, string> = {
  kk: 'Қазақша',
  ru: 'Русский',
  en: 'English',
};

export interface MainGridTile {
  id: ActiveModule;
  title: LocalizedText;
  subtitle: LocalizedText;
}

export const MAIN_GRID_TILES: MainGridTile[] = [
  {
    id: 'qr',
    title: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    subtitle: { kk: 'Төлеу / Аудару', ru: 'Оплата / Перевод', en: 'Pay / Transfer' },
  },
  {
    id: 'bank',
    title: { kk: 'Менің Банкім', ru: 'Мой Банк', en: 'My Bank' },
    subtitle: { kk: 'Шоттар және карта', ru: 'Счета и карты', en: 'Accounts & Card' },
  },
  {
    id: 'payments',
    title: { kk: 'Төлемдер', ru: 'Платежи', en: 'Payments' },
    subtitle: { kk: 'Байланыс, коммуналдық', ru: 'Связь и коммуналка', en: 'Mobile & Utilities' },
  },
  {
    id: 'transfers',
    title: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    subtitle: { kk: 'Телефон, картаға', ru: 'По номеру, на карту', en: 'Phone & Card' },
  },
  {
    id: 'shop',
    title: { kk: 'Магазин', ru: 'Магазин', en: 'Marketplace' },
    subtitle: { kk: 'Электроника, киім, үй', ru: 'Техника, одежда, дом', en: 'Tech, Fashion, Home' },
  },
  {
    id: 'pharmacy',
    title: { kk: 'Аптека', ru: 'Аптека', en: 'Pharmacy' },
    subtitle: { kk: 'Дәрі-дәрмек, рецепт', ru: 'Лекарства, рецепт', en: 'Medicines & Rx' },
  },
  {
    id: 'food',
    title: { kk: 'Тағам', ru: 'Еда', en: 'Food' },
    subtitle: { kk: 'Мейрамхана және жеткізу', ru: 'Рестораны и доставка', en: 'Restaurants & Delivery' },
  },
  {
    id: 'travel',
    title: { kk: 'Travel', ru: 'Travel', en: 'Travel' },
    subtitle: { kk: 'Әуе, ТЖ, турлар', ru: 'Авиа, Ж/Д, туры', en: 'Flights, Rail, Tours' },
  },
  {
    id: 'classifieds',
    title: { kk: 'Жарнамалар', ru: 'Объявления', en: 'Classifieds' },
    subtitle: { kk: 'Жұмыс, көлік, пәтер', ru: 'Работа, авто, жильё', en: 'Jobs, Auto, Realty' },
  },
  {
    id: 'guide',
    title: { kk: 'Гид', ru: 'Гид', en: 'City Guide' },
    subtitle: { kk: 'Кино, концерт, орындар', ru: 'Афиша, кино, маршруты', en: 'Events, Cinema, Spots' },
  },
  {
    id: 'promo',
    title: { kk: 'Акциялар', ru: 'Акции', en: 'Deals' },
    subtitle: { kk: 'Кэшбэк және 0-0-12', ru: 'Скидки, кэшбэк, 0-0-12', en: 'Cashback & 0-0-12' },
  },
  {
    id: 'jobs',
    title: { kk: 'Жұмыс', ru: 'Работа', en: 'Jobs' },
    subtitle: { kk: 'Вакансиялар мен түйіндеме', ru: 'Вакансии в ₸, резюме', en: 'Vacancies & Resume' },
  },
  {
    id: 'maps',
    title: { kk: 'PAYGO Maps', ru: 'PAYGO Maps', en: 'PAYGO Maps' },
    subtitle: { kk: 'Банкоматтар, QR, кафe', ru: 'Карта, банкоматы, QR', en: 'City Map & QR Spots' },
  },
  {
    id: 'gov',
    title: { kk: 'Мемқызметтер', ru: 'Госуслуги', en: 'Gov Services' },
    subtitle: { kk: '20 экожүйе қызметі', ru: 'Все 20 сервисов', en: 'All 20 Services' },
  },
];

export interface MobileOperator {
  id: MobileOperatorId;
  name: string;
  accentBg: string;
  accentText: string;
  tagline: LocalizedText;
}

export const MOBILE_OPERATORS: MobileOperator[] = [
  {
    id: 'altel',
    name: 'Altel',
    accentBg: 'bg-[#E6007E]',
    accentText: 'text-white',
    tagline: { kk: '5G / 4G ұялы байланыс', ru: 'Мобильная связь 5G/4G', en: '5G / 4G Mobile Top-Up' },
  },
  {
    id: 'tele2',
    name: 'Tele2',
    accentBg: 'bg-[#1A1A1A]',
    accentText: 'text-white',
    tagline: { kk: 'Тиімді тарифтер', ru: 'Выгодные тарифы', en: 'Mobile Balance Top-Up' },
  },
  {
    id: 'beeline',
    name: 'Beeline',
    accentBg: 'bg-[#FFD000]',
    accentText: 'text-[#1A1A1A]',
    tagline: { kk: 'Байланыс және интернет', ru: 'Связь и домашний интернет', en: 'Mobile & Fiber Top-Up' },
  },
  {
    id: 'activ',
    name: 'Activ',
    accentBg: 'bg-[#6D28D9]',
    accentText: 'text-white',
    tagline: { kk: 'Күнделікті теңгерім', ru: 'Пополнение баланса', en: 'Activ Balance Top-Up' },
  },
  {
    id: 'kcell',
    name: 'Kcell',
    accentBg: 'bg-[#5B21B6]',
    accentText: 'text-white',
    tagline: { kk: 'Бизнес және жеке нөмір', ru: 'Личный и корпоративный номер', en: 'Kcell Balance Top-Up' },
  },
];

export interface PromoBanner {
  id: string;
  targetModule: ActiveModule;
  title: LocalizedText;
  subtitle: LocalizedText;
  cta: LocalizedText;
  bgClass: string;
  textClass: string;
  accentClass: string;
}

export const PROMO_BANNERS: PromoBanner[] = [
  {
    id: 'banner-installment',
    targetModule: 'shop',
    title: { kk: '0-0-12 Бөліп төлеу', ru: 'Рассрочка 0-0-12', en: '0-0-12 Installments' },
    subtitle: {
      kk: 'Магазин тауарларына артық төлемсіз 12 айға дейін',
      ru: 'Электроника, одежда и товары для дома без переплаты',
      en: 'Electronics, fashion & home goods with 0% markup',
    },
    cta: { kk: 'Магазинге өту', ru: 'Перейти в Магазин', en: 'Open Marketplace' },
    bgClass: 'bg-[#2563EB]',
    textClass: 'text-white',
    accentClass: 'bg-white text-[#2563EB]',
  },
  {
    id: 'banner-travel',
    targetModule: 'travel',
    title: { kk: 'Тиімді саяхат', ru: 'Выгодный Travel', en: 'Smart Travel' },
    subtitle: {
      kk: 'Әуе және ТЖ билеттерін лезде брондау',
      ru: 'Авиа и Ж/Д билеты, туры с моментальным оформлением',
      en: 'Flights, rail tickets & curated tours with instant booking',
    },
    cta: { kk: 'Билет іздеу', ru: 'Найти билеты', en: 'Book Travel' },
    bgClass: 'bg-[#1A1A1A] dark:bg-slate-800',
    textClass: 'text-white',
    accentClass: 'bg-[#2563EB] text-white',
  },
  {
    id: 'banner-cashback',
    targetModule: 'classifieds',
    title: { kk: 'Жарнамалар және Вакансиялар', ru: 'Объявления и Вакансии', en: 'Classifieds & Jobs' },
    subtitle: {
      kk: 'Жұмыс берушіге бірден қоңырау шалыңыз немесе тегін жарнама беріңіз',
      ru: 'Звоните работодателям напрямую или размещайте объявления бесплатно',
      en: 'Call employers directly or post your ad for free',
    },
    cta: { kk: 'Жарнамаларға өту', ru: 'Открыть раздел', en: 'Browse Ads' },
    bgClass: 'bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700',
    textClass: 'text-[#1A1A1A] dark:text-slate-100',
    accentClass: 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white',
  },
];

// MARKETPLACE_PRODUCTS is exported from ./shopData above

export const FOOD_CATEGORIES: { id: FoodCategoryId; label: LocalizedText }[] = [
  { id: 'all', label: { kk: 'Барлығы', ru: 'Все блюда', en: 'All Food' } },
  { id: 'national', label: { kk: 'Ұлттық тағам', ru: 'Национальная', en: 'National' } },
  { id: 'combo', label: { kk: 'Комбо сеттер', ru: 'Комбо сеты', en: 'Combo Sets' } },
  { id: 'fastfood', label: { kk: 'Фастфуд', ru: 'Фастфуд', en: 'Fast Food' } },
  { id: 'drinks', label: { kk: 'Сусындар және шай', ru: 'Напитки и чай', en: 'Drinks & Tea' } },
];

export const FOOD_MENU_ITEMS: FoodMenuItem[] = [
  {
    id: 'food-plov',
    category: 'national',
    title: { kk: 'Ташкент Палауы + Ачичук салаты + Тандыр нан', ru: 'Плов по-ташкентски + Салат + Лепёшка', en: 'Central Asian Beef Pilaf & Fresh Salad Set' },
    restaurant: 'Qazaq Dastarkhan',
    subtitle: { kk: 'Сиыр еті · Ноқат · Мешіт тандыр наны', ru: 'Отборная говядина · Нут · Горячая лепёшка', en: 'Tender braised beef · Chickpeas · Tandoor bread' },
    priceKzt: 3850,
    prepEta: { kk: '30–40 мин', ru: '30–40 мин', en: '30–40 min' },
    image: MEDIA.foodFeast,
  },
  {
    id: 'food-manty',
    category: 'national',
    title: { kk: 'Қолдан жасалған Ірі Мәнті (6 дана) + Сүзбе', ru: 'Домашние Манты с говядиной (6 шт)', en: 'Artisan Steamed Beef Manty (6 pcs)' },
    restaurant: 'Almaty Ashana',
    subtitle: { kk: 'Туралған сиыр еті · Қаймақ соусы · Көк шөп', ru: 'Рубленая говядина · Сметанный соус', en: 'Hand-chopped beef · Yogurt herb dip' },
    priceKzt: 3400,
    prepEta: { kk: '25–35 мин', ru: '25–35 мин', en: '25–35 min' },
    image: MEDIA.foodFeast,
  },
  {
    id: 'food-beshbarmak-combo',
    category: 'combo',
    title: { kk: 'Дастархан Комбо 4 адамға (Ет, Бауырсақ, Сорпа)', ru: 'Комбо Дастархан на 4 персоны', en: 'Family Feast Platter for 4' },
    restaurant: 'Nomad Kitchen',
    subtitle: { kk: 'Жайма · Бауырсақ · Шай және салат қосылған', ru: 'Баурсаки, бульон, салат и чай в наборе', en: 'Includes flatbread, broth, salad & tea' },
    priceKzt: 14900,
    prepEta: { kk: '45 мин', ru: '45 мин', en: '45 min' },
    image: MEDIA.foodFeast,
  },
  {
    id: 'food-burger-combo',
    category: 'fastfood',
    title: { kk: 'Black Angus Бургер Комбо + Картоп фри', ru: 'Комбо Бургер Black Angus + Картофель фри', en: 'Black Angus Burger & Fries Combo' },
    restaurant: 'Steppe Grill',
    subtitle: { kk: 'Мәрмәр сиыр еті · Чеддер · Салқын сусын', ru: 'Мраморная говядина · Чеддер · Напиток', en: 'Prime beef patty · Aged cheddar · Drink' },
    priceKzt: 4200,
    prepEta: { kk: '25 мин', ru: '25 мин', en: '25 min' },
    image: MEDIA.foodFeast,
  },
  {
    id: 'food-tea-set',
    category: 'drinks',
    title: { kk: 'Ташкент Шайы (Лимон мен Жалбыз) + Бауырсақ', ru: 'Ташкентский чай с лимоном + Баурсаки', en: 'Spiced Citrus Mint Tea & Pastry Set' },
    restaurant: 'Navat Tea House',
    subtitle: { kk: '1 литр термос · Ыстық бауырсақ · Бал', ru: '1 л термос · Свежие баурсаки · Мёд', en: '1L carafe · Warm pastries · Honey' },
    priceKzt: 2600,
    prepEta: { kk: '20 мин', ru: '20 мин', en: '20 min' },
    image: MEDIA.foodFeast,
  },
];

export const KASPI_TEXT = {
  searchPlaceholder: {
    kk: 'PAYGO-дан іздеу',
    ru: 'Поиск по PAYGO',
    en: 'Search PAYGO',
  },
  nav: {
    home: { kk: 'Басты бет', ru: 'Главная', en: 'Home' },
    qr: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    messages: { kk: 'Хабарламалар', ru: 'Сообщения', en: 'Messages' },
    services: { kk: 'Сервистер', ru: 'Сервисы', en: 'Services' },
    profile: { kk: 'Профиль', ru: 'Профиль', en: 'Profile' },
  },
  common: {
    back: { kk: 'Артқа', ru: 'Назад', en: 'Back' },
    yourName: { kk: 'Аты-жөніңіз', ru: 'Ваше имя', en: 'Your Full Name' },
    yourPhone: { kk: 'Телефон нөміріңіз', ru: 'Ваш номер телефона', en: 'Your Phone Number' },
    amount: { kk: 'Сома', ru: 'Сумма', en: 'Amount' },
    comment: { kk: 'Түсініктеме (міндетті емес)', ru: 'Комментарий (необязательно)', en: 'Note (optional)' },
    submitWhatsapp: { kk: 'Төлеу', ru: 'Оплатить', en: 'Pay' },
    openWhatsapp: { kk: 'Түбіртекті көшіру', ru: 'Скопировать чек', en: 'Copy Receipt' },
    requiredError: { kk: 'Аты-жөніңізді, телефоныңызды және барлық міндетті өрістерді толтырыңыз.', ru: 'Укажите имя, телефон и все обязательные поля.', en: 'Please enter your name, phone number, and required details.' },
    sentTitle: { kk: 'Төлем сәтті орындалды', ru: 'Платёж выполнен', en: 'Payment Completed' },
    newRequest: { kk: 'Жаңа өтінім', ru: 'Новая заявка', en: 'New Request' },
    realZeroNote: {
      kk: 'PAYGOWORLD VISA Gold · Лезде толтыру және аударымдар',
      ru: 'PAYGOWORLD VISA Gold · Мгновенное пополнение и переводы',
      en: 'PAYGOWORLD VISA Gold · Instant top-ups & transfers',
    },
  },
  bank: {
    title: { kk: 'Менің Банкім', ru: 'Мой Банк', en: 'My Bank' },
    balanceLabel: { kk: 'Нақты қолжетімді теңгерім', ru: 'Реальный доступный баланс', en: 'Real Available Balance' },
    accountsTitle: { kk: 'Шоттар (KZT / USD / EUR)', ru: 'Счета (KZT / USD / EUR)', en: 'Accounts (KZT / USD / EUR)' },
    requestCardTitle: { kk: 'PAYGO Gold картасына немесе толтыруға өтінім', ru: 'Заявка на карту PAYGO или пополнение', en: 'Request PAYGO Card or Top-Up' },
    requestType: { kk: 'Өтінім түрі', ru: 'Тип заявки', en: 'Request Type' },
    profileTitle: { kk: 'Жеке деректерді сақтау (автотолтыру үшін)', ru: 'Сохранить профиль (для автозаполнения)', en: 'Save Member Details (Auto-fill)' },
    saveProfile: { kk: 'Сақтау', ru: 'Сохранить', en: 'Save' },
    profileSaved: { kk: 'Деректер сақталды', ru: 'Данные сохранены', en: 'Saved' },
  },
  payments: {
    title: { kk: 'Төлемдер', ru: 'Платежи', en: 'Payments' },
    mobileSection: { kk: 'Ұялы байланыс (0% комиссия)', ru: 'Мобильная связь (0% комиссия)', en: 'Mobile Top-Up (0% fee)' },
    otherSection: { kk: 'Коммуналдық қызметтер және Интернет', ru: 'Коммунальные услуги и Интернет', en: 'Utilities & Internet' },
    targetPhone: { kk: 'Толтырылатын нөмір / Шот нөмірі', ru: 'Номер телефона / Лицевой счёт', en: 'Target Phone / Account Number' },
    payBtn: { kk: 'Төлеу', ru: 'Оплатить', en: 'Pay' },
  },
  transfers: {
    title: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    byPhone: { kk: 'Телефон нөмірі бойынша', ru: 'По номеру телефона', en: 'By Phone Number' },
    toCard: { kk: 'Картаға аудару', ru: 'На карту', en: 'To Card Number' },
    recipientLabelPhone: { kk: 'Алушының телефон нөмірі', ru: 'Телефон получателя', en: 'Recipient Phone Number' },
    recipientLabelCard: { kk: 'Алушының карта нөмірі (16 сан)', ru: 'Номер карты получателя (16 цифр)', en: 'Recipient Card Number' },
    transferBtn: { kk: 'Аудару', ru: 'Перевести', en: 'Transfer' },
  },
  qr: {
    title: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    subtitle: { kk: 'QR код немесе сатушы нөмірі арқылы лезде төлеу және аудару', ru: 'Быстрая оплата и перевод по QR или коду точки', en: 'Instant QR payment & transfer' },
    modePay: { kk: 'QR арқылы төлеу', ru: 'Оплата по QR', en: 'Pay Merchant QR' },
    modeTransfer: { kk: 'QR арқылы аудару', ru: 'Перевод по QR', en: 'Transfer via QR' },
    qrCodeInput: { kk: 'QR код немесе сатушы атауы', ru: 'Код QR или название точки', en: 'QR Code or Merchant Name' },
  },
  shop: {
    title: { kk: 'PAYGO Магазин', ru: 'PAYGO Магазин', en: 'PAYGO Marketplace' },
    all: { kk: 'Барлығы', ru: 'Все', en: 'All' },
    electronics: { kk: 'Электроника', ru: 'Электроника', en: 'Electronics' },
    clothing: { kk: 'Киім және аксессуар', ru: 'Одежда и аксессуары', en: 'Clothing' },
    home: { kk: 'Үй тауарлары', ru: 'Товары для дома', en: 'Home Goods' },
    buyNow: { kk: 'Оплатить', ru: 'Оплатить', en: 'Pay' },
    installmentBadge: { kk: '0-0-12 Бөліп төлеу', ru: 'Рассрочка 0-0-12', en: '0-0-12 Installment' },
    paymentPlan: { kk: 'Төлем түрі', ru: 'Способ покупки', en: 'Purchase Plan' },
    deliveryAddress: { kk: 'Жеткізу мекенжайы', ru: 'Адрес доставки', en: 'Delivery Address' },
  },
  food: {
    title: { kk: 'PAYGO Тағам', ru: 'PAYGO Еда', en: 'PAYGO Food' },
    subtitle: { kk: 'Ыстық тағамдарды мейрамханадан тікелей жеткізу', ru: 'Доставка горячих блюд из ресторанов', en: 'Fresh meals delivered from local kitchens' },
    searchPlaceholder: { kk: 'Тағам немесе мейрамхана іздеу...', ru: 'Поиск блюд или ресторанов...', en: 'Search dishes or restaurants...' },
    addBtn: { kk: 'Қосу', ru: 'Добавить', en: 'Add' },
    cartTitle: { kk: 'Тапсырыс себеті', ru: 'Корзина заказа', en: 'Order Cart' },
    emptyCart: { kk: 'Себет бос. Ұнаған тағамдарды қосыңыз.', ru: 'Корзина пуста. Добавьте блюда.', en: 'Cart is empty. Add dishes to order.' },
    orderBtn: { kk: 'Төлеу', ru: 'Оплатить', en: 'Pay' },
  },
  travel: {
    title: { kk: 'PAYGO Travel', ru: 'PAYGO Travel', en: 'PAYGO Travel' },
    flights: { kk: 'Әуе билеттері', ru: 'Авиабилеты', en: 'Flights' },
    rail: { kk: 'ТЖ билеттері', ru: 'Ж/Д билеты', en: 'Rail Tickets' },
    tours: { kk: 'Турлар', ru: 'Туры', en: 'Tour Packages' },
    fromCity: { kk: 'Қайдан (қала)', ru: 'Откуда (город)', en: 'From City' },
    toCity: { kk: 'Қайда (қала / ел)', ru: 'Куда (город / страна)', en: 'Destination' },
    travelDate: { kk: 'Ұшу / Жолға шығу күні', ru: 'Дата поездки', en: 'Departure Date' },
    passengers: { kk: 'Жолаушылар саны', ru: 'Количество пассажиров', en: 'Passengers' },
    bookBtn: { kk: 'Брондау', ru: 'Забронировать', en: 'Book Now' },
  },
  classifieds: {
    title: { kk: 'Жарнамалар және Вакансиялар', ru: 'Объявления и Вакансии', en: 'Classifieds & Jobs' },
    taxi: { kk: 'Такси шақыру', ru: 'Вызов такси', en: 'Taxi Ride' },
    delivery: { kk: 'Курьерлік жеткізу', ru: 'Курьерская доставка', en: 'Express Delivery' },
    repair: { kk: 'Жөндеу және шебер', ru: 'Ремонт и мастера', en: 'Home Repair' },
    pickup: { kk: 'Мекенжай (қайдан / қайда)', ru: 'Адрес / маршрут', en: 'Address / Route' },
    details: { kk: 'Тапсырма сипаттамасы', ru: 'Детали заказа', en: 'Job / Ride Details' },
    requestBtn: { kk: 'Өтінім жіберу', ru: 'Отправить заявку', en: 'Submit Request' },
  },
  messages: {
    title: { kk: 'Хабарламалар және Тапсырыстар', ru: 'Сообщения и Заявки', en: 'Messages & Submitted Orders' },
    subtitle: { kk: 'Орындалған төлемдер мен өтінімдер тарихы', ru: 'История оформленных платежей и заявок в PAYGO.WORLD', en: 'Completed payments and order records in PAYGO.WORLD' },
    empty: {
      kk: 'Әзірге жіберілген өтінімдер жоқ. Кез келген төлем немесе тапсырыс жасаған соң, осында нақты хабарлама пайда болады.',
      ru: 'Отправленных заявок пока нет. После оформления платежа или заказа здесь появится реальное сообщение.',
      en: 'No orders dispatched yet. Real order records appear here as soon as you submit a payment, transfer, or booking.',
    },
  },
  services: {
    title: { kk: 'Барлық 20 қызмет және Мемлекеттік сервистер', ru: 'Все 20 сервисов и Госуслуги', en: 'All 20 Services & Gov Directory' },
    subtitle: { kk: 'Кез келген санатты таңдап, лезде рәсімдеңіз', ru: 'Выберите любую категорию для быстрого оформления в PAYGO.WORLD', en: 'Choose any service category to submit a request in PAYGO.WORLD' },
  },
};

export function tr(obj: LocalizedText, lang: Language): string {
  return obj[lang];
}
