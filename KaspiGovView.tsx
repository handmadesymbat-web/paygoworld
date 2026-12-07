import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  CarFront,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  FileText,
  HandCoins,
  HeartPulse,
  Home,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Currency, Language, OrderBooking, UserProfile } from '../types';
import {
  GOV_CATEGORIES,
  GOV_SERVICES,
  GovCategory,
  GovCategoryId,
  GovServiceItem,
  POPULAR_GOV_SERVICE_IDS,
} from '../data/govData';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { KaspiGovDocumentsTab } from './KaspiGovDocumentsTab';
import { PhoneInputKZ } from './PhoneInputKZ';

type GovTab = 'services' | 'requests' | 'documents';
type GovAppStatus = 'submitted' | 'processing' | 'ready';

export interface GovApplicationRecord {
  id: string;
  referenceNumber: string;
  serviceId: string;
  serviceTitle: { kk: string; ru: string; en: string };
  categoryTitle: { kk: string; ru: string; en: string };
  provider: string;
  iin: string;
  applicantName: string;
  applicantPhone: string;
  extraDetails: { label: string; value: string }[];
  amountKzt?: number;
  comment?: string;
  status: GovAppStatus;
  createdAt: string;
  whatsappUrl: string;
}

const STORAGE_APPS_KEY = 'paygo_gov_applications_v1';

function loadGovApplications(): GovApplicationRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_APPS_KEY);
    return raw ? (JSON.parse(raw) as GovApplicationRecord[]) : [];
  } catch {
    return [];
  }
}

const GOV_COPY = {
  title: {
    kk: 'Мемлекеттік қызметтер және Сервистер',
    ru: 'Госуслуги и Сервисы',
    en: 'Gov Services & eGov',
  },
  searchPlaceholder: {
    kk: 'Мемлекеттік қызметтерден іздеу',
    ru: 'Поиск по Госуслугам',
    en: 'Search government services',
  },
  tabs: {
    services: { kk: 'Мемқызметтер', ru: 'Госуслуги', en: 'Services' },
    requests: { kk: 'Менің өтінімдерім', ru: 'Мои заявки', en: 'My Requests' },
    documents: { kk: 'Барлық құжаттар', ru: 'Все документы', en: 'All Documents' },
  },
  popularTitle: { kk: 'Танымал', ru: 'Популярные', en: 'Popular' },
  categoriesTitle: { kk: 'Санаттар', ru: 'Категории', en: 'Categories' },
  allCategories: { kk: 'Барлық санаттар', ru: 'Все категории', en: 'All categories' },
  servicesCount: { kk: 'қызмет', ru: 'услуг', en: 'services' },
  searchResultsTitle: { kk: 'Іздеу нәтижелері', ru: 'Результаты поиска', en: 'Search Results' },
  noSearchResults: {
    kk: 'Сұранысыңыз бойынша қызмет табылмады',
    ru: 'По вашему запросу ничего не найдено',
    en: 'No government services found for your query',
  },
  iinLabel: { kk: 'Өтініш берушінің ЖСН (12 сан)', ru: 'ИИН заявителя (12 цифр)', en: 'Applicant IIN (12 digits)' },
  iinError: {
    kk: 'ЖСН дәл 12 цифрдан тұруы тиіс',
    ru: 'ИИН должен содержать ровно 12 цифр',
    en: 'IIN must contain exactly 12 digits',
  },
  amountLabel: { kk: 'Төлем сомасы (₸)', ru: 'Сумма к оплате (₸)', en: 'Payment Amount (₸)' },
  commentLabel: { kk: 'Қосымша ақпарат (міндетті емес)', ru: 'Комментарий (необязательно)', en: 'Comment (optional)' },
  submitApplication: { kk: 'ЖСН бойынша өтінім беру', ru: 'Подать заявку по ИИН', en: 'Submit by IIN' },
  applicationAccepted: {
    kk: 'Өтінім сәтті қабылданды!',
    ru: 'Заявка принята в обработку!',
    en: 'Application Submitted!',
  },
  applicationAcceptedDesc: {
    kk: 'Өтініміңіз «Менің өтінімдерім» бөліміне тіркелді. Мәртебе нақты уақытта жаңартылады.',
    ru: 'Заявка сохранена во вкладке «Мои заявки». Статус обработки обновляется в системе PAYGO.',
    en: 'Your application is saved in My Requests and is being processed.',
  },
  goToMyRequests: { kk: '«Менің өтінімдерім» бөліміне өту', ru: 'Перейти в «Мои заявки»', en: 'Open My Requests' },
  emptyRequestsTitle: {
    kk: 'Әзірге берілген өтінімдер жоқ',
    ru: 'У вас пока нет поданных заявок',
    en: 'No applications submitted yet',
  },
  emptyRequestsDesc: {
    kk: '«Мемқызметтер» бөлімінен қажетті қызметті таңдап, ЖСН арқылы өтінім рәсімдеңіз.',
    ru: 'Выберите нужную услугу во вкладке «Госуслуги» и отправьте заявку по ИИН.',
    en: 'Select a service in the Gov Services tab and submit an application by IIN.',
  },
  chooseServiceBtn: { kk: 'Қызмет таңдау', ru: 'Выбрать услугу', en: 'Browse Services' },
  refreshStatus: { kk: 'Мәртебені жаңарту', ru: 'Обновить статус', en: 'Refresh Status' },
  statuses: {
    submitted: { kk: 'Тіркелді', ru: 'Принята в обработку', en: 'Submitted' },
    processing: { kk: 'ХҚКО қарауында', ru: 'На рассмотрении ЦОН / eGov', en: 'In Processing' },
    ready: { kk: 'Орындалды / Дайын', ru: 'Исполнено · Готово', en: 'Completed · Ready' },
  },
};

function GovCategoryIcon({ iconKey, className = 'w-5 h-5' }: { iconKey: GovCategoryId; className?: string }) {
  switch (iconKey) {
    case 'certificates':
      return <FileText className={className} />;
    case 'auto':
      return <CarFront className={className} />;
    case 'housing':
      return <Home className={className} />;
    case 'family':
      return <Users className={className} />;
    case 'health':
      return <HeartPulse className={className} />;
    case 'benefits':
      return <HandCoins className={className} />;
    case 'business':
      return <Briefcase className={className} />;
    case 'payments':
      return <CreditCard className={className} />;
    case 'other':
      return <Scale className={className} />;
  }
}

function PopularServiceIcon({ serviceId }: { serviceId: string }) {
  switch (serviceId) {
    case 'biz-self-employed':
      return <Briefcase className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />;
    case 'auto-reregister':
      return <CarFront className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
    case 'housing-check-reg':
      return <Home className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
    case 'auto-driver-license':
      return <ShieldCheck className="w-5 h-5 text-[#2563EB]" />;
    case 'cert-real-estate':
      return <FileText className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
    default:
      return <Sparkles className="w-5 h-5 text-[#2563EB]" />;
  }
}

export function KaspiGovView({
  language,
  currency,
  user,
  onBack,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  onBack: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}) {
  const [activeTab, setActiveTab] = useState<GovTab>('services');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<GovCategoryId | null>(null);
  const [applications, setApplications] = useState<GovApplicationRecord[]>(() => loadGovApplications());

  // Selected service modal state
  const [activeService, setActiveService] = useState<GovServiceItem | null>(null);
  const [iin, setIin] = useState(user?.iin || '');
  const [applicantName, setApplicantName] = useState(user?.name || '');
  const [applicantPhone, setApplicantPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [extraValues, setExtraValues] = useState<Record<string, string>>({});
  const [amountInput, setAmountInput] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedRecord, setSubmittedRecord] = useState<GovApplicationRecord | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_APPS_KEY, JSON.stringify(applications));
    } catch {
      // ignore storage quota errors
    }
  }, [applications]);

  const popularServices = useMemo(
    () =>
      POPULAR_GOV_SERVICE_IDS.map((id) => GOV_SERVICES.find((s) => s.id === id)).filter(
        (item): item is GovServiceItem => Boolean(item)
      ),
    []
  );

  const selectedCategory = useMemo(
    () => GOV_CATEGORIES.find((c) => c.id === selectedCategoryId) || null,
    [selectedCategoryId]
  );

  const categoryServices = useMemo(() => {
    if (!selectedCategoryId) return [];
    return GOV_SERVICES.filter((s) => s.categoryId === selectedCategoryId);
  }, [selectedCategoryId]);

  const normalizedSearch = searchQuery.trim().toLowerCase();

  const matchingServices = useMemo(() => {
    if (!normalizedSearch) return [];
    return GOV_SERVICES.filter((srv) => {
      const cat = GOV_CATEGORIES.find((c) => c.id === srv.categoryId);
      const haystack = [
        srv.title.kk,
        srv.title.ru,
        srv.title.en,
        srv.subtitle.kk,
        srv.subtitle.ru,
        srv.subtitle.en,
        srv.provider,
        cat?.title.kk || '',
        cat?.title.ru || '',
        cat?.title.en || '',
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedSearch);
    });
  }, [normalizedSearch]);

  const openServiceModal = (service: GovServiceItem) => {
    const initialExtra: Record<string, string> = {};
    service.extraFields?.forEach((f) => {
      if (f.type === 'select' && f.options?.length) {
        initialExtra[f.id] = f.options[0].value;
      } else {
        initialExtra[f.id] = '';
      }
    });
    setExtraValues(initialExtra);
    setIin((prev) => prev || user?.iin || '');
    setApplicantName((prev) => prev || user?.name || '');
    setApplicantPhone((prev) => prev || (user?.phone ? formatKzPhone(user.phone) : ''));
    setAmountInput(service.feeKzt ? String(service.feeKzt) : '');
    setComment('');
    setFormError('');
    setSubmittedRecord(null);
    setActiveService(service);
  };

  const handleApplicationSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeService) return;

    const cleanIin = iin.replace(/\D/g, '');
    if (cleanIin.length !== 12) {
      setFormError(tr(GOV_COPY.iinError, language));
      return;
    }
    if (!applicantName.trim() || !applicantPhone.trim()) {
      setFormError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    for (const f of activeService.extraFields || []) {
      if (f.required && !extraValues[f.id]?.trim()) {
        setFormError(tr(KASPI_TEXT.common.requiredError, language));
        return;
      }
    }

    const parsedAmount = Number(amountInput.replace(/\s+/g, '')) || activeService.feeKzt || 0;
    const category = GOV_CATEGORIES.find((c) => c.id === activeService.categoryId);
    const referenceNumber = `EGOV-${Math.floor(100000 + Math.random() * 899999)}`;

    const extraDetails: { label: string; value: string }[] = [
      { label: 'ИИН', value: cleanIin },
      ...(activeService.extraFields || [])
        .filter((f) => extraValues[f.id]?.trim())
        .map((f) => ({
          label: tr(f.label, language),
          value: extraValues[f.id].trim(),
        })),
    ];

    if (comment.trim()) {
      extraDetails.push({ label: tr(GOV_COPY.commentLabel, language), value: comment.trim() });
    }

    const totalDisplay = parsedAmount > 0 ? formatMoney(convertFromKzt(parsedAmount, currency), currency, true) : '0 ₸ (Бесплатно)';

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode: referenceNumber,
      categoryNumber: 11,
      categoryTitle: tr(GOV_COPY.title, language),
      subServiceTitle: tr(activeService.title, language),
      provider: activeService.provider,
      customerName: applicantName.trim(),
      customerPhone: applicantPhone.trim(),
      quantity: 1,
      totalFormatted: totalDisplay,
      paymentMethodLabel: 'eGov / PAYGOWORLD Digital',
      details: extraDetails,
    });

    const newRecord: GovApplicationRecord = {
      id: `gov-${Date.now()}`,
      referenceNumber,
      serviceId: activeService.id,
      serviceTitle: activeService.title,
      categoryTitle: category ? category.title : GOV_COPY.title,
      provider: activeService.provider,
      iin: cleanIin,
      applicantName: applicantName.trim(),
      applicantPhone: applicantPhone.trim(),
      extraDetails,
      amountKzt: parsedAmount > 0 ? parsedAmount : undefined,
      comment: comment.trim() || undefined,
      status: 'submitted',
      createdAt: new Date().toLocaleString([], {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
      whatsappUrl: url,
    };

    const orderBooking: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode: referenceNumber,
      categoryId: 'government',
      categoryTitle: GOV_COPY.title,
      subServiceTitle: activeService.title,
      provider: activeService.provider,
      customerName: applicantName.trim(),
      customerPhone: applicantPhone.trim(),
      amount: convertFromKzt(parsedAmount, currency),
      currency,
      paymentMethod: 'card',
      details: {
        IIN: cleanIin,
        ...Object.fromEntries(extraDetails.map((d) => [d.label, d.value])),
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setApplications((prev) => [newRecord, ...prev]);
    onRecordOrder(orderBooking);
    setFormError('');
    setSubmittedRecord(newRecord);
  };

  const handleAdvanceStatus = (appId: string) => {
    setApplications((prev) =>
      prev.map((item) => {
        if (item.id !== appId) return item;
        const nextStatus: GovAppStatus =
          item.status === 'submitted' ? 'processing' : item.status === 'processing' ? 'ready' : 'ready';
        return { ...item, status: nextStatus };
      })
    );
  };

  const getStatusLabel = (status: GovAppStatus) => {
    if (status === 'ready') return tr(GOV_COPY.statuses.ready, language);
    if (status === 'processing') return tr(GOV_COPY.statuses.processing, language);
    return tr(GOV_COPY.statuses.submitted, language);
  };

  const getPopularShortTitle = (service: GovServiceItem) => {
    if (service.id === 'housing-check-reg' && language === 'ru') return 'Прописка';
    if (service.id === 'housing-check-reg' && language === 'kk') return 'Тіркеу (Прописка)';
    return tr(service.title, language);
  };

  return (
    <div className="space-y-4 pb-24">
      {/* Top Header */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
        </button>
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {tr(GOV_COPY.title, language)}
          </h1>
          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
            eGov · Цифровые документы · ЦОН
          </p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-[#6B7280] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            if (activeTab !== 'services') setActiveTab('services');
          }}
          placeholder={tr(GOV_COPY.searchPlaceholder, language)}
          className="w-full min-h-[46px] pl-10 pr-10 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 focus:border-[#2563EB] focus:outline-none text-sm text-[#1A1A1A] dark:text-slate-100 placeholder:text-[#9CA3AF]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Clear search"
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-white absolute right-2 top-1/2 -translate-y-1/2"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* 3 Top Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800">
        <button
          type="button"
          onClick={() => setActiveTab('services')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
            activeTab === 'services'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
          }`}
        >
          {tr(GOV_COPY.tabs.services, language)}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('requests')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
            activeTab === 'requests'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
          }`}
        >
          {tr(GOV_COPY.tabs.requests, language)}
          {applications.length > 0 ? ` (${applications.length})` : ''}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('documents')}
          className={`min-h-[44px] px-2 rounded-xl text-xs sm:text-sm font-bold transition-colors whitespace-nowrap truncate ${
            activeTab === 'documents'
              ? 'bg-[#2563EB] text-white shadow-xs'
              : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
          }`}
        >
          {tr(GOV_COPY.tabs.documents, language)}
        </button>
      </div>

      {/* TAB 1: ГОСУСЛУГИ */}
      {activeTab === 'services' && (
        <div className="space-y-5">
          {normalizedSearch ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(GOV_COPY.searchResultsTitle, language)}
                </h2>
                <span className="text-xs font-mono text-[#6B7280] dark:text-slate-400 tabular-nums">
                  {matchingServices.length}
                </span>
              </div>

              {matchingServices.length === 0 ? (
                <p className="py-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
                  {tr(GOV_COPY.noSearchResults, language)}
                </p>
              ) : (
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                  {matchingServices.map((srv) => {
                    const cat = GOV_CATEGORIES.find((c) => c.id === srv.categoryId);
                    return (
                      <button
                        key={srv.id}
                        type="button"
                        onClick={() => openServiceModal(srv)}
                        className="w-full py-3.5 px-2 -mx-2 rounded-xl hover:bg-[#F5F5F7] dark:hover:bg-slate-800/70 flex items-center justify-between gap-3 text-left transition-colors"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                            {tr(srv.title, language)}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                            {cat ? tr(cat.title, language) : ''} · {tr(srv.sla, language)}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          ) : selectedCategory ? (
            /* Category Drill-Down Service List */
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs">
              <div className={`p-4 sm:p-5 bg-gradient-to-r ${selectedCategory.gradientClass} border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3`}>
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => setSelectedCategoryId(null)}
                    className="min-h-[40px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold text-[#1A1A1A] dark:text-slate-100 flex items-center gap-1.5 shrink-0"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>{tr(GOV_COPY.allCategories, language)}</span>
                  </button>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                      {tr(selectedCategory.title, language)}
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                      {categoryServices.length} {tr(GOV_COPY.servicesCount, language)}
                    </p>
                  </div>
                </div>
                <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${selectedCategory.iconBgClass}`}>
                  <GovCategoryIcon iconKey={selectedCategory.iconKey} className="w-5 h-5" />
                </span>
              </div>

              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {categoryServices.map((srv) => (
                  <button
                    key={srv.id}
                    type="button"
                    onClick={() => openServiceModal(srv)}
                    className="w-full p-4 sm:px-5 hover:bg-[#F9FAFB] dark:hover:bg-slate-800/60 flex items-center justify-between gap-3 text-left transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <p className="text-sm sm:text-base font-bold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                        {tr(srv.title, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-2">
                        {tr(srv.subtitle, language)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400 pt-0.5">
                        <span>{srv.provider}</span>
                        <span aria-hidden="true">·</span>
                        <span>{tr(srv.sla, language)}</span>
                        {srv.feeKzt ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-200 tabular-nums">
                              {formatMoney(convertFromKzt(srv.feeKzt, currency), currency, true)}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#9CA3AF] shrink-0" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Блок «Популярные» */}
              <section className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(GOV_COPY.popularTitle, language)}
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {popularServices.map((srv) => (
                    <button
                      key={srv.id}
                      type="button"
                      onClick={() => openServiceModal(srv)}
                      className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] p-3.5 text-left flex flex-col justify-between min-h-[104px] shadow-xs transition-all active:scale-[0.98]"
                    >
                      <span className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center">
                        <PopularServiceIcon serviceId={srv.id} />
                      </span>
                      <span className="mt-2.5 text-xs sm:text-sm font-bold text-[#1A1A1A] dark:text-slate-100 leading-snug line-clamp-2">
                        {getPopularShortTitle(srv)}
                      </span>
                    </button>
                  ))}
                </div>
              </section>

              {/* Блок «Категории» */}
              <section className="space-y-2.5">
                <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(GOV_COPY.categoriesTitle, language)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {GOV_CATEGORIES.map((cat: GovCategory) => {
                    const count = GOV_SERVICES.filter((s) => s.categoryId === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategoryId(cat.id)}
                        className={`bg-gradient-to-br ${cat.gradientClass} rounded-2xl border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] p-4 text-left flex items-center justify-between gap-3 min-h-[84px] shadow-xs transition-all active:scale-[0.99]`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${cat.iconBgClass}`}>
                            <GovCategoryIcon iconKey={cat.iconKey} className="w-5 h-5" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                                {tr(cat.title, language)}
                              </h3>
                              <span className="text-xs font-mono text-[#6B7280] dark:text-slate-400 tabular-nums shrink-0">
                                · {count}
                              </span>
                            </div>
                            <p className="text-xs text-[#6B7280] dark:text-slate-400 line-clamp-1 mt-0.5">
                              {tr(cat.subtitle, language)}
                            </p>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* TAB 2: МОИ ЗАЯВКИ */}
      {activeTab === 'requests' && (
        <div className="space-y-3">
          {applications.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] mx-auto flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div className="space-y-1 max-w-md mx-auto">
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(GOV_COPY.emptyRequestsTitle, language)}
                </h3>
                <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400">
                  {tr(GOV_COPY.emptyRequestsDesc, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('services')}
                className="min-h-[44px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm inline-flex items-center justify-center"
              >
                {tr(GOV_COPY.chooseServiceBtn, language)}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {applications.map((app) => (
                <div
                  key={app.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 space-y-3 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400">
                        <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-200 tabular-nums">
                          {app.referenceNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{tr(app.categoryTitle, language)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{app.createdAt}</span>
                      </div>
                      <h3 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                        {tr(app.serviceTitle, language)}
                      </h3>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">
                        {app.applicantName} · <span className="font-mono tabular-nums">ИИН {app.iin}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold shrink-0">
                      {app.status === 'ready' ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>{getStatusLabel(app.status)}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-600 dark:text-amber-400">
                          <Clock className="w-4 h-4" />
                          <span>{getStatusLabel(app.status)}</span>
                        </span>
                      )}
                    </div>
                  </div>

                  {app.extraDetails.length > 0 && (
                    <div className="rounded-xl bg-[#F9FAFB] dark:bg-slate-800/60 p-3 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {app.extraDetails.map((d, idx) => (
                        <div key={idx} className="min-w-0">
                          <span className="text-[#6B7280] dark:text-slate-400">{d.label}: </span>
                          <span className="font-semibold text-[#1A1A1A] dark:text-slate-100 break-words">
                            {d.value}
                          </span>
                        </div>
                      ))}
                      {app.amountKzt ? (
                        <div>
                          <span className="text-[#6B7280] dark:text-slate-400">{tr(GOV_COPY.amountLabel, language)}: </span>
                          <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                            {formatMoney(convertFromKzt(app.amountKzt, currency), currency, true)}
                          </span>
                        </div>
                      ) : null}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {app.status !== 'ready' ? (
                      <button
                        type="button"
                        onClick={() => handleAdvanceStatus(app.id)}
                        className="min-h-[40px] px-3.5 rounded-xl bg-[#F3F4F6] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold text-[#1A1A1A] dark:text-slate-100 inline-flex items-center gap-1.5"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{tr(GOV_COPY.refreshStatus, language)}</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        {app.provider}
                      </span>
                    )}

                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>PAYGO eGov</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ВСЕ ДОКУМЕНТЫ */}
      {activeTab === 'documents' && <KaspiGovDocumentsTab language={language} user={user} />}

      {/* APPLICATION FORM MODAL (ПО ИИН) */}
      {activeService && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveService(null)}
        >
          <div
            className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-[#E5E7EB] dark:border-slate-800 flex items-start justify-between gap-3 shrink-0">
              <div className="min-w-0 space-y-0.5">
                <h3 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                  {tr(activeService.title, language)}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {activeService.provider} · {tr(activeService.sla, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#F3F4F6] dark:bg-slate-800 flex items-center justify-center text-[#1A1A1A] dark:text-slate-200 shrink-0"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-5 overflow-y-auto">
              {submittedRecord ? (
                <div className="space-y-4 text-center py-2">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-mono font-bold text-[#6B7280] dark:text-slate-400">
                      {submittedRecord.referenceNumber}
                    </p>
                    <h4 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {tr(GOV_COPY.applicationAccepted, language)}
                    </h4>
                    <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400">
                      {tr(GOV_COPY.applicationAcceptedDesc, language)}
                    </p>
                  </div>

                  <div className="flex flex-col gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveService(null);
                        setActiveTab('requests');
                      }}
                      className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm transition-colors"
                    >
                      {tr(GOV_COPY.goToMyRequests, language)}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveService(null)}
                      className="w-full min-h-[46px] rounded-xl bg-[#F3F4F6] dark:bg-slate-800 hover:bg-[#E5E7EB] text-[#1A1A1A] dark:text-slate-100 font-bold text-sm transition-colors"
                    >
                      {language === 'kk' ? 'Жабу' : language === 'ru' ? 'Закрыть' : 'Close'}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleApplicationSubmit} className="space-y-4">
                  <p className="text-xs text-[#6B7280] dark:text-slate-400 leading-relaxed">
                    {tr(activeService.subtitle, language)}
                  </p>

                  {formError && (
                    <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-xs font-semibold text-[#2563EB]">
                      {formError}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                      {tr(GOV_COPY.iinLabel, language)} *
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={12}
                      value={iin}
                      onChange={(e) => setIin(e.target.value.replace(/\D/g, ''))}
                      placeholder="950412300841"
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono tabular-nums tracking-wider"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                        {tr(KASPI_TEXT.common.yourName, language)} *
                      </label>
                      <input
                        type="text"
                        value={applicantName}
                        onChange={(e) => setApplicantName(e.target.value)}
                        placeholder={language === 'en' ? 'Full name' : 'ФИО'}
                        className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                        required
                      />
                    </div>
                    <div>
                      <PhoneInputKZ
                        language={language}
                        label={`${tr(KASPI_TEXT.common.yourPhone, language)} *`}
                        value={applicantPhone}
                        onChange={setApplicantPhone}
                        required
                      />
                    </div>
                  </div>

                  {activeService.extraFields?.map((field) => (
                    <div key={field.id}>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                        {tr(field.label, language)} {field.required ? '*' : ''}
                      </label>
                      {field.type === 'select' && field.options ? (
                        <select
                          value={extraValues[field.id] || ''}
                          onChange={(e) => setExtraValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                          required={field.required}
                        >
                          {field.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {tr(opt.label, language)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={field.type || 'text'}
                          value={extraValues[field.id] || ''}
                          onChange={(e) => setExtraValues((prev) => ({ ...prev, [field.id]: e.target.value }))}
                          placeholder={tr(field.placeholder, language)}
                          className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                          required={field.required}
                        />
                      )}
                    </div>
                  ))}

                  {(activeService.requiresAmountInput || activeService.feeKzt) && (
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                        {tr(GOV_COPY.amountLabel, language)}
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={amountInput}
                        onChange={(e) => setAmountInput(e.target.value)}
                        placeholder={activeService.feeKzt ? String(activeService.feeKzt) : '5000'}
                        readOnly={Boolean(activeService.feeKzt && !activeService.requiresAmountInput)}
                        className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono font-bold tabular-nums"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                      {tr(GOV_COPY.commentLabel, language)}
                    </label>
                    <input
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="..."
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm transition-colors active:scale-[0.99]"
                  >
                    {tr(GOV_COPY.submitApplication, language)}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
