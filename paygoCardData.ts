import { Language, LocalizedText } from '../types';

export type CardMainTab = 'actions' | 'info' | 'statement';

export interface SubscriptionItem {
  id: string;
  name: string;
  category: LocalizedText;
  priceKzt: number;
  nextCharge: LocalizedText;
  active: boolean;
  accentBg: string;
}

export interface AtmTerminalLocation {
  id: string;
  city: 'Алматы' | 'Астана' | 'Шымкент';
  type: 'atm' | 'terminal';
  name: LocalizedText;
  address: LocalizedText;
  hours: LocalizedText;
  supportsCashIn: boolean;
  supportsCashOut: boolean;
  mapX: number;
  mapY: number;
}

export const INITIAL_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'sub-youtube',
    name: 'YouTube Premium',
    category: { kk: 'Бейне және музыка', ru: 'Видео и музыка', en: 'Video & Music' },
    priceKzt: 2490,
    nextCharge: { kk: '15 сәуір', ru: '15 апреля', en: 'Apr 15' },
    active: true,
    accentBg: 'bg-[#2563EB] text-white',
  },
  {
    id: 'sub-netflix',
    name: 'Netflix Standard',
    category: { kk: 'Стриминг', ru: 'Стриминг', en: 'Streaming' },
    priceKzt: 4990,
    nextCharge: { kk: '21 сәуір', ru: '21 апреля', en: 'Apr 21' },
    active: true,
    accentBg: 'bg-[#1A1A1A] text-white',
  },
  {
    id: 'sub-yandex',
    name: 'Yandex Plus',
    category: { kk: 'Жазылымдар экожүйесі', ru: 'Подписка и такси', en: 'Plus Ecosystem' },
    priceKzt: 1499,
    nextCharge: { kk: '28 сәуір', ru: '28 апреля', en: 'Apr 28' },
    active: true,
    accentBg: 'bg-[#F59E0B] text-white',
  },
  {
    id: 'sub-spotify',
    name: 'Spotify Individual',
    category: { kk: 'Музыка', ru: 'Музыка', en: 'Music' },
    priceKzt: 2150,
    nextCharge: { kk: '03 мамыр', ru: '03 мая', en: 'May 03' },
    active: false,
    accentBg: 'bg-[#16A34A] text-white',
  },
];

export const ATM_TERMINAL_LOCATIONS: AtmTerminalLocation[] = [
  {
    id: 'atm-ala-1',
    city: 'Алматы',
    type: 'atm',
    name: { kk: 'PAYGOWORLD Банкомат · Достық Плаза', ru: 'Банкомат PAYGOWORLD · Dostyk Plaza', en: 'PAYGOWORLD ATM · Dostyk Plaza' },
    address: { kk: 'Самал-2 ш/а, 111, 1-қабат', ru: 'мкр. Самал-2, 111, 1 этаж', en: 'Samal-2, 111, 1st floor' },
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    supportsCashIn: true,
    supportsCashOut: true,
    mapX: 66,
    mapY: 58,
  },
  {
    id: 'atm-ala-2',
    city: 'Алматы',
    type: 'terminal',
    name: { kk: 'PAYGO Терминал · MEGA Alma-Ata', ru: 'Терминал PAYGOWORLD · MEGA Alma-Ata', en: 'PAYGOWORLD Terminal · MEGA' },
    address: { kk: 'Розыбакиев көш., 247А', ru: 'ул. Розыбакиева, 247А', en: '247A Rozybakiyev St' },
    hours: { kk: '10:00 – 23:00', ru: '10:00 – 23:00', en: '10:00 – 23:00' },
    supportsCashIn: true,
    supportsCashOut: false,
    mapX: 32,
    mapY: 64,
  },
  {
    id: 'atm-ala-3',
    city: 'Алматы',
    type: 'atm',
    name: { kk: 'PAYGOWORLD Бөлімше 24/7 · Арбат', ru: 'Отделение PAYGOWORLD 24/7 · Арбат', en: 'PAYGOWORLD 24/7 Zone · Arbat' },
    address: { kk: 'Жібек Жолы даңғ., 115', ru: 'пр. Жибек Жолы, 115', en: '115 Zhibek Zholy Ave' },
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    supportsCashIn: true,
    supportsCashOut: true,
    mapX: 52,
    mapY: 32,
  },
  {
    id: 'atm-ast-1',
    city: 'Астана',
    type: 'atm',
    name: { kk: 'PAYGOWORLD Банкомат · Хан Шатыр', ru: 'Банкомат PAYGOWORLD · Хан Шатыр', en: 'PAYGOWORLD ATM · Khan Shatyr' },
    address: { kk: 'Тұран даңғ., 37', ru: 'пр. Туран, 37', en: '37 Turan Ave' },
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    supportsCashIn: true,
    supportsCashOut: true,
    mapX: 38,
    mapY: 50,
  },
  {
    id: 'atm-ast-2',
    city: 'Астана',
    type: 'terminal',
    name: { kk: 'PAYGO Терминал · Keruen City', ru: 'Терминал PAYGOWORLD · Keruen City', en: 'PAYGOWORLD Terminal · Keruen' },
    address: { kk: 'Достық көш., 9', ru: 'ул. Достык, 9', en: '9 Dostyk St' },
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    supportsCashIn: true,
    supportsCashOut: false,
    mapX: 60,
    mapY: 42,
  },
  {
    id: 'atm-shy-1',
    city: 'Шымкент',
    type: 'atm',
    name: { kk: 'PAYGOWORLD Банкомат · Shymkent Plaza', ru: 'Банкомат PAYGOWORLD · Shymkent Plaza', en: 'PAYGOWORLD ATM · Shymkent Plaza' },
    address: { kk: 'Әл-Фараби алаңы, 3/1', ru: 'пл. Аль-Фараби, 3/1', en: '3/1 Al-Farabi Sq' },
    hours: { kk: '10:00 – 22:00', ru: '10:00 – 22:00', en: '10:00 – 22:00' },
    supportsCashIn: true,
    supportsCashOut: true,
    mapX: 48,
    mapY: 48,
  },
  {
    id: 'atm-shy-2',
    city: 'Шымкент',
    type: 'terminal',
    name: { kk: 'PAYGO Терминал · Mega Planet', ru: 'Терминал PAYGOWORLD · Mega Planet', en: 'PAYGOWORLD Terminal · Mega Planet' },
    address: { kk: 'Тәуке хан даңғ., 13', ru: 'пр. Тауке хана, 13', en: '13 Tauke Khan Ave' },
    hours: { kk: 'Тәулік бойы 24/7', ru: 'Круглосуточно 24/7', en: 'Open 24/7' },
    supportsCashIn: true,
    supportsCashOut: false,
    mapX: 68,
    mapY: 62,
  },
];

export const PAYGO_CARD_TEXT = {
  myBankTitle: { kk: 'Менің Банкім', ru: 'Мой Банк', en: 'My Bank' },
  cardName: 'PAYGOWORLD',
  cardNumberMasked: '4400 •••• •••• 8890',
  cardNumberFull: '4400 8100 2234 8890',
  iban: 'KZ86 9999 0000 0000 4821',
  bik: 'PAYGKZKA',
  blockedBadge: {
    kk: 'Карта бұғатталған',
    ru: 'Карта заблокирована',
    en: 'Card Frozen',
  },
  activeBadge: {
    kk: 'Белсенді · 0.00 ₸',
    ru: 'Активна · 0.00 ₸',
    en: 'Active · 0.00 ₸',
  },
  tabs: {
    actions: { kk: 'Әрекеттер', ru: 'Действия', en: 'Actions' },
    info: { kk: 'Ақпарат', ru: 'Инфо', en: 'Info' },
    statement: { kk: 'Көшірме', ru: 'Выписка', en: 'Statement' },
  },
  actions: {
    qr: { kk: 'PAYGOWORLD QR', ru: 'PAYGOWORLD QR', en: 'PAYGOWORLD QR' },
    qrSub: {
      kk: 'QR арқылы төлеу және жеке QR көрсету',
      ru: 'Сканер QR и ваш личный QR-код',
      en: 'QR scanner & personal QR code',
    },
    topUp: { kk: 'PAYGOWORLD толтыру', ru: 'Пополнить PAYGOWORLD', en: 'Top up PAYGOWORLD' },
    topUpSub: {
      kk: 'Басқа картадан, терминалдан немесе онлайн',
      ru: 'С другой карты, через терминал или онлайн',
      en: 'From another card, terminal, or online',
    },
    onlinePay: { kk: 'Интернетте төлеу', ru: 'Оплата в интернете', en: 'Online payments' },
    onlinePaySubOn: {
      kk: 'Қосулы · Онлайн сауда ашық',
      ru: 'Включено · Онлайн-покупки доступны',
      en: 'Enabled · Online purchases active',
    },
    onlinePaySubOff: {
      kk: 'Өшірулі · Интернет төлемдер бұғатталған',
      ru: 'Отключено · Онлайн-оплата запрещена',
      en: 'Disabled · Online payments blocked',
    },
    subscriptions: {
      kk: 'Ақылы сервистер мен жазылымдар',
      ru: 'Платные сервисы и подписки',
      en: 'Paid services & subscriptions',
    },
    subscriptionsSub: {
      kk: 'YouTube, Netflix, Yandex Plus басқару',
      ru: 'Управление YouTube, Netflix, Yandex Plus',
      en: 'Manage YouTube, Netflix, Yandex Plus',
    },
    childCard: {
      kk: 'Балаға PAYGOWORLD рәсімдеу',
      ru: 'Оформить PAYGOWORLD ребёнку',
      en: 'Order PAYGOWORLD for child',
    },
    childCardSub: {
      kk: '6 жастан 16 жасқа дейін тегін карта',
      ru: 'Бесплатная карта для детей от 6 до 16 лет',
      en: 'Free card for kids ages 6–16',
    },
    reserveCash: {
      kk: 'Шешіп алуға сомаға тапсырыс беру',
      ru: 'Заказать сумму на снятие',
      en: 'Reserve cash withdrawal',
    },
    reserveCashSub: {
      kk: 'Бөлімшеде ірі соманы алдын ала брондау',
      ru: 'Бронирование наличных в отделении',
      en: 'Reserve branch cash pickup',
    },
    reissue: {
      kk: 'PAYGOWORLD онлайн қайта шығару',
      ru: 'Перевыпустить PAYGOWORLD онлайн',
      en: 'Reissue PAYGOWORLD online',
    },
    reissueSub: {
      kk: 'Жоғалтқанда немесе мерзімі өткенде',
      ru: 'При утере, повреждении или смене данных',
      en: 'Lost, damaged, or expired card',
    },
    changePin: { kk: 'ПИН-КОД ауыстыру', ru: 'Сменить ПИН-КОД', en: 'Change PIN code' },
    changePinSub: {
      kk: '4 сандық құпия кодты орнату',
      ru: 'Установить новый 4-значный ПИН-код',
      en: 'Set a new 4-digit card PIN',
    },
    blockCard: { kk: 'Картаны бұғаттау', ru: 'Заблокировать карту', en: 'Block card' },
    blockCardSubOn: {
      kk: 'Карта уақытша бұғатталған · Ашу үшін басыңыз',
      ru: 'Карта заморожена · Нажмите для разблокировки',
      en: 'Card frozen · Tap to unfreeze',
    },
    blockCardSubOff: {
      kk: 'Жоғалтқан жағдайда лезде уақытша бұғаттау',
      ru: 'Мгновенная блокировка при утере карты',
      en: 'Instant freeze if lost or misplaced',
    },
    cardlessCash: {
      kk: 'Картасыз ақша шешу',
      ru: 'Снять деньги без карты',
      en: 'Cardless ATM withdrawal',
    },
    cardlessCashSub: {
      kk: 'Банкомат үшін 6 санды уақытша код алу',
      ru: 'Временный 6-значный код для банкомата',
      en: 'Generate temporary 6-digit ATM code',
    },
    closeCard: { kk: 'PAYGOWORLD жабу', ru: 'Закрыть PAYGOWORLD', en: 'Close PAYGOWORLD' },
    closeCardSub: {
      kk: 'Шот пен картаны жабуға өтінім беру',
      ru: 'Заявка на закрытие карты и счёта',
      en: 'Submit account & card closure request',
    },
  },
  info: {
    analytics: { kk: 'Сатып алу аналитикасы', ru: 'Аналитика покупок', en: 'Spending analytics' },
    analyticsSub: {
      kk: 'Магазин, Аптека, Такси, Аударымдар бойынша',
      ru: 'Расходы по категориям: Магазин, Аптека, Такси',
      en: 'Breakdown across Shop, Pharmacy, Taxi, Transfers',
    },
    cashLimit: {
      kk: 'Қолма-қол ақша шешу лимиті',
      ru: 'Лимит на снятие наличных',
      en: 'Cash withdrawal limit',
    },
    cashLimitSub: {
      kk: 'Айына 300 000 ₸ дейін комиссиясыз (0 ₸ қолданылды)',
      ru: 'До 300 000 ₸ в месяц без комиссии (0 ₸ использовано)',
      en: '0 ₸ / 300,000 ₸ monthly fee-free limit',
    },
    requisites: {
      kk: 'Карта және шот реквизиттері',
      ru: 'Реквизиты карты и счета',
      en: 'Card & account requisites',
    },
    requisitesSub: {
      kk: 'IBAN, БИК/БСК, Карта нөмірі, ЖСН',
      ru: 'IBAN, БИК/БСК, Номер карты, ИИН',
      en: 'IBAN, BIK, Card Number, IIN',
    },
    certificates: { kk: 'Анықтамалар', ru: 'Справки', en: 'Certificates' },
    certificatesSub: {
      kk: 'Шот бар-жоғы және қалдық туралы анықтама',
      ru: 'О наличии счета или о доступном остатке',
      en: 'Account existence or available balance certificate',
    },
    tariffs: { kk: 'PAYGOWORLD қызметтері', ru: 'Услуги PAYGOWORLD', en: 'PAYGOWORLD services' },
    tariffsSub: {
      kk: 'Жылдық қызмет көрсету 0 ₸ · Аударымдар 0 ₸',
      ru: 'Годовое обслуживание 0 ₸ · Переводы 0 ₸',
      en: '0 ₸ annual fee · 0 ₸ transfers',
    },
    atms: { kk: 'Терминалдар мен банкоматтар', ru: 'Терминалы и банкоматы', en: 'Terminals & ATMs' },
    atmsSub: {
      kk: 'Алматы, Астана, Шымкент нүктелері мен картасы',
      ru: 'Адреса и карта в Алматы, Астане, Шымкенте',
      en: 'Almaty, Astana & Shymkent locations',
    },
    tips: { kk: 'Пайдалы кеңестер', ru: 'Полезные советы', en: 'Helpful tips' },
    tipsSub: {
      kk: 'Қауіпсіздік және PAYGO Бонус кеңестері',
      ru: 'Советы по безопасности и кэшбэку',
      en: 'Security & cashback guidance',
    },
    visaPhone: {
      kk: 'Басқа банктен телефон нөмірі арқылы VISA-мен толтыру',
      ru: 'Пополнение с VISA из другого банка по номеру телефона',
      en: 'Top up from another bank VISA by phone',
    },
    visaPhoneSub: {
      kk: 'Басқа банк картасынан телефон арқылы аударым',
      ru: 'Инструкция и быстрая ссылка на пополнение',
      en: 'Guide & instant top-up request by phone',
    },
  },
  statement: {
    week: { kk: 'Бір апта', ru: 'За неделю', en: 'This week' },
    month: { kk: 'Бір ай', ru: 'За месяц', en: 'This month' },
    custom: { kk: 'Кезеңді таңдау', ru: 'Выбрать период', en: 'Custom range' },
    downloadPdf: { kk: 'PDF жүктеу / Жіберу', ru: 'Скачать PDF / Отправить', en: 'Download PDF / Share' },
    emptyTitle: { kk: 'Операциялар әзірге жоқ', ru: 'Операций пока нет', en: 'No transactions yet' },
    emptySub: {
      kk: 'Жалған транзакциялар көрсетілмейді. Таңдалған кезеңдегі нақты жіберілген өтінімдер осында тіркеледі.',
      ru: 'Фиктивные операции не отображаются. Здесь появятся только реальные заявки и операции, оформленные вами.',
      en: 'No simulated transactions are shown. Only real submitted requests appear here.',
    },
  },
  extraBankSection: {
    kk: 'Несиелер, Депозит және Биометрия',
    ru: 'Кредиты, Депозиты и Биометрия',
    en: 'Loans, Deposits & Biometrics',
  },
};

export function trCard(text: LocalizedText, language: Language): string {
  return text[language] || text.kk;
}
