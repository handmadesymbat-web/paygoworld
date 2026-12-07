import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowLeftRight,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Globe2,
  History,
  PlusCircle,
  Search,
  ShieldCheck,
  Smartphone,
  UserRoundCheck,
  X,
} from 'lucide-react';
import {
  Currency,
  Language,
  LocalizedText,
  OrderBooking,
  UserProfile,
} from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { convertCurrency, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';

type TransfersTab = 'transfers' | 'history';
type TransferOptionId = 'own' | 'paygo_client' | 'other_bank' | 'topup' | 'international';

interface TransferOptionItem {
  id: TransferOptionId;
  title: LocalizedText;
  subtitle: LocalizedText;
  icon: typeof ArrowLeftRight;
  iconBg: string;
}

const TRANSFER_OPTIONS: TransferOptionItem[] = [
  {
    id: 'own',
    title: { kk: 'Менің аударымдарым', ru: 'Мои переводы', en: 'My Transfers' },
    subtitle: { kk: 'өз шоттарым арасында', ru: 'между своими счетами', en: 'between your own accounts' },
    icon: ArrowLeftRight,
    iconBg: 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400',
  },
  {
    id: 'paygo_client',
    title: { kk: 'PAYGOWORLD клиентіне', ru: 'Клиенту PAYGOWORLD', en: 'To PAYGOWORLD Client' },
    subtitle: { kk: 'Gold картасына', ru: 'на карту Gold', en: 'to PAYGOWORLD Gold card' },
    icon: UserRoundCheck,
    iconBg: 'bg-blue-50 dark:bg-blue-950/50 text-[#2563EB]',
  },
  {
    id: 'other_bank',
    title: { kk: 'Басқа банк клиентіне', ru: 'Клиенту другого банка', en: 'To Another Bank' },
    subtitle: { kk: 'телефон немесе карта нөмірі бойынша', ru: 'по номеру телефона или карты', en: 'by phone or card number' },
    icon: Building2,
    iconBg: 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'topup',
    title: { kk: 'PAYGOWORLD толтыру', ru: 'Пополнить PAYGOWORLD', en: 'Top up PAYGOWORLD' },
    subtitle: { kk: 'басқа банктің картасынан', ru: 'с карты другого банка', en: 'from another bank card' },
    icon: PlusCircle,
    iconBg: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'international',
    title: { kk: 'Халықаралық аударымдар', ru: 'Международные переводы', en: 'International Transfers' },
    subtitle: { kk: 'карта немесе телефон нөмірі бойынша', ru: 'по номеру карты или телефона', en: 'by card or phone number' },
    icon: Globe2,
    iconBg: 'bg-violet-50 dark:bg-violet-950/50 text-violet-600 dark:text-violet-400',
  },
];

const TR_COPY = {
  headerTitle: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
  tabs: {
    transfers: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    history: { kk: 'Тарих', ru: 'История', en: 'History' },
  },
  searchPlaceholder: {
    kk: 'Аударымдар бойынша іздеу...',
    ru: 'Поиск по переводам',
    en: 'Search transfers',
  },
  selectPeriod: {
    kk: 'Аударымдар кезеңі',
    ru: 'Период переводов',
    en: 'Transfer period',
  },
  fromLabel: { kk: 'Бастап:', ru: 'От:', en: 'From:' },
  toLabel: { kk: 'Дейін:', ru: 'До:', en: 'To:' },
  weekBtn: { kk: 'Бір апта', ru: 'За неделю', en: 'Week' },
  monthBtn: { kk: 'Бір ай', ru: 'За месяц', en: 'Month' },
  emptyHistory: {
    kk: 'Жасалған аударымдар әзірге жоқ',
    ru: 'Совершённых переводов пока нет',
    en: 'No transfers made yet',
  },
  emptySearchHistory: {
    kk: 'Таңдалған сүзгі бойынша аударымдар табылмады',
    ru: 'За выбранный период или по запросу переводы не найдены',
    en: 'No transfers match the selected filter',
  },
  byPhone: { kk: 'Телефон нөмірімен', ru: 'По номеру телефона', en: 'By phone' },
  byCard: { kk: 'Карта нөмірімен', ru: 'По номеру карты', en: 'By card' },
  fromAccountLabel: { kk: 'Қай шоттан', ru: 'Со счёта', en: 'From account' },
  toAccountLabel: { kk: 'Қай шотқа', ru: 'На счёт', en: 'To account' },
  bankLabel: { kk: 'Алушы банкі', ru: 'Банк получателя', en: 'Recipient bank' },
  countryLabel: { kk: 'Бағыт / Жүйе', ru: 'Направление / Система', en: 'Destination / Rail' },
  recipientNameLabel: {
    kk: 'Алушының аты (міндетті емес)',
    ru: 'Имя получателя (необязательно)',
    en: 'Recipient name (optional)',
  },
  recipientTargetPhone: {
    kk: 'Алушының телефон нөмірі',
    ru: 'Телефон получателя',
    en: 'Recipient phone number',
  },
  recipientTargetCard: {
    kk: 'Алушының карта нөмірі (16 сан)',
    ru: 'Номер карты получателя (16 цифр)',
    en: 'Recipient card number (16 digits)',
  },
  senderCardLabel: {
    kk: 'Басқа банк картасының нөмірі',
    ru: 'Номер карты другого банка',
    en: 'Source card number',
  },
  transferBtn: {
    kk: 'Аудару',
    ru: 'Перевести',
    en: 'Transfer',
  },
};

export function KaspiTransfersView({
  language,
  currency,
  user,
  orders = [],
  availableBalanceKzt,
  onInsufficientBalance,
  onBack,
  onDone,
  onRecordOrder,
  onRequireBiometric,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  orders?: OrderBooking[];
  availableBalanceKzt?: number;
  onInsufficientBalance?: () => void;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking, onConfirmed?: () => void) => void | boolean;
  onRequireBiometric?: (purposeTitle: string, onSuccess: () => void) => void;
}) {
  const [activeTab, setActiveTab] = useState<TransfersTab>('transfers');
  const [selectedOption, setSelectedOption] = useState<TransferOptionItem | null>(null);

  // Modal form state
  const [targetMode, setTargetMode] = useState<'phone' | 'card'>('phone');
  const [recipientTarget, setRecipientTarget] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [fromAccount, setFromAccount] = useState('PAYGOWORLD Gold · 4400 •••• 8890');
  const [toAccount, setToAccount] = useState('PAYGOWORLD Депозит · KZT');
  const [otherBankName, setOtherBankName] = useState('Halyk Bank');
  const [intlRail, setIntlRail] = useState('VISA Direct / Mastercard');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [verifyWithLiveness, setVerifyWithLiveness] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);

  // History filter state
  const [historySearch, setHistorySearch] = useState('');
  const [dateFrom, setDateFrom] = useState(() => new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10));
  const [dateTo, setDateTo] = useState(() => new Date().toISOString().slice(0, 10));

  const openTransferModal = (opt: TransferOptionItem) => {
    setError('');
    setSelectedOption(opt);
    setRecipientName('');
    setAmount('');
    setNote('');
    if (opt.id === 'topup') {
      setTargetMode('card');
      setRecipientTarget('');
    } else if (opt.id === 'own') {
      setRecipientTarget('PAYGOWORLD Депозит');
    } else {
      setTargetMode('phone');
      setRecipientTarget('');
    }
  };

  const executeTransfer = (parsed: number, effectiveTarget: string) => {
    if (!selectedOption) return;
    const formattedSenderPhone = formatKzPhone(customerPhone) || customerPhone.trim();
    const formattedTarget =
      targetMode === 'phone' && selectedOption.id !== 'own' && selectedOption.id !== 'topup'
        ? formatKzPhone(effectiveTarget) || effectiveTarget
        : effectiveTarget;

    const details: { label: string; value: string }[] = [];
    if (selectedOption.id === 'own') {
      details.push({ label: tr(TR_COPY.fromAccountLabel, language), value: fromAccount });
      details.push({ label: tr(TR_COPY.toAccountLabel, language), value: toAccount });
    } else if (selectedOption.id === 'topup') {
      details.push({ label: tr(TR_COPY.senderCardLabel, language), value: formattedTarget });
      details.push({ label: tr(TR_COPY.toAccountLabel, language), value: 'PAYGOWORLD Gold (4400 •••• 8890)' });
    } else {
      if (selectedOption.id === 'other_bank') {
        details.push({ label: tr(TR_COPY.bankLabel, language), value: otherBankName });
      }
      if (selectedOption.id === 'international') {
        details.push({ label: tr(TR_COPY.countryLabel, language), value: intlRail });
      }
      details.push({
        label:
          targetMode === 'phone'
            ? tr(TR_COPY.recipientTargetPhone, language)
            : tr(TR_COPY.recipientTargetCard, language),
        value: formattedTarget,
      });
      if (recipientName.trim()) {
        details.push({ label: language === 'ru' ? 'Получатель' : 'Алушы', value: recipientName.trim() });
      }
    }
    if (note.trim()) {
      details.push({ label: tr(KASPI_TEXT.common.comment, language), value: note.trim() });
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 4,
      categoryTitle: tr(TR_COPY.headerTitle, language),
      subServiceTitle: tr(selectedOption.title, language),
      provider:
        selectedOption.id === 'other_bank'
          ? otherBankName
          : selectedOption.id === 'international'
            ? intlRail
            : 'PAYGOWORLD Transfers',
      customerName: customerName.trim(),
      customerPhone: formattedSenderPhone,
      quantity: 1,
      totalFormatted: formatMoney(parsed, currency, true),
      paymentMethodLabel: 'PAYGOWORLD Transfers',
      details,
    });

    const detailMap: Record<string, string> = {};
    details.forEach((d) => {
      detailMap[d.label] = d.value;
    });

    const order: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: selectedOption.id === 'topup' ? 'card-topup' : 'transfers',
      categoryTitle: TR_COPY.headerTitle,
      subServiceTitle: selectedOption.title,
      provider:
        selectedOption.id === 'other_bank'
          ? otherBankName
          : selectedOption.id === 'international'
            ? intlRail
            : 'PAYGOWORLD Transfers',
      customerName: customerName.trim(),
      customerPhone: formattedSenderPhone,
      amount: parsed,
      currency,
      paymentMethod: 'card',
      details: detailMap,
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      direction: selectedOption.id === 'topup' ? 'in' : 'out',
    };

    onRecordOrder(order, () => {
      setSelectedOption(null);
      setConfirmed(order);
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedOption) return;
    const parsed = Number(amount);

    const effectiveTarget =
      selectedOption.id === 'own' ? `${fromAccount} -> ${toAccount}` : recipientTarget.trim();

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !effectiveTarget ||
      !Number.isFinite(parsed) ||
      parsed <= 0
    ) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    if (selectedOption.id !== 'topup' && typeof availableBalanceKzt === 'number') {
      const neededKzt = convertCurrency(parsed, currency, 'KZT');
      if (neededKzt > availableBalanceKzt + 0.01) {
        const msg =
          language === 'kk'
            ? 'Қаражат жеткіліксіз!'
            : language === 'ru'
              ? 'Недостаточно средств!'
              : 'Insufficient funds!';
        setError(msg);
        onInsufficientBalance?.();
        return;
      }
    }

    const needsLiveness = verifyWithLiveness || parsed >= 50000;
    if (needsLiveness && onRequireBiometric) {
      const purpose = `${tr(selectedOption.title, language)} · ${formatMoney(parsed, currency, false)}`;
      onRequireBiometric(purpose, () => executeTransfer(parsed, effectiveTarget));
      return;
    }

    executeTransfer(parsed, effectiveTarget);
  };

  const setQuickPeriod = (days: number) => {
    const end = new Date();
    const start = new Date(Date.now() - days * 86400000);
    setDateFrom(start.toISOString().slice(0, 10));
    setDateTo(end.toISOString().slice(0, 10));
  };

  const allTransferOrders = useMemo(() => {
    return orders.filter(
      (o) =>
        o.categoryId === 'transfers' ||
        o.categoryId === 'card-topup' ||
        o.categoryId === 'visa-phone-topup'
    );
  }, [orders]);

  const filteredTransferOrders = useMemo(() => {
    const startMs = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : 0;
    const endMs = dateTo ? new Date(`${dateTo}T23:59:59`).getTime() : Number.MAX_SAFE_INTEGER;
    const q = historySearch.trim().toLowerCase();

    return allTransferOrders.filter((ord) => {
      const ts = Number(ord.id.replace('ord-', ''));
      if (Number.isFinite(ts) && ts > 0) {
        if (ts < startMs || ts > endMs) return false;
      }
      if (!q) return true;
      const detailsText = Object.values(ord.details).join(' ');
      const haystack = `${ord.referenceCode} ${ord.customerName} ${ord.customerPhone} ${ord.provider} ${ord.subServiceTitle.kk} ${ord.subServiceTitle.ru} ${ord.subServiceTitle.en} ${ord.amount} ${detailsText}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [allTransferOrders, dateFrom, dateTo, historySearch]);

  if (confirmed) {
    return (
      <div className="space-y-4 pb-24">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(TR_COPY.headerTitle, language)}
          </h1>
        </div>
        <WhatsAppReceiptCard
          order={confirmed}
          language={language}
          onReset={() => setConfirmed(null)}
          onDone={onDone}
        />
      </div>
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <section className="rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
        {/* PAYGO Blue Header */}
        <div className="bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] text-white p-4 sm:p-5 flex items-center justify-between gap-3">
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
              {tr(TR_COPY.headerTitle, language)}
            </h1>
          </div>
          <span className="text-xs font-bold bg-white/20 px-2.5 py-1 rounded-full">
            PAYGO.WORLD
          </span>
        </div>

        {/* 2 TOP TABS: [ Переводы ] | [ История ] */}
        <nav
          role="tablist"
          aria-label="Transfers tabs"
          className="grid grid-cols-2 border-b border-[#E5E7EB] dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm"
        >
          {(
            [
              { id: 'transfers' as const, label: TR_COPY.tabs.transfers },
              { id: 'history' as const, label: TR_COPY.tabs.history },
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
                className={`min-h-[48px] px-3 text-center font-bold border-b-[3px] whitespace-nowrap transition-colors ${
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

        {/* TAB 1: ПЕРЕВОДЫ */}
        {activeTab === 'transfers' && (
          <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
            {TRANSFER_OPTIONS.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => openTransferModal(opt)}
                  className="w-full px-4 sm:px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800/70 transition-colors min-h-[72px]"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${opt.iconBg}`}>
                      <Icon className="w-5 h-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {tr(opt.title, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {tr(opt.subtitle, language)}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        )}

        {/* TAB 2: ИСТОРИЯ */}
        {activeTab === 'history' && (
          <div className="p-4 sm:p-5 space-y-4">
            {/* Search by transfers */}
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={historySearch}
                onChange={(e) => setHistorySearch(e.target.value)}
                placeholder={tr(TR_COPY.searchPlaceholder, language)}
                aria-label={tr(TR_COPY.searchPlaceholder, language)}
                className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 placeholder-[#6B7280] dark:placeholder-slate-400 text-sm border border-[#E5E7EB] dark:border-slate-700 focus:border-[#2563EB] focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
              />
            </div>

            {/* Period Filter (От / До) */}
            <div className="bg-[#F5F5F7] dark:bg-slate-800/60 p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-[#6B7280] dark:text-slate-400 uppercase tracking-wide flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{tr(TR_COPY.selectPeriod, language)}</span>
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setQuickPeriod(7)}
                    className="px-2.5 py-1 text-[11px] font-bold bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg hover:border-[#2563EB]"
                  >
                    {tr(TR_COPY.weekBtn, language)}
                  </button>
                  <button
                    type="button"
                    onClick={() => setQuickPeriod(30)}
                    className="px-2.5 py-1 text-[11px] font-bold bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 rounded-lg hover:border-[#2563EB]"
                  >
                    {tr(TR_COPY.monthBtn, language)}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[11px] text-[#6B7280] dark:text-slate-400 block mb-1">
                    {tr(TR_COPY.fromLabel, language)}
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
                    {tr(TR_COPY.toLabel, language)}
                  </span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 text-xs border border-[#E5E7EB] dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            </div>

            {/* Real Transfer History List (No Fake Data) */}
            {filteredTransferOrders.length === 0 ? (
              <div className="py-10 text-center space-y-2 border border-dashed border-[#E5E7EB] dark:border-slate-800 rounded-2xl px-4">
                <History className="w-9 h-9 mx-auto text-[#9CA3AF]" />
                <p className="text-sm font-bold text-[#6B7280] dark:text-slate-400">
                  {allTransferOrders.length === 0
                    ? tr(TR_COPY.emptyHistory, language)
                    : tr(TR_COPY.emptySearchHistory, language)}
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 border-t border-[#E5E7EB] dark:border-slate-800">
                {filteredTransferOrders.map((ord) => (
                  <div key={ord.id} className="py-3.5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
                        {ord.referenceCode} · {ord.createdAt}
                      </p>
                      <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {tr(ord.subServiceTitle, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {Object.values(ord.details).join(' · ') || ord.customerPhone}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <p className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                        {formatMoney(ord.amount, ord.currency, true)}
                      </p>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{language === 'ru' ? 'Выполнено' : language === 'kk' ? 'Орындалды' : 'Done'}</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* TRANSFER FORM MODAL */}
      {selectedOption && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(selectedOption.title, language)}
        >
          <div className="w-full max-w-md max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="min-w-0">
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                  {tr(selectedOption.title, language)}
                </h2>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                  {tr(selectedOption.subtitle, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOption(null)}
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] hover:text-[#1A1A1A] flex items-center justify-center shrink-0"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5">
              {error && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              {/* Own accounts */}
              {selectedOption.id === 'own' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TR_COPY.fromAccountLabel, language)}
                    </label>
                    <select
                      value={fromAccount}
                      onChange={(e) => setFromAccount(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                    >
                      <option value="PAYGOWORLD Gold · 4400 •••• 8890">PAYGOWORLD Gold · 4400 •••• 8890</option>
                      <option value="PAYGOWORLD Депозит · KZT">PAYGOWORLD Депозит · KZT</option>
                      <option value="PAYGOWORLD Мультивалютный · USD">PAYGOWORLD Мультивалютный · USD</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(TR_COPY.toAccountLabel, language)}
                    </label>
                    <select
                      value={toAccount}
                      onChange={(e) => setToAccount(e.target.value)}
                      className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                    >
                      <option value="PAYGOWORLD Депозит · KZT">PAYGOWORLD Депозит · KZT</option>
                      <option value="PAYGOWORLD Gold · 4400 •••• 8890">PAYGOWORLD Gold · 4400 •••• 8890</option>
                      <option value="PAYGOWORLD Мультивалютный · EUR">PAYGOWORLD Мультивалютный · EUR</option>
                    </select>
                  </div>
                </div>
              )}

              {/* Other bank selector */}
              {selectedOption.id === 'other_bank' && (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(TR_COPY.bankLabel, language)}
                  </label>
                  <select
                    value={otherBankName}
                    onChange={(e) => setOtherBankName(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                  >
                    <option value="Halyk Bank">Halyk Bank</option>
                    <option value="ForteBank">ForteBank</option>
                    <option value="Банк ЦентрКредит (BCC)">Банк ЦентрКредит (BCC)</option>
                    <option value="Freedom Bank">Freedom Bank</option>
                    <option value="Bereke Bank">Bereke Bank</option>
                    <option value="Eurasian Bank">Eurasian Bank</option>
                  </select>
                </div>
              )}

              {/* International direction selector */}
              {selectedOption.id === 'international' && (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(TR_COPY.countryLabel, language)}
                  </label>
                  <select
                    value={intlRail}
                    onChange={(e) => setIntlRail(e.target.value)}
                    className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                  >
                    <option value="VISA Direct / Mastercard">VISA Direct / Mastercard (Мир)</option>
                    <option value="Россия · СБП / Мир">Россия · СБП / Карта Мир</option>
                    <option value="Узбекистан · Uzcard / Humo">Узбекистан · Uzcard / Humo</option>
                    <option value="Кыргызстан · Элкарт / VISA">Кыргызстан · Элкарт / VISA</option>
                    <option value="Турция / ОАЭ / Европа (SWIFT)">Турция / ОАЭ / Европа (SWIFT)</option>
                  </select>
                </div>
              )}

              {/* Phone / Card switch for PAYGOWORLD client, Other Bank, International */}
              {(selectedOption.id === 'paygo_client' ||
                selectedOption.id === 'other_bank' ||
                selectedOption.id === 'international') && (
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
                  <button
                    type="button"
                    onClick={() => setTargetMode('phone')}
                    className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                      targetMode === 'phone'
                        ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                        : 'text-[#6B7280] dark:text-slate-400'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>{tr(TR_COPY.byPhone, language)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTargetMode('card')}
                    className={`min-h-[38px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 ${
                      targetMode === 'card'
                        ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                        : 'text-[#6B7280] dark:text-slate-400'
                    }`}
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    <span>{tr(TR_COPY.byCard, language)}</span>
                  </button>
                </div>
              )}

              {/* Target Card / Phone Input (when not own transfer) */}
              {selectedOption.id !== 'own' && (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {selectedOption.id === 'topup'
                      ? tr(TR_COPY.senderCardLabel, language)
                      : targetMode === 'phone'
                        ? tr(TR_COPY.recipientTargetPhone, language)
                        : tr(TR_COPY.recipientTargetCard, language)}{' '}
                    *
                  </label>
                  {selectedOption.id !== 'topup' && targetMode === 'phone' ? (
                    <PhoneInputKZ
                      value={recipientTarget}
                      onChange={(val) => {
                        setRecipientTarget(val);
                        setError('');
                      }}
                      onSelectContactName={(cName) => setRecipientName(cName)}
                      trustedContacts={user?.trustedContacts}
                      language={language}
                      placeholder="(700) 123-45-67"
                      required
                    />
                  ) : (
                    <input
                      type="text"
                      value={recipientTarget}
                      onChange={(e) => {
                        setRecipientTarget(e.target.value);
                        setError('');
                      }}
                      placeholder="4400 •••• •••• ••••"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono focus:outline-none focus:border-[#2563EB]"
                      required
                    />
                  )}
                </div>
              )}

              {(selectedOption.id === 'paygo_client' ||
                selectedOption.id === 'other_bank' ||
                selectedOption.id === 'international') && (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(TR_COPY.recipientNameLabel, language)}
                  </label>
                  <input
                    type="text"
                    value={recipientName}
                    onChange={(e) => setRecipientName(e.target.value)}
                    placeholder="Алмас К."
                    className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  />
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                    {tr(KASPI_TEXT.common.yourName, language)} *
                  </label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => { setCustomerName(e.target.value); setError(''); }}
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
                      setError('');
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
                  value={amount}
                  onChange={(e) => { setAmount(e.target.value); setError(''); }}
                  placeholder="10000"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#2563EB]"
                  required
                />
                <div className="mt-2 grid grid-cols-4 gap-2">
                  {[2000, 5000, 10000, 50000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setAmount(String(val))}
                      className="min-h-[34px] rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-mono font-bold tabular-nums"
                    >
                      {val.toLocaleString()} ₸
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                  {tr(KASPI_TEXT.common.comment, language)}
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder={language === 'ru' ? 'Сообщение получателю...' : 'Хабарлама...'}
                  className="w-full min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>

              {onRequireBiometric && (
                <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">
                        {language === 'ru'
                          ? 'Видео-биометрия (Liveness Check)'
                          : language === 'kk'
                            ? 'Бейне-биометрия (Liveness)'
                            : 'Video Liveness Check'}
                      </p>
                      <p className="text-[11px] text-[#6B7280] dark:text-slate-400">
                        {Number(amount) >= 50000
                          ? language === 'ru'
                            ? 'Обязательно для переводов от 50 000 ₸'
                            : 'Required for transfers ≥ 50,000 ₸'
                          : language === 'ru'
                            ? 'Дополнительная защита операции'
                            : 'Extra security confirmation'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={verifyWithLiveness || Number(amount) >= 50000}
                    onClick={() => setVerifyWithLiveness((v) => !v)}
                    className={`relative w-11 h-6 rounded-full transition-colors shrink-0 ${
                      verifyWithLiveness || Number(amount) >= 50000
                        ? 'bg-[#2563EB]'
                        : 'bg-[#D1D5DB] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        verifyWithLiveness || Number(amount) >= 50000 ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              )}

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(TR_COPY.transferBtn, language)}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
