import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowLeft,
  ArrowUpRight,
  Baby,
  BadgePercent,
  Banknote,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Copy,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileBadge2,
  FileText,
  Gauge,
  Globe,
  KeyRound,
  Landmark,
  Layers,
  Lightbulb,
  Lock,
  PieChart,
  PiggyBank,
  PlusCircle,
  QrCode,
  Receipt,
  RefreshCw,
  ScanFace,
  Smartphone,
  Wifi,
  XCircle,
} from 'lucide-react';
import {
  Currency,
  Language,
  OrderBooking,
  UserProfile,
  WalletBalances,
} from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import {
  CardMainTab,
  INITIAL_SUBSCRIPTIONS,
  PAYGO_CARD_TEXT,
  SubscriptionItem,
  trCard,
} from '../data/paygoCardData';
import {
  ActiveCardModal,
  BlockCardModal,
  CardRequisitesModal,
  CardlessCashModal,
  ChangePinModal,
  ChildCardModal,
  CloseAccountModal,
  HelpfulTipsModal,
  PaygoQrModal,
  ReissueCardModal,
  ReserveCashModal,
  ServicesTariffsModal,
  SpendingAnalyticsModal,
  SubscriptionsModal,
  TerminalsAtmsModal,
  TopUpCardModal,
  VisaPhoneTopUpModal,
  WhatsAppSubmitInput,
  WithdrawalLimitModal,
  triggerStatementDownload,
} from './PaygoCardModals';
import { PhoneInputKZ } from './PhoneInputKZ';
import { formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';

type BankSubView = 'menu' | 'installment' | 'loan' | 'deposit' | 'certificates';

const COPY = {
  title: { kk: 'Менің Банкім', ru: 'Мой Банк', en: 'My Bank' },
  goldSubtitle: {
    kk: 'Жеке шот · Нақты теңгерім',
    ru: 'Текущий счёт · Реальный баланс',
    en: 'Personal Account · Real Balance',
  },
  menu: {
    installment: {
      title: { kk: '0-0-12 Бөліп төлеу', ru: 'Рассрочка 0-0-12', en: '0-0-12 Installment Plan' },
      sub: { kk: '3, 6, 12 айға 0% артық төлемсіз', ru: 'На 3, 6, 12 мес без переплаты', en: '3, 6, 12 months at 0% markup' },
    },
    loan: {
      title: { kk: 'Ақшалай кредит', ru: 'Кредит наличными', en: 'Cash Loan' },
      sub: { kk: '50 000 ₸ – 5 000 000 ₸ · 6–60 ай', ru: '50 000 ₸ – 5 000 000 ₸ · 6–60 мес', en: '50,000 ₸ – 5,000,000 ₸ · 6–60 mo' },
    },
    deposit: {
      title: { kk: 'Депозиттер', ru: 'Депозиты', en: 'Deposits' },
      sub: { kk: 'Жылдық мөлшерлеме 14.5% · 0.00 ₸', ru: 'Ставка 14.5% годовых · 0.00 ₸', en: '14.5% annual rate · 0.00 ₸' },
    },
    certificates: {
      title: { kk: 'Анықтамалар', ru: 'Справки', en: 'Certificates' },
      sub: { kk: 'Шот бар-жоғы және қалдық туралы анықтама', ru: 'О наличии счета и доступном остатке', en: 'Official account & balance certificates' },
    },
  },
  fields: {
    fullName: { kk: 'Аты-жөні', ru: 'ФИО полностью', en: 'Full Name' },
    iin: { kk: 'ЖСН (12 сан)', ru: 'ИИН (12 цифр)', en: 'IIN (12 digits)' },
    phone: { kk: 'Телефон нөмірі', ru: 'Номер телефона', en: 'Phone Number' },
    amount: { kk: 'Сома', ru: 'Сумма', en: 'Amount' },
    term: { kk: 'Мерзімі', ru: 'Срок', en: 'Term' },
    months: { kk: 'ай', ru: 'мес', en: 'mo' },
    monthlyPay: { kk: 'Ай сайынғы төлем', ru: 'Ежемесячный платёж', en: 'Monthly Payment' },
    iinError: { kk: 'ЖСН дәл 12 саннан тұруы тиіс.', ru: 'ИИН должен состоять ровно из 12 цифр.', en: 'IIN must be exactly 12 digits.' },
  },
  installmentCta: { kk: 'Бөліп төлеуге өтінім беру', ru: 'Подать заявку на рассрочку', en: 'Submit Installment Application' },
  loanCta: { kk: 'Кредитке өтінім жіберу', ru: 'Отправить заявку на кредит', en: 'Submit Loan Application' },
  depositCta: { kk: 'Депозит ашуға өтінім', ru: 'Заявка на открытие депозита', en: 'Submit Deposit Request' },
  certCta: { kk: 'Анықтамаға сұраныс жіберу', ru: 'Запросить справку', en: 'Request Certificate' },
  acceptedTitle: { kk: 'Өтінім қабылданды', ru: 'Заявка принята', en: 'Application Accepted' },
  acceptedSub: {
    kk: 'Өтінім PAYGO.WORLD жүйесінде сәтті тіркелді. Нақты теңгерім 0.00 ₸ күйінде қалады.',
    ru: 'Заявка успешно оформлена в PAYGO.WORLD. Реальный баланс остаётся 0.00 ₸.',
    en: 'Application recorded in PAYGO.WORLD. Real balance remains 0.00 ₸.',
  },
  depositProjected: { kk: 'Болжамды сыйақы (14.5%)', ru: 'Ожидаемый доход (14.5%)', en: 'Projected Interest (14.5%)' },
  depositTotalEnd: { kk: 'Мерзім соңындағы сома', ru: 'Сумма в конце срока', en: 'Total at Maturity' },
  certTypeLabel: { kk: 'Анықтама түрі', ru: 'Тип справки', en: 'Certificate Type' },
  certLangLabel: { kk: 'Құжат тілі', ru: 'Язык документа', en: 'Document Language' },
  bioTitle: { kk: 'Биометрия / Жеке басты растау', ru: 'Биометрия / Kaspi ID', en: 'Face ID Biometric Verification' },
  bioBtn: { kk: 'Биометриядан өту', ru: 'Пройти биометрию', en: 'Face ID Verification' },
  bioRetake: { kk: 'Қайта растау', ru: 'Обновить фото', en: 'Re-verify' },
  bioVerifiedBadge: { kk: 'Биометрия сәтті расталды ✓', ru: 'Биометрия успешно подтверждена ✓', en: 'Biometric Face ID Verified ✓' },
  bioUnverifiedSub: {
    kk: 'Банктік өтінімдер үшін жеке басыңызды жылдам растаңыз',
    ru: 'Подтвердите личность для банковских заявок',
    en: 'Verify your identity for banking requests',
  },
};

function calcAnnuity(amount: number, months: number, apr = 0.22): number {
  const r = apr / 12;
  const factor = Math.pow(1 + r, months);
  return Math.round((amount * r * factor) / (factor - 1));
}

function loadBool(key: string, fallback: boolean): boolean {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) === true : fallback;
  } catch {
    return fallback;
  }
}

interface KaspiBankViewProps {
  language: Language;
  currency: Currency;
  balances: WalletBalances;
  showBalance?: boolean;
  onToggleShowBalance?: () => void;
  cardBlocked?: boolean;
  onToggleCardBlocked?: () => void;
  orders: OrderBooking[];
  user: UserProfile | null;
  onSaveUser: (u: UserProfile) => void;
  onOpenBiometric: () => void;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking, onConfirmed?: () => void) => void | boolean;
}

export function KaspiBankView({
  language,
  currency,
  balances,
  showBalance = true,
  onToggleShowBalance,
  cardBlocked: cardBlockedProp,
  onToggleCardBlocked,
  orders,
  user,
  onSaveUser,
  onOpenBiometric,
  onBack,
  onDone,
  onRecordOrder,
}: KaspiBankViewProps) {
  const [subView, setSubView] = useState<BankSubView>('menu');
  const [cardTab, setCardTab] = useState<CardMainTab>('actions');
  const [activeModal, setActiveModal] = useState<ActiveCardModal>(null);
  const [showCardNumber, setShowCardNumber] = useState(false);

  // Interactive card controls persisted cleanly
  const [onlinePayments, setOnlinePayments] = useState<boolean>(() => loadBool('paygo_online_pay', true));
  const [localCardBlocked, setLocalCardBlocked] = useState<boolean>(() => loadBool('paygo_card_blocked', false));
  const cardBlocked = cardBlockedProp ?? localCardBlocked;
  const [pinChangedNotice, setPinChangedNotice] = useState<boolean>(false);
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>(() => {
    try {
      const raw = localStorage.getItem('paygo_subscriptions');
      return raw ? (JSON.parse(raw) as SubscriptionItem[]) : INITIAL_SUBSCRIPTIONS;
    } catch {
      return INITIAL_SUBSCRIPTIONS;
    }
  });

  // Statement filters
  const [statementPeriod, setStatementPeriod] = useState<'week' | 'month' | 'custom'>('month');
  const [customFrom, setCustomFrom] = useState(() => new Date(Date.now() - 7 * 86400000).toISOString().slice(0, 10));
  const [customTo, setCustomTo] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    localStorage.setItem('paygo_online_pay', JSON.stringify(onlinePayments));
  }, [onlinePayments]);

  useEffect(() => {
    if (cardBlockedProp === undefined) {
      localStorage.setItem('paygo_card_blocked', JSON.stringify(localCardBlocked));
    }
  }, [cardBlockedProp, localCardBlocked]);

  useEffect(() => {
    localStorage.setItem('paygo_subscriptions', JSON.stringify(subscriptions));
  }, [subscriptions]);

  // Common form fields for Loans / Certificates / Card requests
  const [fullName, setFullName] = useState(user?.name || '');
  const [iin, setIin] = useState(user?.iin || '');
  const [phone, setPhone] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [formError, setFormError] = useState('');
  const [submittedOrder, setSubmittedOrder] = useState<OrderBooking | null>(null);
  const [copiedOrder, setCopiedOrder] = useState(false);

  // 0-0-12 Installment state
  const [instAmount, setInstAmount] = useState(240000);
  const [instTerm, setInstTerm] = useState<3 | 6 | 12>(12);

  // Cash Loan state (50,000 - 5,000,000; 6 - 60 months)
  const [loanAmount, setLoanAmount] = useState(600000);
  const [loanTerm, setLoanTerm] = useState(24);

  // Deposit state (14.5% annual)
  const [depAmount, setDepAmount] = useState(500000);
  const [depTerm, setDepTerm] = useState<3 | 6 | 12 | 24>(12);

  // Certificates state
  const [certType, setCertType] = useState<string>('О наличии счета');
  const [certDocLang, setCertDocLang] = useState('Русский');

  const resetFormState = (nextView: BankSubView) => {
    setFormError('');
    setSubmittedOrder(null);
    setSubView(nextView);
  };

  const persistContact = (nameVal: string, phoneVal: string) => {
    if (nameVal.trim() && phoneVal.trim()) {
      onSaveUser({
        ...(user || {
          email: 'member@paygo.world',
          memberId: `PGW-${Math.floor(100000 + Math.random() * 899999)}`,
        }),
        name: nameVal.trim(),
        phone: phoneVal.trim(),
      });
    }
  };

  const validateNameIinPhone = (): boolean => {
    setFormError('');
    if (!fullName.trim() || !phone.trim() || !iin.trim()) {
      setFormError(tr(KASPI_TEXT.common.requiredError, language));
      return false;
    }
    if (!/^\d{12}$/.test(iin.trim())) {
      setFormError(tr(COPY.fields.iinError, language));
      return false;
    }
    return true;
  };

  const submitOrder = (params: WhatsAppSubmitInput) => {
    const cName = (params.customerName || fullName || user?.name || 'PAYGOWORLD Client').trim();
    const cPhone = (params.customerPhone || phone || user?.phone || '').trim();
    persistContact(cName, cPhone);

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 2,
      categoryTitle: tr(params.categoryTitle, language),
      subServiceTitle: tr(params.serviceTitle, language),
      provider: params.provider,
      customerName: cName,
      customerPhone: cPhone,
      quantity: 1,
      totalFormatted: formatMoney(params.amount, 'KZT', false),
      paymentMethodLabel: 'PAYGOWORLD Bank Desk',
      details: params.details,
    });

    const detailMap: Record<string, string> = {};
    params.details.forEach((d) => {
      detailMap[d.label] = d.value;
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: params.categoryId,
      categoryTitle: params.categoryTitle,
      subServiceTitle: params.serviceTitle,
      provider: params.provider,
      customerName: cName,
      customerPhone: cPhone,
      amount: params.amount,
      currency: 'KZT',
      paymentMethod: 'card',
      details: detailMap,
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    onRecordOrder(order, () => {
      setSubmittedOrder(order);
    });
  };

  const statementPeriodLabel = useMemo(() => {
    if (statementPeriod === 'week') return trCard(PAYGO_CARD_TEXT.statement.week, language);
    if (statementPeriod === 'month') return trCard(PAYGO_CARD_TEXT.statement.month, language);
    return `${customFrom} – ${customTo}`;
  }, [statementPeriod, customFrom, customTo, language]);

  /* ---------------- RENDER: SUBMITTED CONFIRMATION ---------------- */
  if (submittedOrder) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => resetFormState('menu')}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">{tr(COPY.title, language)}</h1>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-6 space-y-5 shadow-xs">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(COPY.acceptedTitle, language)}
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400 max-w-md mx-auto">
              {tr(COPY.acceptedSub, language)}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#6B7280] dark:text-slate-400">
              {language === 'kk'
                ? 'Операция деректері / түбіртек'
                : language === 'ru'
                  ? 'Детали операции / квитанция'
                  : 'Operation Details / Receipt'}
            </p>
            <pre className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-800 text-xs font-mono text-[#1A1A1A] dark:text-slate-100 whitespace-pre-wrap break-words leading-relaxed">
              {submittedOrder.whatsappMessage}
            </pre>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(submittedOrder.whatsappMessage || submittedOrder.referenceCode);
                  setCopiedOrder(true);
                  setTimeout(() => setCopiedOrder(false), 1800);
                } catch {
                  setCopiedOrder(false);
                }
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              {copiedOrder ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>
                {copiedOrder
                  ? language === 'ru'
                    ? 'Чек скопирован'
                    : language === 'kk'
                      ? 'Чек көшірілді'
                      : 'Receipt Copied'
                  : language === 'ru'
                    ? 'Скопировать чек'
                    : language === 'kk'
                      ? 'Чекті көшіру'
                      : 'Copy Receipt'}
              </span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => resetFormState('menu')}
                className="min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm"
              >
                {PAYGO_CARD_TEXT.cardName}
              </button>
              <button
                type="button"
                onClick={onDone}
                className="min-h-[44px] rounded-xl bg-[#1A1A1A] text-white font-semibold text-sm"
              >
                {tr(KASPI_TEXT.nav.home, language)}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------- RENDER: SHARED FORM INPUTS ---------------- */
  const renderIdentityFields = () => (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
          {tr(COPY.fields.fullName, language)} *
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => { setFullName(e.target.value); setFormError(''); }}
          placeholder="Айбек Нұрланов"
          className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
          required
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
          {tr(COPY.fields.iin, language)} *
        </label>
        <input
          type="text"
          inputMode="numeric"
          maxLength={12}
          value={iin}
          onChange={(e) => { setIin(e.target.value.replace(/\D/g, '').slice(0, 12)); setFormError(''); }}
          placeholder="950412300412"
          className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono tracking-wider"
          required
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
          {tr(COPY.fields.phone, language)} *
        </label>
        <PhoneInputKZ
          value={phone}
          onChange={(val) => {
            setPhone(val);
            setFormError('');
          }}
          trustedContacts={user?.trustedContacts}
          language={language}
          required
        />
      </div>
    </div>
  );

  const instMonthly = Math.round(instAmount / instTerm);
  const loanMonthly = calcAnnuity(loanAmount, loanTerm, 0.22);
  const depInterest = Math.round(depAmount * 0.145 * (depTerm / 12));
  const depMaturityTotal = depAmount + depInterest;
  const activeSubCount = subscriptions.filter((s) => s.active).length;

  return (
    <div className="space-y-4 pb-24">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => (subView === 'menu' ? onBack() : resetFormState('menu'))}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {subView === 'menu'
              ? `${tr(COPY.title, language)} · ${PAYGO_CARD_TEXT.cardName}`
              : subView === 'installment'
                ? tr(COPY.menu.installment.title, language)
                : subView === 'loan'
                  ? tr(COPY.menu.loan.title, language)
                  : subView === 'deposit'
                    ? tr(COPY.menu.deposit.title, language)
                    : tr(COPY.menu.certificates.title, language)}
          </h1>
        </div>
      </div>

      {/* MAIN KASPI GOLD-STYLE PAYGOWORLD CARD SCREEN */}
      {subView === 'menu' && (
        <div className="space-y-4">
          {/* 1. TOP CARD HEADER ("PAYGOWORLD") + 3 HORIZONTAL TABS */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs">
            {/* Sleek Gold / Dark Card Banner */}
            <div className="p-4 sm:p-5 bg-gradient-to-br from-[#1A1A1A] via-[#262629] to-[#111113] text-white relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-gradient-to-br from-[#D4AF37]/25 to-transparent pointer-events-none" />
              <div className="relative space-y-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-9 rounded-lg bg-gradient-to-br from-[#E6C567] via-[#D4AF37] to-[#9E7818] text-[#1A1A1A] flex items-center justify-center font-black text-[11px] tracking-wider shadow-sm shrink-0">
                      GOLD
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                          {PAYGO_CARD_TEXT.cardName}
                        </span>
                        <Wifi className="w-4 h-4 text-[#D4AF37] rotate-90" />
                      </div>
                      <p className="text-[11px] text-slate-300">{tr(COPY.goldSubtitle, language)}</p>
                    </div>
                  </div>

                  {cardBlocked ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2563EB] text-white text-[11px] font-bold">
                      <Lock className="w-3 h-3" />
                      {trCard(PAYGO_CARD_TEXT.blockedBadge, language)}
                    </span>
                  ) : (
                    <span className="text-[11px] font-semibold text-[#D4AF37]">VISA Gold</span>
                  )}
                </div>

                {/* Balance & Masked Card Number */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[11px] text-slate-400">
                        {language === 'ru' ? 'Доступно' : language === 'kk' ? 'Қолжетімді қалдық' : 'Available Balance'}
                      </p>
                      {onToggleShowBalance && (
                        <button
                          type="button"
                          onClick={onToggleShowBalance}
                          aria-label={showBalance ? 'Hide balance' : 'Show balance'}
                          className="w-6 h-6 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center transition-colors"
                        >
                          {showBalance ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                    <div className="font-mono text-3xl sm:text-4xl font-extrabold text-white tabular-nums tracking-tight">
                      {showBalance ? formatMoney(balances[currency], currency, true) : '•••••• ₸'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-200 tracking-wider">
                      {showCardNumber ? PAYGO_CARD_TEXT.cardNumberFull : PAYGO_CARD_TEXT.cardNumberMasked}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowCardNumber((prev) => !prev)}
                      aria-label={showCardNumber ? 'Hide card number' : 'Show card number'}
                      className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                    >
                      {showCardNumber ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {pinChangedNotice && (
              <div className="px-4 py-2 bg-[#16A34A]/10 text-[#16A34A] text-xs font-bold flex items-center justify-between">
                <span>
                  {language === 'ru'
                    ? 'ПИН-КОД карты PAYGOWORLD успешно изменён ✓'
                    : language === 'kk'
                      ? 'PAYGOWORLD картасының ПИН-КОД-ы жаңартылды ✓'
                      : 'PAYGOWORLD PIN updated ✓'}
                </span>
                <button type="button" onClick={() => setPinChangedNotice(false)} className="underline text-[11px]">
                  OK
                </button>
              </div>
            )}

            {/* 3 HORIZONTAL TABS: [ Действия ] | [ Инфо ] | [ Выписка ] */}
            <div
              role="tablist"
              aria-label="PAYGOWORLD tabs"
              className="grid grid-cols-3 border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900"
            >
              {(
                [
                  { id: 'actions' as const, label: PAYGO_CARD_TEXT.tabs.actions },
                  { id: 'info' as const, label: PAYGO_CARD_TEXT.tabs.info },
                  { id: 'statement' as const, label: PAYGO_CARD_TEXT.tabs.statement },
                ] as const
              ).map((tab) => {
                const isActive = cardTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setCardTab(tab.id)}
                    className={`min-h-[48px] px-2 text-xs sm:text-sm font-extrabold whitespace-nowrap border-b-2 transition-colors ${
                      isActive
                        ? 'border-[#2563EB] text-[#2563EB]'
                        : 'border-transparent text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-200'
                    }`}
                  >
                    {trCard(tab.label, language)}
                  </button>
                );
              })}
            </div>

            {/* TAB 1: ДЕЙСТВИЯ */}
            {cardTab === 'actions' && (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {/* 1. PAYGOWORLD QR */}
                <button
                  type="button"
                  onClick={() => setActiveModal('qr')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                      <QrCode className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.qr, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.qrSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 2. Пополнить PAYGOWORLD */}
                <button
                  type="button"
                  onClick={() => setActiveModal('topup')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center shrink-0">
                      <PlusCircle className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.topUp, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.topUpSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 3. Оплата в интернете (Toggle ON/OFF) */}
                <div className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 min-h-[64px]">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Globe className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.onlinePay, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(
                          onlinePayments ? PAYGO_CARD_TEXT.actions.onlinePaySubOn : PAYGO_CARD_TEXT.actions.onlinePaySubOff,
                          language
                        )}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={onlinePayments}
                    aria-label={trCard(PAYGO_CARD_TEXT.actions.onlinePay, language)}
                    onClick={() => setOnlinePayments((prev) => !prev)}
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                      onlinePayments ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        onlinePayments ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 4. Платные сервисы и подписки */}
                <button
                  type="button"
                  onClick={() => setActiveModal('subscriptions')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.subscriptions, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.subscriptionsSub, language)} · {activeSubCount}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 5. Оформить PAYGOWORLD ребёнку */}
                <button
                  type="button"
                  onClick={() => setActiveModal('child_card')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#F59E0B]/10 text-[#F59E0B] flex items-center justify-center shrink-0">
                      <Baby className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.childCard, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.childCardSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 6. Заказать сумму на снятие */}
                <button
                  type="button"
                  onClick={() => setActiveModal('reserve_cash')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#0EA5E9]/10 text-[#0EA5E9] flex items-center justify-center shrink-0">
                      <Banknote className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.reserveCash, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.reserveCashSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 7. Перевыпустить PAYGOWORLD онлайн */}
                <button
                  type="button"
                  onClick={() => setActiveModal('reissue')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 text-[#B5891E] flex items-center justify-center shrink-0">
                      <RefreshCw className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.reissue, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.reissueSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 8. Сменить ПИН-КОД */}
                <button
                  type="button"
                  onClick={() => setActiveModal('change_pin')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#1A1A1A]/10 dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 flex items-center justify-center shrink-0">
                      <KeyRound className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.changePin, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.changePinSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 9. Заблокировать карту (Interactive Switch + Confirmation Modal) */}
                <div className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 min-h-[64px] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors">
                  <button
                    type="button"
                    onClick={() => setActiveModal('block_card')}
                    className="flex items-center gap-3.5 min-w-0 flex-1 text-left"
                  >
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        cardBlocked ? 'bg-[#2563EB] text-white' : 'bg-[#2563EB]/10 text-[#2563EB]'
                      }`}
                    >
                      <Lock className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.blockCard, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(
                          cardBlocked ? PAYGO_CARD_TEXT.actions.blockCardSubOn : PAYGO_CARD_TEXT.actions.blockCardSubOff,
                          language
                        )}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={cardBlocked}
                    aria-label={trCard(PAYGO_CARD_TEXT.actions.blockCard, language)}
                    onClick={() => setActiveModal('block_card')}
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                      cardBlocked ? 'bg-[#2563EB]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        cardBlocked ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                {/* 10. Снять деньги без карты */}
                <button
                  type="button"
                  onClick={() => setActiveModal('cardless_cash')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#10B981]/10 text-[#10B981] flex items-center justify-center shrink-0">
                      <Smartphone className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.cardlessCash, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.cardlessCashSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>

                {/* 11. Закрыть PAYGOWORLD */}
                <button
                  type="button"
                  onClick={() => setActiveModal('close_card')}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-[#6B7280]/10 text-[#6B7280] dark:text-slate-300 flex items-center justify-center shrink-0">
                      <XCircle className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#2563EB] truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.closeCard, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {trCard(PAYGO_CARD_TEXT.actions.closeCardSub, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>
              </div>
            )}

            {/* TAB 2: ИНФО */}
            {cardTab === 'info' && (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {[
                  {
                    id: 'analytics',
                    icon: PieChart,
                    iconBg: 'bg-[#2563EB]/10 text-[#2563EB]',
                    title: PAYGO_CARD_TEXT.info.analytics,
                    sub: PAYGO_CARD_TEXT.info.analyticsSub,
                    onClick: () => setActiveModal('analytics'),
                  },
                  {
                    id: 'cash_limit',
                    icon: Gauge,
                    iconBg: 'bg-[#16A34A]/10 text-[#16A34A]',
                    title: PAYGO_CARD_TEXT.info.cashLimit,
                    sub: PAYGO_CARD_TEXT.info.cashLimitSub,
                    onClick: () => setActiveModal('cash_limit'),
                  },
                  {
                    id: 'requisites',
                    icon: FileText,
                    iconBg: 'bg-[#2563EB]/10 text-[#2563EB]',
                    title: PAYGO_CARD_TEXT.info.requisites,
                    sub: PAYGO_CARD_TEXT.info.requisitesSub,
                    onClick: () => setActiveModal('requisites'),
                  },
                  {
                    id: 'certificates',
                    icon: FileBadge2,
                    iconBg: 'bg-[#1A1A1A]/10 dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100',
                    title: PAYGO_CARD_TEXT.info.certificates,
                    sub: PAYGO_CARD_TEXT.info.certificatesSub,
                    onClick: () => resetFormState('certificates'),
                  },
                  {
                    id: 'tariffs',
                    icon: CreditCard,
                    iconBg: 'bg-[#D4AF37]/15 text-[#B5891E]',
                    title: PAYGO_CARD_TEXT.info.tariffs,
                    sub: PAYGO_CARD_TEXT.info.tariffsSub,
                    onClick: () => setActiveModal('tariffs'),
                  },
                  {
                    id: 'atms',
                    icon: Building2,
                    iconBg: 'bg-[#0EA5E9]/10 text-[#0EA5E9]',
                    title: PAYGO_CARD_TEXT.info.atms,
                    sub: PAYGO_CARD_TEXT.info.atmsSub,
                    onClick: () => setActiveModal('atms'),
                  },
                  {
                    id: 'tips',
                    icon: Lightbulb,
                    iconBg: 'bg-[#F59E0B]/10 text-[#F59E0B]',
                    title: PAYGO_CARD_TEXT.info.tips,
                    sub: PAYGO_CARD_TEXT.info.tipsSub,
                    onClick: () => setActiveModal('tips'),
                  },
                  {
                    id: 'visa_phone',
                    icon: Smartphone,
                    iconBg: 'bg-[#8B5CF6]/10 text-[#8B5CF6]',
                    title: PAYGO_CARD_TEXT.info.visaPhone,
                    sub: PAYGO_CARD_TEXT.info.visaPhoneSub,
                    onClick: () => setActiveModal('visa_phone'),
                  },
                ].map((row) => {
                  const Icon = row.icon;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={row.onClick}
                      className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 transition-colors min-h-[64px]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${row.iconBg}`}>
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                            {trCard(row.title, language)}
                          </p>
                          <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                            {trCard(row.sub, language)}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                    </button>
                  );
                })}
              </div>
            )}

            {/* TAB 3: ВЫПИСКА */}
            {cardTab === 'statement' && (
              <div className="p-4 sm:p-5 space-y-4">
                {/* Date Range Filter & Download PDF / Share */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'week' as const, label: PAYGO_CARD_TEXT.statement.week },
                        { id: 'month' as const, label: PAYGO_CARD_TEXT.statement.month },
                        { id: 'custom' as const, label: PAYGO_CARD_TEXT.statement.custom },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setStatementPeriod(f.id)}
                        className={`min-h-[38px] px-3 rounded-xl text-xs font-bold border transition-colors ${
                          statementPeriod === f.id
                            ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-[#1A1A1A] dark:border-[#2563EB]'
                            : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-200 border-transparent'
                        }`}
                      >
                        {trCard(f.label, language)}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => triggerStatementDownload(language, orders, statementPeriodLabel)}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>{trCard(PAYGO_CARD_TEXT.statement.downloadPdf, language)}</span>
                    </button>
                  </div>
                </div>

                {statementPeriod === 'custom' && (
                  <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {language === 'ru' ? 'С даты' : language === 'kk' ? 'Бастап' : 'From'}
                      </label>
                      <input
                        type="date"
                        value={customFrom}
                        onChange={(e) => setCustomFrom(e.target.value)}
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {language === 'ru' ? 'По дату' : language === 'kk' ? 'Дейін' : 'To'}
                      </label>
                      <input
                        type="date"
                        value={customTo}
                        onChange={(e) => setCustomTo(e.target.value)}
                        className="w-full min-h-[38px] px-2.5 rounded-lg border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-mono"
                      />
                    </div>
                  </div>
                )}

                {/* Real Transaction Log List (starts empty with "Операций пока нет") */}
                {orders.length === 0 ? (
                  <div className="py-10 text-center space-y-2 border border-dashed border-[#E5E7EB] dark:border-slate-800 rounded-2xl px-4">
                    <Receipt className="w-8 h-8 text-[#6B7280] dark:text-slate-500 mx-auto" />
                    <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {trCard(PAYGO_CARD_TEXT.statement.emptyTitle, language)}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 max-w-md mx-auto">
                      {trCard(PAYGO_CARD_TEXT.statement.emptySub, language)}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 border-t border-[#E5E7EB] dark:border-slate-800">
                    {orders.map((order) => {
                      const isIncoming =
                        order.direction === 'in' ||
                        order.categoryId === 'card-topup' ||
                        order.categoryId === 'visa-phone-topup';
                      return (
                        <div key={order.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start gap-3">
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                                isIncoming
                                  ? 'bg-[#16A34A]/10 text-[#16A34A]'
                                  : 'bg-[#2563EB]/10 text-[#2563EB]'
                              }`}
                            >
                              {isIncoming ? <ArrowDownLeft className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                            </span>
                            <div>
                              <div className="text-xs font-mono text-[#6B7280] dark:text-slate-400 flex items-center gap-1.5">
                                <Calendar className="w-3 h-3" />
                                <span className="font-bold text-[#1A1A1A] dark:text-slate-100">{order.referenceCode}</span>
                                <span>·</span>
                                <span>{tr(order.categoryTitle, language)}</span>
                                <span>·</span>
                                <span>{order.createdAt}</span>
                              </div>
                              <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                                {tr(order.subServiceTitle, language)}
                              </p>
                              <p className="text-xs text-[#6B7280] dark:text-slate-400">
                                {order.customerName} · {order.customerPhone}
                              </p>
                            </div>
                          </div>
                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                            <span
                              className={`font-mono text-sm font-extrabold tabular-nums ${
                                isIncoming
                                  ? 'text-[#16A34A]'
                                  : 'text-[#1A1A1A] dark:text-slate-100'
                              }`}
                            >
                              {isIncoming ? '+' : '-'}{formatMoney(order.amount, order.currency, true)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{language === 'ru' ? 'Выполнено' : language === 'kk' ? 'Орындалды' : 'Done'}</span>
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* 2. BIOMETRIC FACE ID VERIFICATION CARD */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5 min-w-0">
              {user?.biometricVerified && user.biometricPhotoUrl ? (
                <img
                  src={user.biometricPhotoUrl}
                  alt={user.name}
                  className="w-12 h-12 rounded-xl object-cover border-2 border-[#16A34A] shrink-0"
                />
              ) : (
                <span className="w-12 h-12 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                  <ScanFace className="w-6 h-6" />
                </span>
              )}
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {tr(COPY.bioTitle, language)}
                  </h2>
                  {user?.biometricVerified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-[#16A34A]/15 text-[#16A34A] text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {tr(COPY.bioVerifiedBadge, language)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {user?.biometricVerified && user.biometricVerifiedAt
                    ? `${user.name} · ${user.biometricVerifiedAt}`
                    : tr(COPY.bioUnverifiedSub, language)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenBiometric}
              className={`min-h-[44px] px-4 rounded-xl font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-2 shrink-0 transition-colors ${
                user?.biometricVerified
                  ? 'bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 border border-[#E5E7EB] dark:border-slate-700'
                  : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
              }`}
            >
              <ScanFace className="w-4 h-4" />
              <span>{tr(user?.biometricVerified ? COPY.bioRetake : COPY.bioBtn, language)}</span>
            </button>
          </section>

          {/* 3. LOANS, INSTALLMENT & DEPOSITS SECTION */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="px-5 py-3.5 border-b border-[#E5E7EB] dark:border-slate-800">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6B7280] dark:text-slate-400">
                {trCard(PAYGO_CARD_TEXT.extraBankSection, language)}
              </h2>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
              {[
                {
                  id: 'installment' as const,
                  icon: BadgePercent,
                  iconBg: 'bg-[#2563EB] text-white',
                  title: COPY.menu.installment.title,
                  sub: COPY.menu.installment.sub,
                },
                {
                  id: 'loan' as const,
                  icon: CreditCard,
                  iconBg: 'bg-[#F59E0B] text-white',
                  title: COPY.menu.loan.title,
                  sub: COPY.menu.loan.sub,
                },
                {
                  id: 'deposit' as const,
                  icon: PiggyBank,
                  iconBg: 'bg-[#10B981] text-white',
                  title: COPY.menu.deposit.title,
                  sub: COPY.menu.deposit.sub,
                },
              ].map((row) => {
                const Icon = row.icon;
                return (
                  <button
                    key={row.id}
                    type="button"
                    onClick={() => resetFormState(row.id)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800 active:bg-[#EFEFF2] transition-colors min-h-[68px]"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${row.iconBg}`}>
                        <Icon className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                          {tr(row.title, language)}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">{tr(row.sub, language)}</p>
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* SUB-VIEW 1: 0-0-12 БӨЛІП ТӨЛЕУ */}
      {subView === 'installment' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-5 shadow-xs">
            <div className="flex items-center justify-between">
              <label htmlFor="inst-slider" className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                {tr(COPY.fields.amount, language)}
              </label>
              <span className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(instAmount, 'KZT', false)}
              </span>
            </div>

            <input
              id="inst-slider"
              type="range"
              min={30000}
              max={2000000}
              step={10000}
              value={instAmount}
              onChange={(e) => setInstAmount(Number(e.target.value))}
              className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
            />

            <div className="space-y-2">
              <span className="block text-xs font-bold text-[#6B7280] dark:text-slate-400">{tr(COPY.fields.term, language)}</span>
              <div className="grid grid-cols-3 gap-2">
                {([3, 6, 12] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setInstTerm(m)}
                    className={`min-h-[42px] rounded-xl border font-mono text-xs sm:text-sm font-bold ${
                      instTerm === m ? 'bg-[#2563EB] text-white border-[#2563EB]' : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-800'
                    }`}
                  >
                    {m} {tr(COPY.fields.months, language)} (0%)
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-[#6B7280] dark:text-slate-400">{tr(COPY.fields.monthlyPay, language)}</span>
              <span className="font-mono text-2xl font-extrabold text-[#2563EB] tabular-nums">
                {formatMoney(instMonthly, 'KZT', false)} / {tr(COPY.fields.months, language)}
              </span>
            </div>
          </div>

          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!validateNameIinPhone()) return;
              submitOrder({
                categoryId: 'bank-installment',
                categoryTitle: COPY.menu.installment.title,
                serviceTitle: COPY.menu.installment.title,
                provider: 'PAYGOWORLD 0-0-12',
                amount: instAmount,
                details: [
                  { label: tr(COPY.fields.amount, language), value: formatMoney(instAmount, 'KZT', false) },
                  { label: tr(COPY.fields.term, language), value: `${instTerm} ${tr(COPY.fields.months, language)}` },
                  { label: tr(COPY.fields.monthlyPay, language), value: formatMoney(instMonthly, 'KZT', false) },
                  { label: tr(COPY.fields.iin, language), value: iin.trim() },
                ],
              });
            }}
            className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs"
          >
            {formError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{formError}</div>}
            {renderIdentityFields()}
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tr(COPY.installmentCta, language)}</span>
            </button>
          </form>
        </div>
      )}

      {/* SUB-VIEW 2: АҚШАЛАЙ КРЕДИТ */}
      {subView === 'loan' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-5 shadow-xs">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cash-amount" className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(COPY.fields.amount, language)}
                </label>
                <span className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(loanAmount, 'KZT', false)}
                </span>
              </div>
              <input
                id="cash-amount"
                type="range"
                min={50000}
                max={5000000}
                step={50000}
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
                className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
              />
              <div className="flex justify-between text-[11px] font-mono text-[#6B7280] dark:text-slate-400">
                <span>50 000 ₸</span>
                <span>5 000 000 ₸</span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="cash-term" className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(COPY.fields.term, language)}
                </label>
                <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {loanTerm} {tr(COPY.fields.months, language)}
                </span>
              </div>
              <input
                id="cash-term"
                type="range"
                min={6}
                max={60}
                step={6}
                value={loanTerm}
                onChange={(e) => setLoanTerm(Number(e.target.value))}
                className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#2563EB]"
              />
              <div className="grid grid-cols-5 gap-1.5">
                {[6, 12, 24, 36, 60].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setLoanTerm(m)}
                    className={`min-h-[36px] rounded-lg border font-mono text-xs font-bold ${
                      loanTerm === m ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-800'
                    }`}
                  >
                    {m} {tr(COPY.fields.months, language)}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
              <span className="text-xs sm:text-sm font-bold text-[#6B7280] dark:text-slate-400">{tr(COPY.fields.monthlyPay, language)}</span>
              <span className="font-mono text-2xl font-extrabold text-[#2563EB] tabular-nums">
                {formatMoney(loanMonthly, 'KZT', false)} / {tr(COPY.fields.months, language)}
              </span>
            </div>
          </div>

          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!validateNameIinPhone()) return;
              submitOrder({
                categoryId: 'bank-loan',
                categoryTitle: COPY.menu.loan.title,
                serviceTitle: COPY.menu.loan.title,
                provider: 'PAYGOWORLD Credit',
                amount: loanAmount,
                details: [
                  { label: tr(COPY.fields.amount, language), value: formatMoney(loanAmount, 'KZT', false) },
                  { label: tr(COPY.fields.term, language), value: `${loanTerm} ${tr(COPY.fields.months, language)}` },
                  { label: tr(COPY.fields.monthlyPay, language), value: formatMoney(loanMonthly, 'KZT', false) },
                  { label: tr(COPY.fields.iin, language), value: iin.trim() },
                ],
              });
            }}
            className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs"
          >
            {formError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{formError}</div>}
            {renderIdentityFields()}
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tr(COPY.loanCta, language)}</span>
            </button>
          </form>
        </div>
      )}

      {/* SUB-VIEW 3: ДЕПОЗИТТЕР */}
      {subView === 'deposit' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-5 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
              <span className="text-xs font-bold text-[#6B7280] dark:text-slate-400">{tr(COPY.goldSubtitle, language)}</span>
              <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(0, currency, true)}
              </span>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="dep-slider" className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(COPY.fields.amount, language)}
                </label>
                <span className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(depAmount, 'KZT', false)}
                </span>
              </div>
              <input
                id="dep-slider"
                type="range"
                min={10000}
                max={10000000}
                step={50000}
                value={depAmount}
                onChange={(e) => setDepAmount(Number(e.target.value))}
                className="w-full h-2 bg-[#E5E7EB] rounded-lg appearance-none cursor-pointer accent-[#10B981]"
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              {([3, 6, 12, 24] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setDepTerm(m)}
                  className={`min-h-[40px] rounded-xl border font-mono text-xs font-bold ${
                    depTerm === m ? 'bg-[#10B981] text-white border-[#10B981]' : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-800'
                  }`}
                >
                  {m} {tr(COPY.fields.months, language)}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280] dark:text-slate-400">{tr(COPY.depositProjected, language)}</span>
                <span className="font-mono font-bold text-[#10B981] tabular-nums">
                  +{formatMoney(depInterest, 'KZT', false)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                <span className="font-bold text-[#1A1A1A] dark:text-slate-100">{tr(COPY.depositTotalEnd, language)}</span>
                <span className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                  {formatMoney(depMaturityTotal, 'KZT', false)}
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              if (!validateNameIinPhone()) return;
              submitOrder({
                categoryId: 'bank-deposit',
                categoryTitle: COPY.menu.deposit.title,
                serviceTitle: { kk: 'PAYGOWORLD Депозит 14.5%', ru: 'Депозит PAYGOWORLD 14.5%', en: 'PAYGOWORLD Deposit 14.5%' },
                provider: 'PAYGOWORLD Treasury',
                amount: depAmount,
                details: [
                  { label: tr(COPY.fields.amount, language), value: formatMoney(depAmount, 'KZT', false) },
                  { label: tr(COPY.fields.term, language), value: `${depTerm} ${tr(COPY.fields.months, language)} (14.5%)` },
                  { label: tr(COPY.depositProjected, language), value: `+${formatMoney(depInterest, 'KZT', false)}` },
                  { label: tr(COPY.fields.iin, language), value: iin.trim() },
                ],
              });
            }}
            className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs"
          >
            {formError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{formError}</div>}
            {renderIdentityFields()}
            <button
              type="submit"
              className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{tr(COPY.depositCta, language)}</span>
            </button>
          </form>
        </div>
      )}

      {/* SUB-VIEW 4: СПРАВКИ / АНЫҚТАМАЛАР */}
      {subView === 'certificates' && (
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (!validateNameIinPhone()) return;
            submitOrder({
              categoryId: 'bank-certificate',
              categoryTitle: COPY.menu.certificates.title,
              serviceTitle: { kk: certType, ru: certType, en: certType },
              provider: 'PAYGOWORLD Statements Desk',
              amount: 0,
              details: [
                { label: tr(COPY.certTypeLabel, language), value: certType },
                { label: tr(COPY.certLangLabel, language), value: certDocLang },
                { label: tr(COPY.fields.iin, language), value: iin.trim() },
                { label: 'IBAN', value: PAYGO_CARD_TEXT.iban },
                { label: 'Баланс', value: '0.00 ₸' },
              ],
            });
          }}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 sm:p-6 space-y-4 max-w-xl shadow-xs"
        >
          <div className="flex items-center gap-2.5 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <Landmark className="w-5 h-5 text-[#2563EB]" />
            <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(COPY.menu.certificates.title, language)}
            </h2>
          </div>

          {formError && <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">{formError}</div>}

          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
              {tr(COPY.certTypeLabel, language)}
            </label>
            <select
              value={certType}
              onChange={(e) => setCertType(e.target.value)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-semibold"
            >
              <option value="О наличии счета">
                {language === 'kk' ? 'Шоттың бар-жоғы туралы анықтама' : 'О наличии счета'}
              </option>
              <option value="О доступном остатке">
                {language === 'kk' ? 'Қолжетімді қалдық туралы анықтама (0.00 ₸)' : 'О доступном остатке (0.00 ₸)'}
              </option>
              <option value="Выписка по счету">
                {language === 'kk' ? 'Шот бойынша көшірме (Выписка)' : 'Выписка по счету'}
              </option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
              {tr(COPY.certLangLabel, language)}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {['Қазақша', 'Русский', 'English'].map((dl) => (
                <button
                  key={dl}
                  type="button"
                  onClick={() => setCertDocLang(dl)}
                  className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                    certDocLang === dl ? 'bg-[#1A1A1A] text-white border-[#1A1A1A]' : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-800'
                  }`}
                >
                  {dl}
                </button>
              ))}
            </div>
          </div>

          {renderIdentityFields()}

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{tr(COPY.certCta, language)}</span>
          </button>
        </form>
      )}

      {/* ALL KASPI GOLD CARD INTERACTIVE MODALS */}
      {activeModal === 'qr' && (
        <PaygoQrModal
          language={language}
          user={user}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
      {activeModal === 'topup' && (
        <TopUpCardModal
          language={language}
          user={user}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
          onOpenAtms={() => setActiveModal('atms')}
        />
      )}
      {activeModal === 'subscriptions' && (
        <SubscriptionsModal
          language={language}
          subscriptions={subscriptions}
          onToggleSubscription={(id) =>
            setSubscriptions((prev) => prev.map((s) => (s.id === id ? { ...s, active: !s.active } : s)))
          }
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'child_card' && (
        <ChildCardModal
          language={language}
          user={user}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
      {activeModal === 'reserve_cash' && (
        <ReserveCashModal
          language={language}
          user={user}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
      {activeModal === 'reissue' && (
        <ReissueCardModal
          language={language}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
      {activeModal === 'change_pin' && (
        <ChangePinModal
          language={language}
          onClose={() => setActiveModal(null)}
          onPinUpdated={() => setPinChangedNotice(true)}
        />
      )}
      {activeModal === 'block_card' && (
        <BlockCardModal
          language={language}
          cardBlocked={cardBlocked}
          onToggleBlock={() => {
            if (onToggleCardBlocked) {
              onToggleCardBlocked();
            } else {
              setLocalCardBlocked((prev) => !prev);
            }
          }}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'cardless_cash' && (
        <CardlessCashModal language={language} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'close_card' && (
        <CloseAccountModal
          language={language}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
      {activeModal === 'analytics' && (
        <SpendingAnalyticsModal
          language={language}
          currency={currency}
          orders={orders}
          onClose={() => setActiveModal(null)}
        />
      )}
      {activeModal === 'cash_limit' && (
        <WithdrawalLimitModal language={language} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'requisites' && (
        <CardRequisitesModal language={language} user={user} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'tariffs' && (
        <ServicesTariffsModal language={language} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'atms' && (
        <TerminalsAtmsModal language={language} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'tips' && (
        <HelpfulTipsModal language={language} onClose={() => setActiveModal(null)} />
      )}
      {activeModal === 'visa_phone' && (
        <VisaPhoneTopUpModal
          language={language}
          user={user}
          onClose={() => setActiveModal(null)}
          onSubmitOrder={submitOrder}
        />
      )}
    </div>
  );
}
