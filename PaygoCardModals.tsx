import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownLeft,
  Baby,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Info,
  KeyRound,
  Lightbulb,
  Lock,
  MapPin,
  PieChart,
  QrCode,
  RefreshCw,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Unlock,
  X,
} from 'lucide-react';
import { Currency, Language, LocalizedText, OrderBooking, UserProfile } from '../types';
import {
  ATM_TERMINAL_LOCATIONS,
  AtmTerminalLocation,
  PAYGO_CARD_TEXT,
  SubscriptionItem,
  trCard,
} from '../data/paygoCardData';
import { formatMoney } from '../utils/currency';
import { sanitizeWhatsAppNumber } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';

export type ActiveCardModal =
  | null
  | 'qr'
  | 'topup'
  | 'subscriptions'
  | 'child_card'
  | 'reserve_cash'
  | 'reissue'
  | 'change_pin'
  | 'block_card'
  | 'cardless_cash'
  | 'close_card'
  | 'analytics'
  | 'cash_limit'
  | 'requisites'
  | 'tariffs'
  | 'atms'
  | 'tips'
  | 'visa_phone';

export interface WhatsAppSubmitInput {
  categoryId: string;
  categoryTitle: LocalizedText;
  serviceTitle: LocalizedText;
  provider: string;
  amount: number;
  customerName?: string;
  customerPhone?: string;
  details: { label: string; value: string }[];
}

/* ---------------- SHARED MODAL SHELL ---------------- */
function CardModalShell({
  title,
  onClose,
  children,
  maxWidth = 'max-w-md',
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[90vh] flex flex-col bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl overflow-hidden`}
      >
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 flex items-center justify-center shrink-0 hover:bg-[#E5E7EB] dark:hover:bg-slate-700"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-5 overflow-y-auto space-y-4">{children}</div>
      </div>
    </div>
  );
}

/* Deterministic clean SVG QR code matrix from a seed string */
function QrMatrixSvg({ seed }: { seed: string }) {
  const size = 21;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const grid: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
    const drawFinder = (r0: number, c0: number) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const border = r === 0 || r === 6 || c === 0 || c === 6;
          const center = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          grid[r0 + r][c0 + c] = border || center;
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        if (inTopLeft || inTopRight || inBottomLeft) continue;
        const bitHash = (hash ^ (r * 73856093) ^ (c * 19349663)) >>> 0;
        grid[r][c] = bitHash % 3 === 0 || (r + c + bitHash) % 5 === 0;
      }
    }
    return grid;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-44 h-44 mx-auto bg-white p-2.5 rounded-2xl border border-[#E5E7EB]"
      role="img"
      aria-label="PAYGOWORLD Personal QR"
    >
      {cells.map((row, r) =>
        row.map((filled, c) =>
          filled ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1A1A1A" /> : null
        )
      )}
    </svg>
  );
}

/* ---------------- 1. PAYGOWORLD QR MODAL ---------------- */
export function PaygoQrModal({
  language,
  user,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const [tab, setTab] = useState<'my_qr' | 'scan'>('my_qr');
  const [copiedQr, setCopiedQr] = useState(false);
  const [qrTarget, setQrTarget] = useState('');
  const [amount, setAmount] = useState('');

  const personalQrCode = `PAYGOWORLD:${user?.memberId || 'PGW-482190'}:${PAYGO_CARD_TEXT.cardNumberFull.replace(/\s+/g, '')}`;

  const handleScanSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!qrTarget.trim() || !Number.isFinite(parsed) || parsed <= 0) return;
    onSubmitOrder({
      categoryId: 'qr',
      categoryTitle: PAYGO_CARD_TEXT.actions.qr,
      serviceTitle: { kk: 'PAYGOWORLD QR төлем', ru: 'Оплата по PAYGOWORLD QR', en: 'PAYGOWORLD QR Payment' },
      provider: 'PAYGOWORLD QR',
      amount: parsed,
      details: [
        { label: 'QR / Получатель', value: qrTarget.trim() },
        { label: 'Карта', value: PAYGO_CARD_TEXT.cardNumberMasked },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell
      title={trCard(PAYGO_CARD_TEXT.actions.qr, language)}
      onClose={onClose}
    >
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
        <button
          type="button"
          onClick={() => setTab('my_qr')}
          className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
            tab === 'my_qr'
              ? 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 shadow-xs'
              : 'text-[#6B7280] dark:text-slate-400'
          }`}
        >
          {language === 'ru' ? 'Мой QR-код' : language === 'kk' ? 'Менің QR-кодым' : 'My QR Code'}
        </button>
        <button
          type="button"
          onClick={() => setTab('scan')}
          className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors ${
            tab === 'scan'
              ? 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 shadow-xs'
              : 'text-[#6B7280] dark:text-slate-400'
          }`}
        >
          {language === 'ru' ? 'Сканировать QR' : language === 'kk' ? 'QR сканерлеу' : 'Scan QR'}
        </button>
      </div>

      {tab === 'my_qr' ? (
        <div className="text-center space-y-4 py-2">
          <QrMatrixSvg seed={personalQrCode} />
          <div className="space-y-1">
            <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {user?.name || 'PAYGOWORLD'}
            </p>
            <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
              {PAYGO_CARD_TEXT.cardNumberMasked}
              {user?.phone ? ` · ${user.phone}` : ''}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(personalQrCode);
                  setCopiedQr(true);
                  setTimeout(() => setCopiedQr(false), 1800);
                } catch {
                  setCopiedQr(false);
                }
              }}
              className="min-h-[44px] rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              {copiedQr ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
              <span>{copiedQr ? (language === 'ru' ? 'Скопировано' : 'Көшірілді') : (language === 'ru' ? 'Копировать QR' : 'QR көшіру')}</span>
            </button>
            <button
              type="button"
              onClick={async () => {
                if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
                  try {
                    await navigator.share({ title: 'PAYGOWORLD QR', text: personalQrCode });
                    return;
                  } catch {
                    // ignore
                  }
                }
                try {
                  await navigator.clipboard.writeText(personalQrCode);
                  setCopiedQr(true);
                  setTimeout(() => setCopiedQr(false), 1800);
                } catch {
                  // ignore
                }
              }}
              className="min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-4 h-4" />
              <span>{language === 'ru' ? 'Поделиться' : language === 'kk' ? 'Бөлісу' : 'Share'}</span>
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleScanSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Код QR / Магазин' : language === 'kk' ? 'QR коды / Дүкен' : 'QR Code / Merchant'} *
            </label>
            <input
              type="text"
              value={qrTarget}
              onChange={(e) => setQrTarget(e.target.value)}
              placeholder="PAYGO-MERCHANT-1024"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Сумма (₸)' : language === 'kk' ? 'Сомасы (₸)' : 'Amount (₸)'} *
            </label>
            <input
              type="number"
              min={100}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="5000"
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <QrCode className="w-4 h-4" />
            <span>{language === 'ru' ? 'Оплатить' : language === 'kk' ? 'Төлеу' : 'Pay'}</span>
          </button>
        </form>
      )}
    </CardModalShell>
  );
}

/* ---------------- 2. TOP UP MODAL ---------------- */
export function TopUpCardModal({
  language,
  user,
  onClose,
  onSubmitOrder,
  onOpenAtms,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
  onOpenAtms: () => void;
}) {
  const [method, setMethod] = useState<'card' | 'terminal' | 'instant'>('card');
  const [sourceCard, setSourceCard] = useState('');
  const [amount, setAmount] = useState('15000');
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onSubmitOrder({
      categoryId: 'card-topup',
      categoryTitle: PAYGO_CARD_TEXT.actions.topUp,
      serviceTitle:
        method === 'card'
          ? { kk: 'Басқа картадан толтыру', ru: 'Пополнение с другой карты', en: 'Top-up from another card' }
          : { kk: 'Шотты толтыру өтінімі', ru: 'Пополнение карты PAYGOWORLD', en: 'PAYGOWORLD card top-up' },
      provider: 'PAYGOWORLD Card Desk',
      amount: parsed,
      customerName: name,
      customerPhone: phone,
      details: [
        { label: 'Карта PAYGOWORLD', value: PAYGO_CARD_TEXT.cardNumberMasked },
        ...(method === 'card' && sourceCard ? [{ label: 'Карта отправителя', value: sourceCard }] : []),
        { label: 'Сумма', value: formatMoney(parsed, 'KZT', false) },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.topUp, language)} onClose={onClose}>
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
        {[
          { id: 'card' as const, label: { kk: 'Картадан', ru: 'С карты', en: 'Card' } },
          { id: 'terminal' as const, label: { kk: 'Терминал', ru: 'Терминал', en: 'Terminal' } },
          { id: 'instant' as const, label: { kk: 'Онлайн', ru: 'Онлайн', en: 'Online' } },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setMethod(item.id)}
            className={`min-h-[38px] rounded-lg text-xs font-bold ${
              method === item.id
                ? 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 shadow-xs'
                : 'text-[#6B7280] dark:text-slate-400'
            }`}
          >
            {trCard(item.label, language)}
          </button>
        ))}
      </div>

      {method === 'terminal' ? (
        <div className="space-y-3">
          <div className="p-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 space-y-2 text-xs text-[#1A1A1A] dark:text-slate-200">
            <p className="font-bold">
              {language === 'ru'
                ? 'Как пополнить через терминал PAYGOWORLD (0 ₸ комиссия):'
                : language === 'kk'
                  ? 'Терминал арқылы толтыру (0 ₸ комиссия):'
                  : 'How to top up at a PAYGOWORLD terminal (0 ₸ fee):'}
            </p>
            <ol className="list-decimal list-inside space-y-1 text-[#6B7280] dark:text-slate-400">
              <li>{language === 'ru' ? 'Выберите «Пополнить PAYGOWORLD» на экране терминала' : language === 'kk' ? 'Экраннан «PAYGOWORLD толтыру» бөлімін таңдаңыз' : 'Select Top up PAYGOWORLD on screen'}</li>
              <li>{language === 'ru' ? 'Отсканируйте PAYGOWORLD QR или введите ИИН / номер' : language === 'kk' ? 'PAYGOWORLD QR сканерлеңіз немесе ЖСН енгізіңіз' : 'Scan PAYGOWORLD QR or enter IIN / phone'}</li>
              <li>{language === 'ru' ? 'Внесите наличные — зачисление моментальное' : language === 'kk' ? 'Қолма-қол ақша салыңыз — лезде түседі' : 'Insert cash for instant credit'}</li>
            </ol>
          </div>
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenAtms();
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#1A1A1A] dark:bg-[#2563EB] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <MapPin className="w-4 h-4" />
            <span>{trCard(PAYGO_CARD_TEXT.info.atms, language)}</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {method === 'card' && (
            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                {language === 'ru' ? 'Номер карты отправителя' : language === 'kk' ? 'Жіберуші карта нөмірі' : 'Sender Card Number'} *
              </label>
              <input
                type="text"
                value={sourceCard}
                onChange={(e) => setSourceCard(e.target.value)}
                placeholder="4400 •••• •••• ••••"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
                required
              />
            </div>
          )}
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Сумма пополнения (₸)' : language === 'kk' ? 'Толтыру сомасы (₸)' : 'Top-up Amount (₸)'} *
            </label>
            <input
              type="number"
              min={500}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
              required
            />
          </div>
          <div className="space-y-2.5">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={language === 'ru' ? 'Ваше имя' : 'Атыңыз'}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              required
            />
            <PhoneInputKZ
              value={phone}
              onChange={setPhone}
              trustedContacts={user?.trustedContacts}
              language={language}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <span>{language === 'ru' ? 'Пополнить' : language === 'kk' ? 'Толтыру' : 'Top Up'}</span>
          </button>
        </form>
      )}
    </CardModalShell>
  );
}

/* ---------------- 3. PAID SERVICES & SUBSCRIPTIONS MODAL ---------------- */
export function SubscriptionsModal({
  language,
  subscriptions,
  onToggleSubscription,
  onClose,
}: {
  language: Language;
  subscriptions: SubscriptionItem[];
  onToggleSubscription: (id: string) => void;
  onClose: () => void;
}) {
  const activeTotal = subscriptions.filter((s) => s.active).reduce((acc, s) => acc + s.priceKzt, 0);

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.subscriptions, language)} onClose={onClose}>
      <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
        <span className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
          {language === 'ru' ? 'Активных подписок в месяц' : language === 'kk' ? 'Ай сайынғы белсенді жазылымдар' : 'Monthly active total'}
        </span>
        <span className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
          {formatMoney(activeTotal, 'KZT', false)}
        </span>
      </div>

      <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
        {subscriptions.map((sub) => (
          <div key={sub.id} className="py-3.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <span className={`w-10 h-10 rounded-xl font-extrabold text-xs flex items-center justify-center shrink-0 ${sub.accentBg}`}>
                {sub.name.slice(0, 2).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">{sub.name}</p>
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {formatMoney(sub.priceKzt, 'KZT', false)} · {trCard(sub.nextCharge, language)}
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={sub.active}
              onClick={() => onToggleSubscription(sub.id)}
              className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                sub.active ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
              }`}
            >
              <span
                className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  sub.active ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        ))}
      </div>
    </CardModalShell>
  );
}

/* ---------------- 4. ORDER CHILD CARD MODAL ---------------- */
export function ChildCardModal({
  language,
  user,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const [childName, setChildName] = useState('');
  const [childIin, setChildIin] = useState('');
  const [birthDate, setBirthDate] = useState('');
  const [parentPhone, setParentPhone] = useState(user?.phone || '');
  const [err, setErr] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!childName.trim() || !/^\d{12}$/.test(childIin.trim()) || !birthDate || !parentPhone.trim()) {
      setErr(language === 'ru' ? 'Проверьте ФИО, 12-значный ИИН и дату рождения.' : 'Баланың аты-жөнін, 12 санды ЖСН және туған күнін толтырыңыз.');
      return;
    }
    onSubmitOrder({
      categoryId: 'child-card',
      categoryTitle: PAYGO_CARD_TEXT.actions.childCard,
      serviceTitle: PAYGO_CARD_TEXT.actions.childCard,
      provider: 'PAYGOWORLD Junior',
      amount: 0,
      customerName: user?.name || childName,
      customerPhone: parentPhone,
      details: [
        { label: language === 'ru' ? 'ФИО ребёнка' : 'Баланың аты-жөні', value: childName.trim() },
        { label: language === 'ru' ? 'ИИН ребёнка' : 'Баланың ЖСН', value: childIin.trim() },
        { label: language === 'ru' ? 'Дата рождения' : 'Туған күні', value: birthDate },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.childCard, language)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="p-3 rounded-xl bg-[#2563EB]/10 text-[#2563EB] text-xs font-semibold flex items-center gap-2">
          <Baby className="w-4 h-4 shrink-0" />
          <span>
            {language === 'ru'
              ? 'Выпуск и годовое обслуживание детской карты — 0 ₸'
              : language === 'kk'
                ? 'Балалар картасын шығару және қызмет көрсету — 0 ₸'
                : 'Child card issuance & annual fee — 0 ₸'}
          </span>
        </div>
        {err && <p className="text-xs text-[#2563EB] font-semibold">{err}</p>}
        <div>
          <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
            {language === 'ru' ? 'Имя и фамилия ребёнка' : language === 'kk' ? 'Баланың аты-жөні' : "Child's Full Name"} *
          </label>
          <input
            type="text"
            value={childName}
            onChange={(e) => setChildName(e.target.value)}
            placeholder="Алихан Нұрланұлы"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
            required
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
            {language === 'ru' ? 'ИИН ребёнка (12 цифр)' : language === 'kk' ? 'Баланың ЖСН (12 сан)' : "Child's IIN (12 digits)"} *
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={childIin}
            onChange={(e) => setChildIin(e.target.value.replace(/\D/g, '').slice(0, 12))}
            placeholder="150618500123"
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Дата рождения' : language === 'kk' ? 'Туған күні' : 'Birthdate'} *
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Телефон родителя' : language === 'kk' ? 'Ата-ана телефоны' : 'Parent Phone'} *
            </label>
            <PhoneInputKZ
              value={parentPhone}
              onChange={setParentPhone}
              trustedContacts={user?.trustedContacts}
              language={language}
              required
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <span>{language === 'ru' ? 'Оформить заявку' : language === 'kk' ? 'Өтінім беру' : 'Submit Request'}</span>
        </button>
      </form>
    </CardModalShell>
  );
}

/* ---------------- 5. RESERVE CASH WITHDRAWAL MODAL ---------------- */
export function ReserveCashModal({
  language,
  user,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const [amount, setAmount] = useState('500000');
  const [city, setCity] = useState(user?.city || 'Алматы');
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().slice(0, 10));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0 || !date) return;
    onSubmitOrder({
      categoryId: 'reserve-cash',
      categoryTitle: PAYGO_CARD_TEXT.actions.reserveCash,
      serviceTitle: PAYGO_CARD_TEXT.actions.reserveCash,
      provider: `PAYGOWORLD Branch · ${city}`,
      amount: parsed,
      details: [
        { label: language === 'ru' ? 'Город' : 'Қала', value: city },
        { label: language === 'ru' ? 'Дата получения' : 'Алу күні', value: date },
        { label: language === 'ru' ? 'Сумма' : 'Сома', value: formatMoney(parsed, 'KZT', false) },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.reserveCash, language)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
            {language === 'ru' ? 'Сумма для снятия (₸)' : language === 'kk' ? 'Шешіп алу сомасы (₸)' : 'Withdrawal Amount (₸)'} *
          </label>
          <input
            type="number"
            min={50000}
            step={10000}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Город' : language === 'kk' ? 'Қала' : 'City'}
            </label>
            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
            >
              <option value="Алматы">Алматы</option>
              <option value="Астана">Астана</option>
              <option value="Шымкент">Шымкент</option>
              <option value="Қарағанды">Қарағанды</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Дата визита' : language === 'kk' ? 'Келу күні' : 'Pickup Date'} *
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              required
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <span>{language === 'ru' ? 'Забронировать сумму' : language === 'kk' ? 'Соманы брондау' : 'Reserve Amount'}</span>
        </button>
      </form>
    </CardModalShell>
  );
}

/* ---------------- 6. REISSUE CARD MODAL ---------------- */
export function ReissueCardModal({
  language,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const reasons = [
    { id: 'lost', label: { kk: 'Карта жоғалды', ru: 'Утеря карты', en: 'Card lost' } },
    { id: 'damaged', label: { kk: 'Карта зақымдалды / чип істемейді', ru: 'Повреждение карты / чипа', en: 'Damaged card or chip' } },
    { id: 'expired', label: { kk: 'Қолдану мерзімі аяқталды', ru: 'Истек срок действия', en: 'Card expired' } },
    { id: 'name_change', label: { kk: 'Аты-жөні өзгерді', ru: 'Смена личных данных', en: 'Name change' } },
  ];
  const [selectedReason, setSelectedReason] = useState(reasons[0].id);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const r = reasons.find((item) => item.id === selectedReason) || reasons[0];
    onSubmitOrder({
      categoryId: 'card-reissue',
      categoryTitle: PAYGO_CARD_TEXT.actions.reissue,
      serviceTitle: r.label,
      provider: 'PAYGOWORLD Card Desk',
      amount: 0,
      details: [
        { label: language === 'ru' ? 'Причина перевыпуска' : 'Қайта шығару себебі', value: trCard(r.label, language) },
        { label: 'Карта', value: PAYGO_CARD_TEXT.cardNumberMasked },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.reissue, language)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3">
        <p className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
          {language === 'ru' ? 'Выберите причину перевыпуска:' : language === 'kk' ? 'Қайта шығару себебін таңдаңыз:' : 'Select reissue reason:'}
        </p>
        <div className="space-y-2">
          {reasons.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setSelectedReason(r.id)}
              className={`w-full min-h-[46px] px-4 rounded-xl border text-left text-sm font-semibold flex items-center justify-between ${
                selectedReason === r.id
                  ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                  : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
              }`}
            >
              <span>{trCard(r.label, language)}</span>
              {selectedReason === r.id && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            </button>
          ))}
        </div>
        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <span>{language === 'ru' ? 'Оформить перевыпуск' : language === 'kk' ? 'Қайта шығару' : 'Submit Reissue'}</span>
        </button>
      </form>
    </CardModalShell>
  );
}

/* ---------------- 7. CHANGE PIN MODAL ---------------- */
export function ChangePinModal({
  language,
  onClose,
  onPinUpdated,
}: {
  language: Language;
  onClose: () => void;
  onPinUpdated: () => void;
}) {
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\d{4}$/.test(newPin)) {
      setError(language === 'ru' ? 'ПИН-код должен состоять ровно из 4 цифр.' : 'ПИН-код дәл 4 саннан тұруы тиіс.');
      return;
    }
    if (newPin !== confirmPin) {
      setError(language === 'ru' ? 'ПИН-коды не совпадают.' : 'ПИН-кодтар сәйкес келмейді.');
      return;
    }
    onPinUpdated();
    setSaved(true);
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.changePin, language)} onClose={onClose}>
      {saved ? (
        <div className="text-center space-y-4 py-3">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#16A34A]/15 text-[#16A34A] flex items-center justify-center">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <p className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {language === 'ru' ? 'Новый ПИН-код установлен' : language === 'kk' ? 'Жаңа ПИН-КОД орнатылды' : 'New PIN Code Saved'}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[46px] rounded-xl bg-[#1A1A1A] dark:bg-[#2563EB] text-white font-bold text-sm"
          >
            {language === 'ru' ? 'Готово' : language === 'kk' ? 'Дайын' : 'Done'}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {error && <p className="text-xs text-[#2563EB] font-semibold">{error}</p>}
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Новый ПИН-код (4 цифры)' : language === 'kk' ? 'Жаңа ПИН-КОД (4 сан)' : 'New 4-digit PIN'} *
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={newPin}
              onChange={(e) => { setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }}
              placeholder="••••"
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-center text-xl font-mono tracking-[0.5em]"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Повторите ПИН-код' : language === 'kk' ? 'ПИН-КОД-ты растаңыз' : 'Confirm 4-digit PIN'} *
            </label>
            <input
              type="password"
              inputMode="numeric"
              maxLength={4}
              value={confirmPin}
              onChange={(e) => { setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4)); setError(''); }}
              placeholder="••••"
              className="w-full min-h-[48px] px-4 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-center text-xl font-mono tracking-[0.5em]"
              required
            />
          </div>
          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
          >
            <KeyRound className="w-4 h-4" />
            <span>{trCard(PAYGO_CARD_TEXT.actions.changePin, language)}</span>
          </button>
        </form>
      )}
    </CardModalShell>
  );
}

/* ---------------- 8. BLOCK / UNBLOCK CARD MODAL ---------------- */
export function BlockCardModal({
  language,
  cardBlocked,
  onToggleBlock,
  onClose,
}: {
  language: Language;
  cardBlocked: boolean;
  onToggleBlock: () => void;
  onClose: () => void;
}) {
  return (
    <CardModalShell
      title={
        cardBlocked
          ? language === 'ru'
            ? 'Разблокировать карту'
            : language === 'kk'
              ? 'Картаны бұғаттан шығару'
              : 'Unfreeze Card'
          : trCard(PAYGO_CARD_TEXT.actions.blockCard, language)
      }
      onClose={onClose}
    >
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800">
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
              cardBlocked ? 'bg-[#16A34A]/15 text-[#16A34A]' : 'bg-[#2563EB]/15 text-[#2563EB]'
            }`}
          >
            {cardBlocked ? <Unlock className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <p className="text-xs sm:text-sm text-[#1A1A1A] dark:text-slate-200 leading-relaxed">
            {cardBlocked
              ? language === 'ru'
                ? 'Карта PAYGOWORLD 4400 •••• •••• 8890 сейчас заморожена. Разблокируйте её, чтобы снова совершать покупки и переводы.'
                : 'PAYGOWORLD 4400 •••• •••• 8890 картасы уақытша бұғатталған. Төлемдерді қайта қосу үшін бұғаттан шығарыңыз.'
              : language === 'ru'
                ? 'При блокировке все покупки, снятие наличных и переводы по карте 4400 •••• •••• 8890 будут временно остановлены.'
                : 'Бұғаттаған кезде 4400 •••• •••• 8890 картасы бойынша барлық төлемдер мен шешіп алулар уақытша тоқтатылады.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[46px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 font-bold text-sm"
          >
            {language === 'ru' ? 'Отмена' : language === 'kk' ? 'Болдырмау' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={() => {
              onToggleBlock();
              onClose();
            }}
            className={`min-h-[46px] rounded-xl font-bold text-sm text-white ${
              cardBlocked ? 'bg-[#16A34A] hover:opacity-90' : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {cardBlocked
              ? language === 'ru'
                ? 'Разблокировать'
                : language === 'kk'
                  ? 'Ашу'
                  : 'Unfreeze'
              : language === 'ru'
                ? 'Заблокировать'
                : language === 'kk'
                  ? 'Бұғаттау'
                  : 'Freeze Now'}
          </button>
        </div>
      </div>
    </CardModalShell>
  );
}

/* ---------------- 9. CARDLESS ATM WITHDRAWAL MODAL ---------------- */
export function CardlessCashModal({
  language,
  onClose,
}: {
  language: Language;
  onClose: () => void;
}) {
  const generateCode = () => String(Math.floor(100000 + Math.random() * 899999));
  const [code, setCode] = useState(generateCode);
  const [secondsLeft, setSecondsLeft] = useState(900);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const formattedCode = `${code.slice(0, 3)} ${code.slice(3)}`;

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.cardlessCash, language)} onClose={onClose}>
      <div className="text-center space-y-4">
        <p className="text-xs text-[#6B7280] dark:text-slate-400">
          {language === 'ru'
            ? 'Введите этот одноразовый 6-значный код на экране банкомата PAYGOWORLD:'
            : language === 'kk'
              ? 'PAYGOWORLD банкоматының экранында осы 6 санды уақытша кодты енгізіңіз:'
              : 'Enter this temporary 6-digit code at any PAYGOWORLD ATM:'}
        </p>

        <div className="p-5 rounded-2xl bg-[#1A1A1A] text-white space-y-1.5">
          <div className="font-mono text-4xl font-extrabold tracking-widest tabular-nums">{formattedCode}</div>
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-300 font-mono">
            <Clock className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>
              {mm}:{ss}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(code);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              } catch {
                setCopied(false);
              }
            }}
            className="min-h-[44px] rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? (language === 'ru' ? 'Скопировано' : 'Көшірілді') : (language === 'ru' ? 'Копировать код' : 'Кодты көшіру')}</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCode(generateCode());
              setSecondsLeft(900);
            }}
            className="min-h-[44px] rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>{language === 'ru' ? 'Новый код' : language === 'kk' ? 'Жаңа код' : 'New Code'}</span>
          </button>
        </div>
      </div>
    </CardModalShell>
  );
}

/* ---------------- 10. CLOSE ACCOUNT MODAL ---------------- */
export function CloseAccountModal({
  language,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const [reason, setReason] = useState(
    language === 'ru' ? 'Больше не пользуюсь картой' : 'Картаны енді қолданбаймын'
  );
  const [confirmedZero, setConfirmedZero] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!confirmedZero) return;
    onSubmitOrder({
      categoryId: 'close-account',
      categoryTitle: PAYGO_CARD_TEXT.actions.closeCard,
      serviceTitle: PAYGO_CARD_TEXT.actions.closeCard,
      provider: 'PAYGOWORLD Account Closure',
      amount: 0,
      details: [
        { label: 'Карта', value: PAYGO_CARD_TEXT.cardNumberMasked },
        { label: 'IBAN', value: PAYGO_CARD_TEXT.iban },
        { label: language === 'ru' ? 'Причина' : 'Себебі', value: reason },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.actions.closeCard, language)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200 flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            {language === 'ru'
              ? 'Закрытие счёта возможно при нулевом остатке (0.00 ₸) и отсутствии задолженности.'
              : 'Шотты жабу теңгерім 0.00 ₸ болғанда және берешек болмағанда орындалады.'}
          </span>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
            {language === 'ru' ? 'Причина закрытия' : language === 'kk' ? 'Жабу себебі' : 'Reason'}
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
          >
            <option value="Больше не пользуюсь картой">
              {language === 'ru' ? 'Больше не пользуюсь картой' : 'Картаны енді қолданбаймын'}
            </option>
            <option value="Переход на другую карту">
              {language === 'ru' ? 'Переход на другую карту' : 'Басқа картаға ауысу'}
            </option>
            <option value="Другое">
              {language === 'ru' ? 'Другое' : 'Басқа себеп'}
            </option>
          </select>
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#1A1A1A] dark:text-slate-200 cursor-pointer">
          <input
            type="checkbox"
            checked={confirmedZero}
            onChange={(e) => setConfirmedZero(e.target.checked)}
            className="mt-0.5 accent-[#2563EB]"
            required
          />
          <span>
            {language === 'ru'
              ? 'Я подтверждаю, что баланс равен 0.00 ₸, и хочу отправить заявку на закрытие PAYGOWORLD.'
              : 'Теңгерімнің 0.00 ₸ екенін растаймын және PAYGOWORLD шотын жабуға өтінім жіберемін.'}
          </span>
        </label>

        <button
          type="submit"
          disabled={!confirmedZero}
          className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>{language === 'ru' ? 'Отправить заявку на закрытие' : language === 'kk' ? 'Жабу өтінімін жіберу' : 'Submit Closure Request'}</span>
        </button>
      </form>
    </CardModalShell>
  );
}

/* ---------------- 11. INFO: SPENDING ANALYTICS MODAL ---------------- */
export function SpendingAnalyticsModal({
  language,
  currency,
  orders,
  onClose,
}: {
  language: Language;
  currency: Currency;
  orders: OrderBooking[];
  onClose: () => void;
}) {
  const [selectedCat, setSelectedCat] = useState<'all' | 'shop' | 'pharmacy' | 'taxi' | 'transfers'>('all');

  const buckets = useMemo(() => {
    const sums = { shop: 0, pharmacy: 0, taxi: 0, transfers: 0 };
    orders.forEach((o) => {
      if (o.categoryId === 'shop' || o.categoryId === 'food') sums.shop += o.amount;
      else if (o.categoryId === 'pharmacy') sums.pharmacy += o.amount;
      else if (o.categoryId === 'taxi' || o.categoryId === 'travel' || o.categoryId === 'classifieds') sums.taxi += o.amount;
      else sums.transfers += o.amount;
    });
    return [
      { id: 'shop' as const, label: { kk: 'Магазин', ru: 'Магазин', en: 'Shop' }, color: 'bg-[#2563EB]', total: sums.shop },
      { id: 'pharmacy' as const, label: { kk: 'Аптека', ru: 'Аптека', en: 'Pharmacy' }, color: 'bg-[#16A34A]', total: sums.pharmacy },
      { id: 'taxi' as const, label: { kk: 'Такси және Жол', ru: 'Такси и Поездки', en: 'Taxi & Travel' }, color: 'bg-[#F59E0B]', total: sums.taxi },
      { id: 'transfers' as const, label: { kk: 'Аударымдар мен Төлем', ru: 'Переводы и Платежи', en: 'Transfers & Bills' }, color: 'bg-[#2563EB]', total: sums.transfers },
    ];
  }, [orders]);

  const grandTotal = buckets.reduce((acc, b) => acc + b.total, 0);
  const maxVal = Math.max(...buckets.map((b) => b.total), 1);

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.analytics, language)} onClose={onClose}>
      <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
        <div>
          <p className="text-xs text-[#6B7280] dark:text-slate-400">
            {language === 'ru' ? 'Всего оформлено запросов' : language === 'kk' ? 'Барлық рәсімделген сұраныстар' : 'Total recorded requests'}
          </p>
          <p className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums mt-0.5">
            {formatMoney(grandTotal, currency, true)}
          </p>
        </div>
        <PieChart className="w-8 h-8 text-[#2563EB]" />
      </div>

      <div className="space-y-3">
        {buckets.map((b) => {
          const pct = grandTotal > 0 ? Math.round((b.total / grandTotal) * 100) : 0;
          const barWidth = grandTotal > 0 ? Math.max(4, Math.round((b.total / maxVal) * 100)) : 0;
          const isSelected = selectedCat === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => setSelectedCat(isSelected ? 'all' : b.id)}
              className={`w-full p-3 rounded-xl border text-left transition-colors ${
                isSelected
                  ? 'border-[#2563EB] bg-[#2563EB]/5'
                  : 'border-[#E5E7EB] dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                <span className="text-[#1A1A1A] dark:text-slate-100">{trCard(b.label, language)}</span>
                <span className="font-mono tabular-nums text-[#1A1A1A] dark:text-slate-100">
                  {formatMoney(b.total, currency, true)} ({pct}%)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#E5E7EB] dark:bg-slate-800 overflow-hidden">
                <div className={`h-full rounded-full ${b.color}`} style={{ width: `${barWidth}%` }} />
              </div>
            </button>
          );
        })}
      </div>

      {grandTotal === 0 && (
        <p className="text-xs text-center text-[#6B7280] dark:text-slate-400">
          {language === 'ru'
            ? 'Реальных трат пока нет (0 ₸). После оформления заказов здесь появится точная диаграмма.'
            : 'Нақты шығындар әзірге 0 ₸. Тапсырыс бергеннен кейін диаграмма жаңарады.'}
        </p>
      )}
    </CardModalShell>
  );
}

/* ---------------- 12. INFO: CASH WITHDRAWAL LIMIT MODAL ---------------- */
export function WithdrawalLimitModal({
  language,
  onClose,
}: {
  language: Language;
  onClose: () => void;
}) {
  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.cashLimit, language)} onClose={onClose}>
      <div className="space-y-4">
        <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#6B7280] dark:text-slate-400">
              {language === 'ru' ? 'Без комиссии в этом месяце' : language === 'kk' ? 'Осы айда комиссиясыз' : 'Fee-free this month'}
            </span>
            <span className="font-mono text-[#16A34A]">0%</span>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
              0 ₸
            </span>
            <span className="font-mono text-xs font-bold text-[#6B7280] dark:text-slate-400 tabular-nums">
              / 300 000 ₸
            </span>
          </div>
          <div className="w-full h-3 rounded-full bg-[#E5E7EB] dark:bg-slate-700 overflow-hidden">
            <div className="h-full bg-[#16A34A] rounded-full" style={{ width: '0%' }} />
          </div>
          <p className="text-xs text-[#6B7280] dark:text-slate-400">
            {language === 'ru'
              ? 'Доступно без комиссии: 300 000 ₸. Свыше лимита — комиссия 0.95%.'
              : language === 'kk'
                ? 'Комиссиясыз қолжетімді қалдық: 300 000 ₸. Лимиттен асса — 0.95%.'
                : 'Remaining fee-free allowance: 300,000 ₸. Above limit: 0.95%.'}
          </p>
        </div>
      </div>
    </CardModalShell>
  );
}

/* ---------------- 13. INFO: CARD & ACCOUNT REQUISITES MODAL ---------------- */
export function CardRequisitesModal({
  language,
  user,
  onClose,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
}) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const iinValue = user?.iin || '950412300412';

  const rows = [
    { id: 'iban', label: 'IBAN', value: PAYGO_CARD_TEXT.iban },
    { id: 'bik', label: language === 'ru' ? 'БИК / БСК' : 'БСК / БИК', value: PAYGO_CARD_TEXT.bik },
    { id: 'card', label: language === 'ru' ? 'Номер карты' : 'Карта нөмірі', value: PAYGO_CARD_TEXT.cardNumberFull },
    { id: 'iin', label: language === 'ru' ? 'ИИН' : 'ЖСН', value: iinValue },
    { id: 'curr', label: language === 'ru' ? 'Валюта счёта' : 'Шот валютасы', value: 'KZT' },
  ];

  const shareText = `PAYGOWORLD — ${trCard(PAYGO_CARD_TEXT.info.requisites, language)}\n${rows
    .map((r) => `${r.label}: ${r.value}`)
    .join('\n')}`;

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.requisites, language)} onClose={onClose}>
      <div className="space-y-2.5">
        {rows.map((row) => (
          <div
            key={row.id}
            className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[11px] font-bold text-[#6B7280] dark:text-slate-400">{row.label}</p>
              <p className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                {row.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyValue(row.id, row.value)}
              className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold flex items-center gap-1 shrink-0"
            >
              {copiedKey === row.id ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === row.id ? 'OK' : language === 'ru' ? 'Копировать' : 'Көшіру'}</span>
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => copyValue('all', shareText)}
          className="min-h-[44px] rounded-xl bg-[#1A1A1A] text-white font-bold text-xs flex items-center justify-center gap-1.5"
        >
          {copiedKey === 'all' ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          <span>{copiedKey === 'all' ? (language === 'ru' ? 'Скопировано' : 'Көшірілді') : (language === 'ru' ? 'Копировать всё' : 'Барлығын көшіру')}</span>
        </button>
        <button
          type="button"
          onClick={async () => {
            if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
              try {
                await navigator.share({ title: 'PAYGOWORLD Requisites', text: shareText });
                return;
              } catch {
                // ignore
              }
            }
            copyValue('all', shareText);
          }}
          className="min-h-[44px] rounded-xl bg-[#2563EB] text-white font-bold text-xs flex items-center justify-center gap-1.5"
        >
          <Share2 className="w-4 h-4" />
          <span>{language === 'ru' ? 'Поделиться' : language === 'kk' ? 'Бөлісу' : 'Share'}</span>
        </button>
      </div>
    </CardModalShell>
  );
}

/* ---------------- 14. INFO: SERVICES & TARIFFS MODAL ---------------- */
export function ServicesTariffsModal({
  language,
  onClose,
}: {
  language: Language;
  onClose: () => void;
}) {
  const items = [
    {
      name: { kk: 'Шот ашу және жылдық қызмет көрсету', ru: 'Открытие и годовое обслуживание', en: 'Issuance & Annual Fee' },
      val: '0 ₸',
    },
    {
      name: { kk: 'PAYGOWORLD клиенттеріне аударымдар', ru: 'Переводы клиентам PAYGOWORLD', en: 'Transfers to PAYGOWORLD' },
      val: '0 ₸',
    },
    {
      name: { kk: 'Төлемдер (байланыс, коммуналдық, интернет)', ru: 'Платежи (связь, коммунальные, ТВ)', en: 'Bill & Utility Payments' },
      val: '0 ₸',
    },
    {
      name: { kk: 'Қолма-қол ақша шешу (айына 300 000 ₸ дейін)', ru: 'Снятие наличных (до 300 000 ₸ / мес)', en: 'Cash Withdrawal (up to 300K/mo)' },
      val: '0 ₸',
    },
    {
      name: { kk: 'PAYGO QR арқылы сатып алу бонусы', ru: 'Бонусы при оплате PAYGO QR', en: 'PAYGO QR Cashback' },
      val: '0.5% – 5%',
    },
  ];

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.tariffs, language)} onClose={onClose}>
      <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
        {items.map((item, idx) => (
          <div key={idx} className="py-3 flex items-center justify-between gap-3">
            <span className="text-xs sm:text-sm font-medium text-[#1A1A1A] dark:text-slate-200">
              {trCard(item.name, language)}
            </span>
            <span className="font-mono text-sm font-extrabold text-[#16A34A] shrink-0 tabular-nums">
              {item.val}
            </span>
          </div>
        ))}
      </div>
    </CardModalShell>
  );
}

/* ---------------- 15. INFO: TERMINALS & ATMS MODAL ---------------- */
export function TerminalsAtmsModal({
  language,
  onClose,
}: {
  language: Language;
  onClose: () => void;
}) {
  const [city, setCity] = useState<'Алматы' | 'Астана' | 'Шымкент'>('Алматы');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [selectedPin, setSelectedPin] = useState<AtmTerminalLocation | null>(null);

  const filtered = ATM_TERMINAL_LOCATIONS.filter((loc) => loc.city === city);
  const activeItem = selectedPin && selectedPin.city === city ? selectedPin : filtered[0];

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.atms, language)} onClose={onClose} maxWidth="max-w-lg">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(['Алматы', 'Астана', 'Шымкент'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => {
                setCity(c);
                setSelectedPin(null);
              }}
              className={`min-h-[36px] px-3 rounded-xl text-xs font-bold ${
                city === c
                  ? 'bg-[#2563EB] text-white'
                  : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-lg text-xs font-bold ${
              viewMode === 'list' ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-[#6B7280]'
            }`}
          >
            {language === 'ru' ? 'Список' : language === 'kk' ? 'Тізім' : 'List'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            className={`px-3 py-1 rounded-lg text-xs font-bold ${
              viewMode === 'map' ? 'bg-white dark:bg-slate-900 shadow-xs' : 'text-[#6B7280]'
            }`}
          >
            {language === 'ru' ? 'Карта' : language === 'kk' ? 'Карта' : 'Map'}
          </button>
        </div>
      </div>

      {viewMode === 'map' ? (
        <div className="space-y-3">
          <div className="relative h-56 rounded-2xl border border-[#E5E7EB] dark:border-slate-700 bg-[#EEF2F6] dark:bg-slate-800 overflow-hidden">
            {/* Subtle street grid lines */}
            <svg className="absolute inset-0 w-full h-full opacity-40" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="city-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                  <path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.6" className="text-slate-400" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#city-grid)" />
            </svg>

            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-white/90 dark:bg-slate-900/90 text-[11px] font-bold">
              {city}
            </span>

            {filtered.map((loc) => {
              const isSelected = activeItem?.id === loc.id;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setSelectedPin(loc)}
                  style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                  className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1.5 rounded-xl font-bold text-[11px] shadow-md flex items-center gap-1 transition-transform ${
                    isSelected
                      ? 'bg-[#2563EB] text-white scale-110 z-10'
                      : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border border-[#E5E7EB] dark:border-slate-700'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>{loc.type === 'atm' ? 'ATM' : 'Term'}</span>
                </button>
              );
            })}
          </div>

          {activeItem && (
            <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 space-y-1">
              <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {trCard(activeItem.name, language)}
              </p>
              <p className="text-xs text-[#6B7280] dark:text-slate-400">
                {trCard(activeItem.address, language)} · {trCard(activeItem.hours, language)}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
          {filtered.map((loc) => (
            <div key={loc.id} className="py-3 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    loc.type === 'atm' ? 'bg-[#2563EB]/10 text-[#2563EB]' : 'bg-[#2563EB]/10 text-[#2563EB]'
                  }`}
                >
                  {loc.type === 'atm' ? <Banknote className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                </span>
                <div>
                  <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {trCard(loc.name, language)}
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-slate-400">
                    {trCard(loc.address, language)} · {trCard(loc.hours, language)}
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#16A34A] shrink-0">
                {loc.supportsCashOut ? 'Cash In / Out' : 'Cash In'}
              </span>
            </div>
          ))}
        </div>
      )}
    </CardModalShell>
  );
}

/* ---------------- 16. INFO: HELPFUL TIPS MODAL ---------------- */
export function HelpfulTipsModal({
  language,
  onClose,
}: {
  language: Language;
  onClose: () => void;
}) {
  const tips = [
    {
      icon: ShieldAlert,
      title: {
        kk: 'SMS-код пен CVV ешкімге айтпаңыз',
        ru: 'Никому не сообщайте SMS-коды и CVV',
        en: 'Never share SMS codes or CVV',
      },
      body: {
        kk: 'PAYGOWORLD қызметкерлері ешқашан ПИН-код немесе SMS растау кодын сұрамайды.',
        ru: 'Сотрудники PAYGOWORLD никогда не запрашивают ПИН-код, CVV или коды из SMS.',
        en: 'PAYGOWORLD staff never ask for your PIN, CVV, or SMS verification codes.',
      },
    },
    {
      icon: Lightbulb,
      title: {
        kk: 'PAYGO QR арқылы 5% дейін Бонус алыңыз',
        ru: 'Получайте до 5% бонусов с PAYGO QR',
        en: 'Earn up to 5% cashback with PAYGO QR',
      },
      body: {
        kk: 'Серіктес дүкендер мен дәріханаларда QR-мен төлегенде бонустар автоматты түрде есептеледі.',
        ru: 'Оплачивайте покупки у партнёров через PAYGO QR для повышенных бонусов.',
        en: 'Pay with PAYGO QR at partner stores and pharmacies to maximize rewards.',
      },
    },
    {
      icon: ShieldCheck,
      title: {
        kk: 'Интернет-төлемдерді бақылауда ұстаңыз',
        ru: 'Контролируйте оплату в интернете',
        en: 'Keep internet payments under control',
      },
      body: {
        kk: 'Онлайн сатып алмайтын кезде «Интернетте төлеу» қосқышын өшіріп қоюға болады.',
        ru: 'Отключайте переключатель «Оплата в интернете», когда не планируете онлайн-покупки.',
        en: 'Toggle off Online Payments when you are not actively shopping online.',
      },
    },
  ];

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.tips, language)} onClose={onClose}>
      <div className="space-y-3">
        {tips.map((t, idx) => {
          const Icon = t.icon;
          return (
            <div key={idx} className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-start gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4" />
              </span>
              <div className="space-y-1">
                <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">{trCard(t.title, language)}</p>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 leading-relaxed">{trCard(t.body, language)}</p>
              </div>
            </div>
          );
        })}
      </div>
    </CardModalShell>
  );
}

/* ---------------- 17. INFO: VISA FROM ANOTHER BANK BY PHONE MODAL ---------------- */
export function VisaPhoneTopUpModal({
  language,
  user,
  onClose,
  onSubmitOrder,
}: {
  language: Language;
  user: UserProfile | null;
  onClose: () => void;
  onSubmitOrder: (payload: WhatsAppSubmitInput) => void;
}) {
  const [targetPhone, setTargetPhone] = useState(user?.phone || '');
  const [senderBank, setSenderBank] = useState('Halyk / BCC / Forte VISA');
  const [amount, setAmount] = useState('20000');
  const [copiedLink, setCopiedLink] = useState(false);

  const instantLink = `https://paygo.world/topup/visa/${sanitizeWhatsAppNumber(targetPhone)}`;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) return;
    onSubmitOrder({
      categoryId: 'visa-phone-topup',
      categoryTitle: PAYGO_CARD_TEXT.info.visaPhone,
      serviceTitle: PAYGO_CARD_TEXT.info.visaPhone,
      provider: senderBank,
      amount: parsed,
      details: [
        { label: language === 'ru' ? 'Телефон получателя PAYGOWORLD' : 'Алушы нөмірі', value: targetPhone },
        { label: language === 'ru' ? 'Банк отправителя (VISA)' : 'Жіберуші банк', value: senderBank },
        { label: language === 'ru' ? 'Сумма' : 'Сома', value: formatMoney(parsed, 'KZT', false) },
      ],
    });
    onClose();
  };

  return (
    <CardModalShell title={trCard(PAYGO_CARD_TEXT.info.visaPhone, language)} onClose={onClose}>
      <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 space-y-1.5 text-xs">
        <p className="font-extrabold text-[#1A1A1A] dark:text-slate-100 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-[#2563EB]" />
          <span>{language === 'ru' ? 'Инструкция (VISA Direct по номеру телефона)' : 'Телефон нөмірі арқылы толтыру'}</span>
        </p>
        <p className="text-[#6B7280] dark:text-slate-400 leading-relaxed">
          {language === 'ru'
            ? 'Откройте приложение другого банка -> Переводы VISA по номеру телефона -> Выберите PAYGOWORLD и укажите номер ниже.'
            : 'Басқа банктің қосымшасын ашып, телефон нөмірі бойынша VISA аударымы арқылы PAYGOWORLD таңдаңыз.'}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700">
        <span className="font-mono text-xs truncate text-[#6B7280] dark:text-slate-300">{instantLink}</span>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(instantLink);
              setCopiedLink(true);
              setTimeout(() => setCopiedLink(false), 1800);
            } catch {
              setCopiedLink(false);
            }
          }}
          className="px-2.5 py-1.5 rounded-lg bg-[#F5F5F7] dark:bg-slate-800 text-xs font-bold shrink-0"
        >
          {copiedLink ? 'OK' : language === 'ru' ? 'Ссылка' : 'Сілтеме'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
            {language === 'ru' ? 'Номер телефона получателя' : language === 'kk' ? 'Алушының телефон нөмірі' : 'Recipient Phone'} *
          </label>
          <PhoneInputKZ
            value={targetPhone}
            onChange={setTargetPhone}
            trustedContacts={user?.trustedContacts}
            language={language}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Банк карты VISA' : 'VISA банк атауы'}
            </label>
            <input
              type="text"
              value={senderBank}
              onChange={(e) => setSenderBank(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
              {language === 'ru' ? 'Сумма (₸)' : 'Сомасы (₸)'}
            </label>
            <input
              type="number"
              min={500}
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
              required
            />
          </div>
        </div>
        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <Smartphone className="w-4 h-4" />
          <span>{language === 'ru' ? 'Оформить пополнение' : language === 'kk' ? 'Толтыруды рәсімдеу' : 'Submit Top-Up'}</span>
        </button>
      </form>
    </CardModalShell>
  );
}

export function triggerStatementDownload(
  language: Language,
  orders: OrderBooking[],
  periodLabel: string
) {
  const lines = [
    `PAYGOWORLD — ${trCard(PAYGO_CARD_TEXT.tabs.statement, language)}`,
    `Card: ${PAYGO_CARD_TEXT.cardNumberMasked} | IBAN: ${PAYGO_CARD_TEXT.iban}`,
    `Period: ${periodLabel}`,
    `Current Balance: 0.00 ₸`,
    `--------------------------------------------------`,
    ...(orders.length === 0
      ? [trCard(PAYGO_CARD_TEXT.statement.emptyTitle, language)]
      : orders.map(
          (o) =>
            `[${o.createdAt}] ${o.referenceCode} | ${trCard(o.subServiceTitle, language)} | ${formatMoney(o.amount, o.currency, true)}`
        )),
  ].join('\n');

  const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `PAYGOWORLD_Statement_${new Date().toISOString().slice(0, 10)}.txt`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function sendStatementToWhatsApp(
  language: Language,
  orders: OrderBooking[],
  periodLabel: string
) {
  triggerStatementDownload(language, orders, periodLabel);
}

/* Re-export unused icon check helper if needed */
export { ArrowDownLeft, CreditCard };
