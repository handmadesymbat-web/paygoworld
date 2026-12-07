import { ClassifiedCategoryId, ClassifiedListing, LocalizedText } from '../types';
import { MEDIA } from './mediaAssets';

export const CLASSIFIED_CATEGORIES: { id: ClassifiedCategoryId; label: LocalizedText }[] = [
  { id: 'all', label: { kk: 'Барлығы', ru: 'Все', en: 'All' } },
  { id: 'jobs', label: { kk: 'Жұмыс / Вакансиялар', ru: 'Работа / Вакансии', en: 'Jobs & Vacancies' } },
  { id: 'services', label: { kk: 'Қызметтер', ru: 'Услуги', en: 'Services' } },
  { id: 'auto', label: { kk: 'Көлік', ru: 'Авто', en: 'Auto' } },
  { id: 'realestate', label: { kk: 'Жылжымайтын мүлік', ru: 'Недвижимость', en: 'Real Estate' } },
  { id: 'electronics', label: { kk: 'Электроника', ru: 'Электроника', en: 'Electronics' } },
];

export const KZ_CITIES = ['Алматы', 'Астана', 'Шымкент', 'Қарағанды', 'Ақтөбе', 'Атырау'];

export function getDefaultClassifiedImage(cat: Exclude<ClassifiedCategoryId, 'all'>): string {
  switch (cat) {
    case 'auto':
      return MEDIA.sedanCar;
    case 'realestate':
      return MEDIA.apartmentInterior;
    case 'electronics':
      return MEDIA.smartphone;
    case 'jobs':
    case 'services':
    default:
      return MEDIA.specialistWork;
  }
}

export const INITIAL_CLASSIFIED_ADS: ClassifiedListing[] = [
  {
    id: 'ad-job-courier',
    category: 'jobs',
    title: {
      kk: 'Жеткізу курьері (өз көлігімен / мопед) — Күнделікті төлем',
      ru: 'Курьер доставки (на своём авто / мопеде) — Ежедневные выплаты',
      en: 'Express Delivery Courier — Daily Payouts',
    },
    priceOrSalaryKzt: 420000,
    pricePeriod: { kk: '/ айына', ru: '/ в месяц', en: '/ mo' },
    city: 'Алматы',
    sellerName: 'PAYGO Logistics ЖШС',
    phone: '+77001234567',
    image: MEDIA.specialistWork,
    description: {
      kk: 'Бос график, апта сайын немесе күн сайын табыс аудару. Бонустар бар.',
      ru: 'Свободный график, ежедневные или еженедельные выплаты и бонусы.',
      en: 'Flexible shifts with daily payouts and fuel incentives.',
    },
    createdAt: 'Бүгін, 10:15',
  },
  {
    id: 'ad-job-tech',
    category: 'jobs',
    title: {
      kk: 'Сервис орталығына IT және техника жөндеу маманы',
      ru: 'Мастер по ремонту электроники и ПК в сервисный центр',
      en: 'Electronics & Diagnostics Technician',
    },
    priceOrSalaryKzt: 550000,
    pricePeriod: { kk: '/ айына', ru: '/ в месяц', en: '/ mo' },
    city: 'Астана',
    sellerName: 'TechLab Qazaqstan',
    phone: '+77014829010',
    image: MEDIA.specialistWork,
    description: {
      kk: 'Ноутбук, смартфон диагностикасы және жөндеу. Ресми жұмыс орны, жалақы + %.',
      ru: 'Диагностика ноутбуков и смартфонов. Официальное оформление, оклад + %.',
      en: 'Laptop and smartphone diagnostics. Fixed salary + commission.',
    },
    createdAt: 'Бүгін, 09:40',
  },
  {
    id: 'ad-auto-sedan',
    category: 'auto',
    title: {
      kk: 'Honda Accord / Comfort Sedan 2022 — Таза жағдайда',
      ru: 'Honda Accord 2022 г.в. — Отличное состояние, 1 хозяин',
      en: '2022 Executive Silver Sedan — Clean Title',
    },
    priceOrSalaryKzt: 11850000,
    city: 'Алматы',
    sellerName: 'Ерлан Смағұлов',
    phone: '+77012345678',
    image: MEDIA.sedanCar,
    description: {
      kk: 'Боялмаған, ресми дилерден алынған. Қысқы дөңгелек жинағы сыйлыққа.',
      ru: 'В родной краске, куплена у официального дилера. Комплект зимней резины.',
      en: 'Original paint, dealer serviced, spare winter tires included.',
    },
    createdAt: 'Кеше, 18:20',
  },
  {
    id: 'ad-re-astana',
    category: 'realestate',
    title: {
      kk: '2 бөлмелі жаңа пәтер (Есіл ауданы, панорамалық терезе)',
      ru: '2-комнатная квартира в ЖК комфорт-класса (Есильский р-н)',
      en: 'Modern 2-Bedroom Panorama Apartment (Yesil District)',
    },
    priceOrSalaryKzt: 42500000,
    city: 'Астана',
    sellerName: 'Айгүл Кенжебаева',
    phone: '+77023951144',
    image: MEDIA.apartmentInterior,
    description: {
      kk: '74 ш.м., дизайнерлік жөндеу, толық жиһазбен бірге сатылады.',
      ru: '74 кв.м., свежий дизайнерский ремонт, продаётся с мебелью и техникой.',
      en: '74 sqm, designer interior, fully furnished and move-in ready.',
    },
    createdAt: 'Бүгін, 11:05',
  },
  {
    id: 'ad-service-repair',
    category: 'services',
    title: {
      kk: 'Үй мен кеңсе техникасын жедел жөндеу және орнату (Шебер)',
      ru: 'Срочный ремонт бытовой техники и электроники на выезд',
      en: 'On-Site Home & Tech Repair Specialist',
    },
    priceOrSalaryKzt: 12000,
    city: 'Шымкент',
    sellerName: 'Шебер Сервис Pro',
    phone: '+77053216540',
    image: MEDIA.specialistWork,
    description: {
      kk: '1 сағат ішінде келу, тегін диагностика және 12 ай кепілдік.',
      ru: 'Выезд за 1 час, бесплатная диагностика и гарантия 12 месяцев.',
      en: '1-hour arrival, complimentary diagnostics, 12-month warranty.',
    },
    createdAt: 'Бүгін, 08:50',
  },
  {
    id: 'ad-elec-phone',
    category: 'electronics',
    title: {
      kk: 'Titan 16 Pro 256GB + Құлаққап (Ашылмаған, кепілдікпен)',
      ru: 'Titan 16 Pro 256GB + Наушники (Новый, с гарантией)',
      en: 'Titan 16 Pro 256GB + Earbuds (Sealed Warranty)',
    },
    priceOrSalaryKzt: 495000,
    city: 'Алматы',
    sellerName: 'SmartStore KZ',
    phone: '+77076128899',
    image: MEDIA.smartphone,
    description: {
      kk: 'Ресми сертификатталған. Бүгін жеткізу немесе алып кету.',
      ru: 'Официальная поставка. Доставка в день заказа или самовывоз.',
      en: 'Official regional warranty. Same-day courier or pickup.',
    },
    createdAt: 'Бүгін, 12:10',
  },
];

export const CLASSIFIED_TEXT = {
  postAdBtn: { kk: '+ Жарнама беру', ru: '+ Подать объявление', en: '+ Post an Ad' },
  callEmployer: { kk: 'Қоңырау шалу', ru: 'Позвонить', en: 'Call Employer' },
  messageWhatsapp: { kk: 'Байланысу', ru: 'Написать', en: 'Message' },
  searchPlaceholder: {
    kk: 'Жарнама, вакансия немесе қала іздеу...',
    ru: 'Поиск объявлений, вакансий, города...',
    en: 'Search ads, jobs, or city...',
  },
  allCities: { kk: 'Барлық қалалар', ru: 'Все города', en: 'All Cities' },
  modalTitle: { kk: 'Жаңа жарнама жариялау', ru: 'Новое объявление', en: 'Publish New Ad' },
  fieldTitle: { kk: 'Тақырыбы', ru: 'Заголовок', en: 'Ad Title' },
  fieldPrice: { kk: 'Бағасы / Жалақысы (₸)', ru: 'Цена / Зарплата (₸)', en: 'Price / Salary (₸)' },
  fieldCategory: { kk: 'Санат', ru: 'Категория', en: 'Category' },
  fieldCity: { kk: 'Қала', ru: 'Город', en: 'City' },
  fieldSeller: { kk: 'Есіміңіз / Жұмыс беруші', ru: 'Имя / Работодатель', en: 'Your Name / Employer' },
  fieldPhone: { kk: 'Телефон нөмірі', ru: 'Номер телефона', en: 'Phone Number' },
  fieldDesc: { kk: 'Сипаттама (міндетті емес)', ru: 'Описание (необязательно)', en: 'Description (optional)' },
  fieldPhoto: { kk: 'Фото жүктеу (міндетті емес)', ru: 'Загрузить фото (необязательно)', en: 'Upload Photo (optional)' },
  publishBtn: { kk: 'Жарнаманы жариялау', ru: 'Опубликовать объявление', en: 'Publish Ad' },
  quickDispatchTab: { kk: 'Такси / Жеткізу / Шебер', ru: 'Такси / Доставка / Мастер', en: 'Taxi / Delivery / Repair' },
  adsFeedTab: { kk: 'Барлық жарнамалар', ru: 'Лента объявлений', en: 'Classifieds Feed' },
};
