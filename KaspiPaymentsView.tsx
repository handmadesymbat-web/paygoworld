import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bus,
  CalendarCheck,
  Car,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDollarSign,
  FileWarning,
  Gamepad2,
  GraduationCap,
  HeartHandshake,
  Home,
  Info,
  Landmark,
  Megaphone,
  MoreHorizontal,
  Search,
  ShieldAlert,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Ticket,
  Wifi,
  X,
} from 'lucide-react';
import {
  Currency,
  Language,
  LocalizedText,
  MobileOperatorId,
  OrderBooking,
  UserProfile,
} from '../types';
import { KASPI_TEXT, MOBILE_OPERATORS, tr } from '../data/kaspiData';
import { formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { OperatorLogo } from './KaspiIcons';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';

type PaymentsTab = 'all' | 'my' | 'history';

interface PaymentCategoryItem {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  icon: typeof Smartphone;
  colorClass: string;
  isMobile?: boolean;
  defaultProvider: string;
}

const MAIN_PAYMENT_CATEGORIES: PaymentCategoryItem[] = [
  {
    id: 'mobile',
    title: { kk: 'Ұялы байланыс', ru: 'Мобильный', en: 'Mobile' },
    subtitle: { kk: 'Altel, Tele2, Beeline, Activ, Kcell', ru: 'Altel, Tele2, Beeline, Activ, Kcell', en: 'Altel, Tele2, Beeline, Activ, Kcell' },
    icon: Smartphone,
    colorClass: 'text-blue-600 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-400',
    isMobile: true,
    defaultProvider: 'Mobile Operator',
  },
  {
    id: 'utilities',
    title: { kk: 'Коммуналдық қызметтер және телефон', ru: 'Коммуналка и телефон', en: 'Utilities & Phone' },
    subtitle: { kk: 'Алсеко, ЕРЦ, Энергия, Газ, Су, Қазақтелеком', ru: 'Алсеко, ЕРЦ, Свет, Газ, Вода, Казахтелеком', en: 'Power, Gas, Water, Telecom' },
    icon: Home,
    colorClass: 'text-amber-600 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-400',
    defaultProvider: 'Коммунальные службы РК',
  },
  {
    id: 'transport',
    title: { kk: 'Көлік', ru: 'Транспорт', en: 'Transport' },
    subtitle: { kk: 'ONAY!, Avtobys, Ақылы жолдар, Тұрақ', ru: 'ONAY!, Avtobys, Платные дороги, Парковки', en: 'ONAY!, Avtobys, Toll Roads, Parking' },
    icon: Bus,
    colorClass: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-400',
    defaultProvider: 'ONAY! / Транспорт',
  },
  {
    id: 'internet_tv',
    title: { kk: 'Интернет және ТВ', ru: 'Интернет и ТВ', en: 'Internet & TV' },
    subtitle: { kk: 'ID Net, Beeline Үйде, Alma TV, Meganet', ru: 'ID Net, Beeline Дома, Alma TV, Meganet', en: 'Fiber Internet & Cable TV' },
    icon: Wifi,
    colorClass: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50 dark:text-indigo-400',
    defaultProvider: 'Интернет-провайдер',
  },
  {
    id: 'education',
    title: { kk: 'Білім беру', ru: 'Образование', en: 'Education' },
    subtitle: { kk: 'Балабақша, Мектеп, ЖОО, Курстар', ru: 'Детсады, Школы, ВУЗы, Курсы', en: 'Kindergartens, Schools, Universities' },
    icon: GraduationCap,
    colorClass: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/50 dark:text-cyan-400',
    defaultProvider: 'Учебное заведение',
  },
  {
    id: 'fines_taxes',
    title: { kk: 'Айыппұлдар мен салықтар', ru: 'Штрафы и Налоги', en: 'Fines & Taxes' },
    subtitle: { kk: 'ЖҚЕ айыппұлдары, МКК салықтары, Баж', ru: 'Штрафы ПДД, Налоги КГД, Госпошлины', en: 'Traffic Fines, Taxes, State Duties' },
    icon: ShieldAlert,
    colorClass: 'text-[#2563EB] bg-red-50 dark:bg-red-950/50 dark:text-red-400',
    defaultProvider: 'Казначейство РК / КГД',
  },
  {
    id: 'charity_good_deeds',
    title: { kk: 'Игі істер', ru: 'Добрые дела', en: 'Charity & Good Deeds' },
    subtitle: { kk: 'Қайырымдылық қорлары мен көмек', ru: 'Благотворительные фонды и помощь', en: 'Charity Foundations & Support' },
    icon: HeartHandshake,
    colorClass: 'text-rose-600 bg-rose-50 dark:bg-rose-950/50 dark:text-rose-400',
    defaultProvider: 'Благотворительные фонды',
  },
  {
    id: 'finance',
    title: { kk: 'Қаржы қызметтері', ru: 'Финансовые услуги', en: 'Financial Services' },
    subtitle: { kk: 'Несие өтеу, Сақтандыру, Брокерлік шот', ru: 'Погашение кредитов, Страхование, Брокер', en: 'Loans, Insurance, Brokerage' },
    icon: Landmark,
    colorClass: 'text-teal-600 bg-teal-50 dark:bg-teal-950/50 dark:text-teal-400',
    defaultProvider: 'Финансовые организации',
  },
  {
    id: 'beauty_health',
    title: { kk: 'Сұлулық және денсаулық', ru: 'Красота и здоровье', en: 'Beauty & Health' },
    subtitle: { kk: 'Фитнес, Клиникалар, Косметика', ru: 'Фитнес, Клиники, Косметика', en: 'Fitness, Clinics, Cosmetics' },
    icon: Sparkles,
    colorClass: 'text-pink-600 bg-pink-50 dark:bg-pink-950/50 dark:text-pink-400',
    defaultProvider: 'Красота и Здоровье',
  },
  {
    id: 'tickets',
    title: { kk: 'Билеттер', ru: 'Билеты', en: 'Tickets' },
    subtitle: { kk: 'Кино, Концерт, Әуе және ТЖ билеттері', ru: 'Кино, Концерты, Авиа и Ж/Д билеты', en: 'Cinema, Concerts, Flight & Rail' },
    icon: Ticket,
    colorClass: 'text-sky-600 bg-sky-50 dark:bg-sky-950/50 dark:text-sky-400',
    defaultProvider: 'Билетные кассы',
  },
  {
    id: 'shopping_orders',
    title: { kk: 'Сатып алулар мен тапсырыстар', ru: 'Покупки и заказы', en: 'Shopping & Orders' },
    subtitle: { kk: 'Интернет-дүкендер мен каталогтар', ru: 'Интернет-магазины и каталоги', en: 'Online Stores & Catalogs' },
    icon: ShoppingBag,
    colorClass: 'text-orange-600 bg-orange-50 dark:bg-orange-950/50 dark:text-orange-400',
    defaultProvider: 'Интернет-заказы',
  },
  {
    id: 'entertainment',
    title: { kk: 'Ойын-сауық және демалыс', ru: 'Развлечения и отдых', en: 'Entertainment & Leisure' },
    subtitle: { kk: 'Steam, PlayStation, Roblox, Музыка', ru: 'Steam, PlayStation, Roblox, Музыка', en: 'Steam, PlayStation, Roblox, Music' },
    icon: Gamepad2,
    colorClass: 'text-violet-600 bg-violet-50 dark:bg-violet-950/50 dark:text-violet-400',
    defaultProvider: 'Цифровые сервисы',
  },
  {
    id: 'classifieds_sites',
    title: { kk: 'Жарнама сайттары', ru: 'Сайты объявлений', en: 'Classifieds Sites' },
    subtitle: { kk: 'OLX, Крыша, Колёса, Market', ru: 'OLX, Крыша, Колёса, Market', en: 'OLX, Krisha, Kolesa, Market' },
    icon: Megaphone,
    colorClass: 'text-purple-600 bg-purple-50 dark:bg-purple-950/50 dark:text-purple-400',
    defaultProvider: 'OLX / Крыша / Колёса',
  },
];

const OTHER_SUBCATEGORIES: { id: string; title: LocalizedText; provider: string }[] = [
  {
    id: 'courier_services',
    title: { kk: 'Курьерлік қызметтер', ru: 'Курьерские службы', en: 'Courier Services' },
    provider: 'CDEK / Kazpost / Яндекс Доставка',
  },
  {
    id: 'foreign_mobile',
    title: { kk: 'Шетелдік ұялы операторлар', ru: 'Зарубежные моб. операторы', en: 'Foreign Mobile Operators' },
    provider: 'МТС / Билайн РФ / Beeline UZ / O!',
  },
  {
    id: 'internet_services',
    title: { kk: 'Интернет қызметтері', ru: 'Интернет услуги', en: 'Internet Services' },
    provider: 'Хостинг, Домены, Облачные сервисы',
  },
  {
    id: 'food_delivery',
    title: { kk: 'Тамақ жеткізу', ru: 'Доставка еды', en: 'Food Delivery' },
    provider: 'Wolt / Glovo / Яндекс Еда',
  },
  {
    id: 'print_media',
    title: { kk: 'Баспа БАҚ', ru: 'Печатные СМИ', en: 'Print Media' },
    provider: 'Подписка на газеты и журналы',
  },
  {
    id: 'bookmakers',
    title: { kk: 'Букмекерлік кеңселер', ru: 'Букмекерские конторы', en: 'Bookmakers' },
    provider: 'Букмекерские сервисы РК',
  },
  {
    id: 'national_lottery',
    title: { kk: 'Ұлттық лотерея', ru: 'Национальная лотерея', en: 'National Lottery' },
    provider: 'Сәтті Жұлдыз',
  },
];

const MY_STATE_PAYMENTS = [
  {
    id: 'tax_transport_property',
    title: { kk: 'Көлік және мүлік салығы', ru: 'Налог на транспорт и имущество', en: 'Transport & Property Tax' },
    subtitle: { kk: 'ЖСН және деректемелер бойынша төлеу', ru: 'Оплата по ИИН и реквизитам', en: 'Pay by IIN & tax details' },
    icon: Car,
    iconBg: 'bg-red-50 dark:bg-red-950/50 text-[#2563EB]',
    provider: 'КГД МФ РК',
  },
  {
    id: 'tax_debts',
    title: { kk: 'Салық бойынша берешек', ru: 'Долги по налогам', en: 'Tax Debts' },
    subtitle: { kk: 'МКК берешегін тексеру және өтеу', ru: 'Проверка задолженности КГД', en: 'Check & settle KGD debt' },
    icon: CircleDollarSign,
    iconBg: 'bg-orange-50 dark:bg-orange-950/50 text-orange-600',
    provider: 'КГД МФ РК',
  },
  {
    id: 'fines_iin',
    title: { kk: 'ЖСН бойынша айыппұлдар', ru: 'Штрафы по ИИН', en: 'Fines by IIN' },
    subtitle: { kk: 'ЖҚЕ, әкімшілік айыппұлдар', ru: 'ПДД, адм. правонарушения', en: 'Traffic & administrative fines' },
    icon: FileWarning,
    iconBg: 'bg-purple-50 dark:bg-purple-950/50 text-purple-600',
    provider: 'МВД РК / Казначейство',
  },
];

const PAY_COPY = {
  headerTitle: { kk: 'Төлемдер', ru: 'Платежи', en: 'Payments' },
  searchPlaceholder: { kk: 'Төлемдер бойынша іздеу...', ru: 'Поиск по платежам...', en: 'Search payments...' },
  tabs: {
    all: { kk: 'Барлығы', ru: 'Все', en: 'All' },
    my: { kk: 'Менің төлемдерім', ru: 'Мои платежи', en: 'My Payments' },
    history: { kk: 'Тарих', ru: 'История', en: 'History' },
  },
  otherTitle: { kk: 'Басқа', ru: 'Другое', en: 'Other' },
  myInfoBanner: {
    kk: 'ЖСН бойынша мемлекеттік есептеулерді тексеру және төлеу',
    ru: 'Проверка и оплата государственных начислений по ИИН',
    en: 'Check and pay government charges by IIN',
  },
  selectPeriod: { kk: 'Төлемдер кезеңін таңдау', ru: 'Выбрать период платежей', en: 'Select payment period' },
  fromLabel: { kk: 'Бастап:', ru: 'От:', en: 'From:' },
  toLabel: { kk: 'Дейін:', ru: 'До:', en: 'To:' },
  weekBtn: { kk: 'Бір апта', ru: 'За неделю', en: 'Week' },
  monthBtn: { kk: 'Бір ай', ru: 'За месяц', en: 'Month' },
  showBtn: { kk: 'Көрсету', ru: 'Показать', en: 'Show' },
  emptyHistory: {
    kk: 'Таңдалған кезеңде төлемдер табылмады',
    ru: 'За выбранный период платежей не найдено',
    en: 'No payments found for selected period',
  },
  accountLabel: {
    kk: 'ЖСН / Дербес шот / Телефон нөмірі',
    ru: 'ИИН / Лицевой счет / Номер телефона',
    en: 'IIN / Account Number / Phone',
  },
  accountPlaceholder: {
    kk: 'Деректерді енгізіңіз...',
    ru: 'Введите данные...',
    en: 'Enter details...',
  },
  payBtn: { kk: 'Төлеу', ru: 'Оплатить', en: 'Pay' },
  chooseOperator: { kk: 'Операторды таңдаңыз', ru: 'Выберите оператора', en: 'Select Operator' },
  noSearchResults: {
    kk: 'Сұраныс бойынша төлем санаты табылмады.',
    ru: 'По вашему запросу категории платежей не найдены.',
    en: 'No payment categories match your search.',
  },
};

interface ModalTarget {
  id: string;
  title: LocalizedText;
  provider: string;
  isMobile?: boolean;
  defaultAccount?: string;
}

export function KaspiPaymentsView({
  language,
  currency,
  user,
  orders = [],
  initialOperator,
  onBack,
  onDone,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  orders?: OrderBooking[];
  initialOperator?: MobileOperatorId | null;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking, onConfirmed?: () => void) => void | boolean;
}) {
  const [activeTab, setActiveTab] = useState<PaymentsTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [otherOpen, setOtherOpen] = useState(false);

  // Payment modal state
  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<MobileOperatorId>(initialOperator || 'altel');
  const [accountInput, setAccountInput] = useState('');
  const [amountInput, setAmountInput] = useState('2000');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [formError, setFormError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderBooking | null>(null);

  // History period filter state
  const [dateFrom, setDateFrom] = useState(() => new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));
  const [historyAppliedTick, setHistoryAppliedTick] = useState(0);

  // Open mobile payment modal automatically if navigated from a Home operator logo
  useEffect(() => {
    if (initialOperator) {
      setSelectedOperator(initialOperator);
      const op = MOBILE_OPERATORS.find((o) => o.id === initialOperator);
      setModalTarget({
        id: 'mobile',
        title: {
          kk: `${op?.name || 'Ұялы'} байланысы`,
          ru: `Мобильная связь · ${op?.name || ''}`,
          en: `Mobile · ${op?.name || ''}`,
        },
        provider: op?.name || 'Mobile Operator',
        isMobile: true,
        defaultAccount: user?.phone || '',
      });
      setAccountInput(user?.phone || '');
    }
  }, [initialOperator, user?.phone]);

  const openModal = (target: ModalTarget) => {
    setFormError('');
    setAccountInput(target.defaultAccount || '');
    setAmountInput(target.isMobile ? '2000' : '');
    setModalTarget(target);
  };

  const q = searchQuery.trim().toLowerCase();

  const filteredMainCategories = useMemo(() => {
    if (!q) return MAIN_PAYMENT_CATEGORIES;
    return MAIN_PAYMENT_CATEGORIES.filter((c) =>
      `${c.title.kk} ${c.title.ru} ${c.title.en} ${c.subtitle.kk} ${c.subtitle.ru} ${c.subtitle.en}`
        .toLowerCase()
        .includes(q)
    );
  }, [q]);

  const filteredOtherCategories = useMemo(() => {
    if (!q) return OTHER_SUBCATEGORIES;
    return OTHER_SUBCATEGORIES.filter((c) =>
      `${c.title.kk} ${c.title.ru} ${c.title.en} ${c.provider}`.toLowerCase().includes(q)
    );
  }, [q]);

  const paymentOrders = useMemo(() => {
    const startMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : 0;
    const endMs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : Number.MAX_SAFE_INTEGER;
    return orders.filter((o) => {
      const isPayment = o.categoryId === 'payments' || o.categoryId.startsWith('pay-') || o.categoryId === 'qr';
      if (!isPayment) return false;
      const ts = Number(o.id.replace('ord-', ''));
      if (!Number.isFinite(ts) || ts <= 0) return true;
      return ts >= startMs && ts <= endMs;
    });
  }, [orders, dateFrom, dateTo, historyAppliedTick]);

  const setQuickPeriod = (days: number) => {
    const end = new Date();
    const start = new Date(Date.now() - days * 86400000);
    setDateFrom(start.toISOString().slice(0, 10));
    setDateTo(end.toISOString().slice(0, 10));
    setHistoryAppliedTick((t) => t + 1);
  };

  const handleSubmitPayment = (e: FormEvent) => {
    e.preventDefault();
    if (!modalTarget) return;
    const parsedAmount = Number(amountInput);
    if (
      !accountInput.trim() ||
      !customerName.trim() ||
      !customerPhone.trim() ||
      !Number.isFinite(parsedAmount) ||
      parsedAmount <= 0
    ) {
      setFormError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const op = modalTarget.isMobile ? MOBILE_OPERATORS.find((o) => o.id === selectedOperator) : null;
    const finalProvider = op ? op.name : modalTarget.provider;
    const finalTitle: LocalizedText = op
      ? { kk: `${op.name} Ұялы байланыс`, ru: `${op.name} Мобильная связь`, en: `${op.name} Mobile Top-Up` }
      : modalTarget.title;

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const detailsList = [
      { label: tr(PAY_COPY.accountLabel, language), value: accountInput.trim() },
      { label: language === 'ru' ? 'Провайдер' : language === 'kk' ? 'Провайдер' : 'Provider', value: finalProvider },
    ];

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 3,
      categoryTitle: tr(PAY_COPY.headerTitle, language),
      subServiceTitle: tr(finalTitle, language),
      provider: finalProvider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: 1,
      totalFormatted: formatMoney(parsedAmount, currency, true),
      paymentMethodLabel: 'PAYGO.WORLD Payments',
      details: detailsList,
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'payments',
      categoryTitle: PAY_COPY.headerTitle,
      subServiceTitle: finalTitle,
      provider: finalProvider,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: parsedAmount,
      currency,
      paymentMethod: 'card',
      details: {
        [tr(PAY_COPY.accountLabel, language)]: accountInput.trim(),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order, () => {
      setModalTarget(null);
      setConfirmedOrder(order);
    });
  };

  if (confirmedOrder) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmedOrder(null)}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(PAY_COPY.headerTitle, language)}
          </h1>
        </div>

        <WhatsAppReceiptCard
          order={confirmedOrder}
          language={language}
          onReset={() => setConfirmedOrder(null)}
          onDone={onDone}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      {/* KASPI RED PAYMENTS HEADER + SEARCH */}
      <section className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        <div className="bg-[#2563EB] text-white p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onBack}
                className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
                aria-label={tr(KASPI_TEXT.common.back, language)}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-lg sm:text-xl font-extrabold tracking-tight">
                {tr(PAY_COPY.headerTitle, language)}
              </h1>
            </div>
            <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
              PAYGO.WORLD
            </span>
          </div>

          {/* Search bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (e.target.value.trim() && activeTab !== 'all') {
                  setActiveTab('all');
                }
              }}
              placeholder={tr(PAY_COPY.searchPlaceholder, language)}
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-white text-[#1A1A1A] placeholder:text-[#6B7280] text-sm focus:outline-none shadow-inner"
            />
          </div>
        </div>

        {/* 3 TABS: Все | Мои платежи | История */}
        <nav
          role="tablist"
          aria-label="Payments tabs"
          className="grid grid-cols-3 border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm"
        >
          {(
            [
              { id: 'all' as const, label: PAY_COPY.tabs.all },
              { id: 'my' as const, label: PAY_COPY.tabs.my },
              { id: 'history' as const, label: PAY_COPY.tabs.history },
            ] as const
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`min-h-[46px] px-2 text-center font-bold border-b-[3px] whitespace-nowrap transition-colors ${
                  active
                    ? 'border-[#2563EB] text-[#2563EB]'
                    : 'border-transparent text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-200'
                }`}
              >
                {tr(t.label, language)}
              </button>
            );
          })}
        </nav>

        {/* TAB 1: ВСЕ */}
        {activeTab === 'all' && (
          <div className="p-4 space-y-4">
            {/* Quick Official Mobile Operators Bar */}
            {!q && (
              <div className="grid grid-cols-5 gap-2">
                {MOBILE_OPERATORS.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      setSelectedOperator(op.id);
                      openModal({
                        id: 'mobile',
                        title: {
                          kk: `${op.name} Ұялы байланыс`,
                          ru: `Мобильная связь · ${op.name}`,
                          en: `Mobile · ${op.name}`,
                        },
                        provider: op.name,
                        isMobile: true,
                        defaultAccount: user?.phone || '',
                      });
                    }}
                    className="p-2 rounded-xl border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] flex flex-col items-center gap-1.5 transition-colors"
                  >
                    <OperatorLogo id={op.id} />
                    <span className="text-[11px] font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                      {op.name}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Main Categories List */}
            {filteredMainCategories.length === 0 && filteredOtherCategories.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
                {tr(PAY_COPY.noSearchResults, language)}
              </p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {filteredMainCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() =>
                        openModal({
                          id: cat.id,
                          title: cat.title,
                          provider: cat.defaultProvider,
                          isMobile: cat.isMobile,
                          defaultAccount: cat.isMobile ? user?.phone || '' : '',
                        })
                      }
                      className="w-full py-3.5 px-1 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800/60 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${cat.colorClass}`}>
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                            {tr(cat.title, language)}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                            {tr(cat.subtitle, language)}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#6B7280] dark:text-slate-500 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* "Другое" Collapsible Accordion */}
            {(filteredOtherCategories.length > 0 || !q) && (
              <div className="border border-[#E5E7EB] dark:border-slate-800 rounded-xl overflow-hidden bg-[#F9FAFB] dark:bg-slate-800/40">
                <button
                  type="button"
                  onClick={() => setOtherOpen((prev) => !prev)}
                  className="w-full flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] dark:text-slate-300 flex items-center justify-center">
                      <MoreHorizontal className="w-5 h-5" />
                    </span>
                    <span className="font-bold text-[#1A1A1A] dark:text-slate-100 text-sm">
                      {tr(PAY_COPY.otherTitle, language)}
                    </span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#6B7280] transition-transform ${
                      otherOpen || Boolean(q) ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {(otherOpen || Boolean(q)) && (
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 px-3.5 py-1 text-sm">
                    {filteredOtherCategories.map((sub) => (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() =>
                          openModal({
                            id: sub.id,
                            title: sub.title,
                            provider: sub.provider,
                          })
                        }
                        className="w-full py-3 flex items-center justify-between text-left text-[#1A1A1A] dark:text-slate-200 hover:text-[#2563EB] transition-colors"
                      >
                        <span className="font-medium text-xs sm:text-sm flex items-center gap-2">
                          <HeartHandshake className="w-4 h-4 text-[#6B7280] shrink-0" />
                          <span>{tr(sub.title, language)}</span>
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: МОИ ПЛАТЕЖИ */}
        {activeTab === 'my' && (
          <div className="p-4 space-y-3">
            <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900 p-3.5 rounded-xl text-xs text-blue-800 dark:text-blue-200 flex items-center gap-2 font-medium">
              <Info className="w-4 h-4 shrink-0" />
              <span>{tr(PAY_COPY.myInfoBanner, language)}</span>
            </div>

            {MY_STATE_PAYMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() =>
                    openModal({
                      id: item.id,
                      title: item.title,
                      provider: item.provider,
                      defaultAccount: user?.iin || '',
                    })
                  }
                  className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 rounded-xl shadow-xs hover:border-[#2563EB] text-left transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${item.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="font-bold text-[#1A1A1A] dark:text-slate-100 text-sm truncate">
                        {tr(item.title, language)}
                      </h3>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {tr(item.subtitle, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#6B7280] shrink-0" />
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 3: ИСТОРИЯ */}
        {activeTab === 'history' && (
          <div className="p-4 space-y-4">
            {/* Period Picker */}
            <div className="bg-[#F5F5F7] dark:bg-slate-800/60 p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 space-y-3">
              <label className="block text-xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wide">
                {tr(PAY_COPY.selectPeriod, language)}
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-slate-400 block mb-1">
                    {tr(PAY_COPY.fromLabel, language)}
                  </span>
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 text-xs border border-[#E5E7EB] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-slate-400 block mb-1">
                    {tr(PAY_COPY.toLabel, language)}
                  </span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 text-xs border border-[#E5E7EB] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQuickPeriod(7)}
                  className="flex-1 min-h-[38px] text-xs font-semibold bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg hover:bg-[#F5F5F7]"
                >
                  {tr(PAY_COPY.weekBtn, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setQuickPeriod(30)}
                  className="flex-1 min-h-[38px] text-xs font-semibold bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg hover:bg-[#F5F5F7]"
                >
                  {tr(PAY_COPY.monthBtn, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setHistoryAppliedTick((t) => t + 1)}
                  className="flex-1 min-h-[38px] text-xs bg-[#2563EB] text-white rounded-lg font-bold hover:bg-[#1D4ED8]"
                >
                  {tr(PAY_COPY.showBtn, language)}
                </button>
              </div>
            </div>

            {/* Real History List (Starts Empty - Zero Fake Payments) */}
            {paymentOrders.length === 0 ? (
              <div className="text-center py-10 text-[#6B7280] dark:text-slate-400 text-sm space-y-2">
                <CalendarCheck className="w-9 h-9 mx-auto text-[#9CA3AF]" />
                <p>{tr(PAY_COPY.emptyHistory, language)}</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 border-t border-[#E5E7EB] dark:border-slate-800">
                {paymentOrders.map((ord) => (
                  <div key={ord.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
                        {ord.referenceCode} · {ord.createdAt}
                      </p>
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {tr(ord.subServiceTitle, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {ord.provider} · {Object.values(ord.details)[0] || ord.customerPhone}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                        {formatMoney(ord.amount, ord.currency, true)}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === 'ru' ? 'Оплачено' : language === 'kk' ? 'Төленді' : 'Paid'}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* PAYMENT FORM MODAL */}
      {modalTarget && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(modalTarget.title, language)}
        >
          <div className="bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 w-full max-w-md p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b border-[#E5E7EB] dark:border-slate-800 pb-3">
              <h3 className="font-extrabold text-[#1A1A1A] dark:text-slate-100 text-base truncate">
                {tr(modalTarget.title, language)}
              </h3>
              <button
                type="button"
                onClick={() => setModalTarget(null)}
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] hover:text-[#1A1A1A] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitPayment} className="space-y-3.5">
              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {formError}
                </div>
              )}

              {modalTarget.isMobile && (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                    {tr(PAY_COPY.chooseOperator, language)}
                  </label>
                  <div className="grid grid-cols-5 gap-1.5">
                    {MOBILE_OPERATORS.map((op) => {
                      const active = selectedOperator === op.id;
                      return (
                        <button
                          key={op.id}
                          type="button"
                          onClick={() => setSelectedOperator(op.id)}
                          className={`p-2 rounded-xl border flex flex-col items-center gap-1 ${
                            active
                              ? 'border-2 border-[#2563EB] bg-[#2563EB]/5'
                              : 'border-[#E5E7EB] dark:border-slate-700'
                          }`}
                        >
                          <OperatorLogo id={op.id} />
                          <span className="text-[10px] font-bold truncate">{op.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                  {modalTarget.isMobile
                    ? tr(KASPI_TEXT.common.yourPhone, language)
                    : tr(PAY_COPY.accountLabel, language)}{' '}
                  *
                </label>
                {modalTarget.isMobile ? (
                  <PhoneInputKZ
                    value={accountInput}
                    onChange={(val) => {
                      setAccountInput(val);
                      setFormError('');
                    }}
                    trustedContacts={user?.trustedContacts}
                    language={language}
                    required
                  />
                ) : (
                  <input
                    type="text"
                    value={accountInput}
                    onChange={(e) => {
                      setAccountInput(e.target.value);
                      setFormError('');
                    }}
                    placeholder={tr(PAY_COPY.accountPlaceholder, language)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono focus:outline-none focus:border-[#2563EB]"
                    required
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(KASPI_TEXT.common.yourName, language)} *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => {
                      setCustomerName(e.target.value);
                      setFormError('');
                    }}
                    className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(KASPI_TEXT.common.yourPhone, language)} *
                  </label>
                  <PhoneInputKZ
                    value={customerPhone}
                    onChange={(val) => {
                      setCustomerPhone(val);
                      setFormError('');
                    }}
                    trustedContacts={user?.trustedContacts}
                    language={language}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                  {tr(KASPI_TEXT.common.amount, language)} ({currency}) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setFormError('');
                  }}
                  placeholder="0 ₸"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-base font-mono font-bold tabular-nums focus:outline-none focus:border-[#2563EB]"
                  required
                />
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[1000, 2000, 5000, 10000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmountInput(String(val))}
                      className="min-h-[34px] rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-mono font-bold tabular-nums"
                    >
                      {val} ₸
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(PAY_COPY.payBtn, language)}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
