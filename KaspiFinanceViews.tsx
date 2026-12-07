import { ChangeEvent, FormEvent, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Coins,
  Copy,
  Flashlight,
  ImagePlus,
  Keyboard,
  QrCode,
  ScanLine,
  Share2,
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
import { readImageFileCompressed } from '../utils/image';
import { PhoneInputKZ } from './PhoneInputKZ';
import { QrMatrixSvg } from './QrMatrixSvg';
import { WhatsAppReceiptCard } from './WhatsAppReceiptCard';
export { KaspiPaymentsView } from './KaspiPaymentsView';
export { KaspiTransfersView } from './KaspiTransfersView';

interface DispatchHelperInput {
  categoryId: string;
  categoryNumber: number;
  categoryTitle: LocalizedText;
  subServiceTitle: LocalizedText;
  provider: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  currency: Currency;
  details: { label: string; value: string }[];
  language: Language;
  onRecordOrder: (order: OrderBooking, onConfirmed?: () => void) => void | boolean;
  onConfirmed?: () => void;
}

function dispatchToWhatsApp(input: DispatchHelperInput): OrderBooking {
  const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
  const { url, message } = buildWhatsAppOrderPayload({
    referenceCode,
    categoryNumber: input.categoryNumber,
    categoryTitle: tr(input.categoryTitle, input.language),
    subServiceTitle: tr(input.subServiceTitle, input.language),
    provider: input.provider,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    quantity: 1,
    totalFormatted: formatMoney(input.amount, input.currency, true),
    paymentMethodLabel: 'PAYGO QR Clearing',
    details: input.details,
  });

  const detailMap: Record<string, string> = {};
  input.details.forEach((d) => {
    detailMap[d.label] = d.value;
  });

  const order: OrderBooking = {
    id: `ord-${Date.now()}`,
    referenceCode,
    categoryId: input.categoryId,
    categoryTitle: input.categoryTitle,
    subServiceTitle: input.subServiceTitle,
    provider: input.provider,
    customerName: input.customerName.trim(),
    customerPhone: input.customerPhone.trim(),
    amount: input.amount,
    currency: input.currency,
    paymentMethod: 'card',
    details: detailMap,
    whatsappUrl: url,
    whatsappMessage: message,
    createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  };

  input.onRecordOrder(order, input.onConfirmed);
  return order;
}

function ModuleHeader({
  title,
  onBack,
  backLabel,
}: {
  title: string;
  onBack?: () => void;
  backLabel: string;
}) {
  return (
    <div className="flex items-center gap-3">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">{backLabel}</span>
        </button>
      )}
      <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">{title}</h1>
    </div>
  );
}

const QR_PRESETS = [
  { id: 'coffee', label: 'Coffee Boom · Панфилова', code: 'PAYGO-QR-COFFEEBOOM-102', amount: '2400' },
  { id: 'magnum', label: 'Magnum Super · Достык', code: 'PAYGO-QR-MAGNUM-804', amount: '8900' },
  { id: 'fuel', label: 'Qazaq Oil АЗС №14', code: 'PAYGO-QR-QAZAQOIL-014', amount: '12000' },
];

const QR_COPY = {
  tabScan: { kk: 'QR сканерлеу', ru: 'Сканировать QR', en: 'Scan QR' },
  tabMyQr: { kk: 'Менің QR-ым', ru: 'Мой QR', en: 'My QR' },
  scannerHeading: {
    kk: 'PAYGO QR сканері',
    ru: 'Сканер PAYGO QR',
    en: 'PAYGO QR Scanner',
  },
  scannerHint: {
    kk: 'Галереядан QR суретін жүктеңіз немесе код / деректемелерді қолмен енгізіңіз',
    ru: 'Загрузите фото QR из галереи или введите код / реквизиты вручную',
    en: 'Upload a QR photo from gallery or enter code / details manually',
  },
  manualEntryBtn: {
    kk: 'Код / деректемелерді қолмен енгізу',
    ru: 'Ввести код / реквизиты вручную',
    en: 'Enter code / details manually',
  },
  uploadGalleryBtn: {
    kk: 'Галереядан QR фотосын жүктеу',
    ru: 'Загрузить фото QR из галереи',
    en: 'Upload QR photo from gallery',
  },
  torchOn: { kk: 'Жарық қосулы', ru: 'Подсветка вкл', en: 'Light On' },
  torchOff: { kk: 'Жарық', ru: 'Подсветка', en: 'Light' },
  torchActiveBadge: { kk: 'Подсветка қосулы', ru: 'Подсветка включена', en: 'Light Active' },
  manualModalTitle: {
    kk: 'Код немесе деректемелерді енгізу',
    ru: 'Ввести код / реквизиты вручную',
    en: 'Enter Code / Details Manually',
  },
  manualInputLabel: {
    kk: '6 таңбалы QR коды, ЖСН немесе телефон',
    ru: '6-значный код QR или ИИН / телефон',
    en: '6-digit QR code, IIN, or phone number',
  },
  manualInputPlaceholder: {
    kk: 'Мысалы: 482910 немесе 950412300412',
    ru: 'Например: 482910, 950412300412 или +7...',
    en: 'e.g. 482910, 950412300412 or +7...',
  },
  manualErrorEmpty: {
    kk: '6 таңбалы QR кодын, ЖСН немесе телефон нөмірін енгізіңіз.',
    ru: 'Введите 6-значный код QR, 12-значный ИИН или номер телефона.',
    en: 'Please enter a 6-digit QR code, 12-digit IIN, or phone number.',
  },
  continueToPayBtn: {
    kk: 'Төлемге өту',
    ru: 'Продолжить к оплате',
    en: 'Continue to Payment',
  },
  paymentWindowTitle: {
    kk: 'PAYGO QR арқылы төлем / аударым',
    ru: 'Оплата и перевод по PAYGO QR',
    en: 'PAYGO QR Payment & Transfer',
  },
  qrOrDetailsLabel: {
    kk: 'QR код немесе алушы деректемелері',
    ru: 'Код QR или реквизиты получателя',
    en: 'QR Code or Recipient Details',
  },
  myQrTitle: {
    kk: 'Аударым қабылдауға арналған жеке QR',
    ru: 'Личный QR-код пользователя',
    en: 'Personal User QR Code',
  },
  specifyAmountBtn: {
    kk: 'Соманы көрсету',
    ru: 'Указать сумму',
    en: 'Specify Amount',
  },
  shareQrBtn: {
    kk: 'QR бөлісу',
    ru: 'Поделиться QR',
    en: 'Share QR',
  },
  applyAmountBtn: {
    kk: 'Қолдану',
    ru: 'Применить',
    en: 'Apply',
  },
  resetAmountBtn: {
    kk: 'Тазалау',
    ru: 'Сбросить',
    en: 'Reset',
  },
  copyLink: { kk: 'QR сілтемесін көшіру', ru: 'Скопировать QR-ссылку', en: 'Copy QR Link' },
  copied: { kk: 'Көшірілді', ru: 'Скопировано', en: 'Copied' },
  payAction: { kk: 'Төлеу', ru: 'Оплатить', en: 'Pay' },
  transferAction: { kk: 'Аудару', ru: 'Перевести', en: 'Transfer' },
};

/* ---------------- 1. PAYGO QR VIEW ---------------- */
export function KaspiQrView({
  language,
  currency,
  user,
  availableBalanceKzt,
  onInsufficientBalance,
  onBack,
  onDone,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  availableBalanceKzt?: number;
  onInsufficientBalance?: () => void;
  onBack?: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking, onConfirmed?: () => void) => void | boolean;
}) {
  const [activeTab, setActiveTab] = useState<'scan' | 'my_qr'>('scan');
  const [torchOn, setTorchOn] = useState(false);

  // Payment/Transfer Modal & Manual Entry Modal state
  const qrFileInputRef = useRef<HTMLInputElement>(null);
  const [manualModalOpen, setManualModalOpen] = useState(false);
  const [manualInput, setManualInput] = useState('');
  const [manualError, setManualError] = useState('');
  const [payModalOpen, setPayModalOpen] = useState(false);
  const [mode, setMode] = useState<'pay' | 'transfer'>('pay');
  const [qrTarget, setQrTarget] = useState('');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [uploadedPreview, setUploadedPreview] = useState<string>('');
  const [scanBanner, setScanBanner] = useState<string>('');
  const [confirmed, setConfirmed] = useState<OrderBooking | null>(null);

  // My QR state
  const [myQrAmount, setMyQrAmount] = useState('');
  const [amountEditorOpen, setAmountEditorOpen] = useState(false);
  const [amountDraft, setAmountDraft] = useState('');
  const [shareSheetOpen, setShareSheetOpen] = useState(false);
  const [copiedMyQr, setCopiedMyQr] = useState(false);

  const handleGalleryQrUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    const cleanName = file.name.replace(/\.[^/.]+$/, '').slice(0, 24) || 'GAL-QR';
    const sanitized = cleanName.toUpperCase().replace(/[^A-Z0-9_-]/g, '') || 'GALLERY';
    const detectedCode = `PAYGO-QR-${sanitized}`;

    try {
      const dataUrl = await readImageFileCompressed(file, 720);
      setUploadedPreview(dataUrl);
    } catch {
      try {
        const rawUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
          reader.onerror = () => reject(new Error('read_failed'));
          reader.readAsDataURL(file);
        });
        setUploadedPreview(rawUrl);
      } catch {
        setUploadedPreview('');
      }
    }

    setQrTarget(detectedCode);
    setAmount((prev) => prev || '5000');
    setMode('pay');
    setError('');
    setScanBanner(
      language === 'ru'
        ? `QR-код распознан из фото: ${detectedCode}`
        : language === 'kk'
          ? `QR фотодан танылды: ${detectedCode}`
          : `QR recognized from photo: ${detectedCode}`
    );
    setPayModalOpen(true);
  };

  const handleOpenManualEntry = () => {
    setManualInput(qrTarget || '');
    setManualError('');
    setManualModalOpen(true);
  };

  const handleManualContinue = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = manualInput.trim();
    const digits = cleaned.replace(/\D/g, '');
    if (cleaned.length < 4 && digits.length < 4) {
      setManualError(tr(QR_COPY.manualErrorEmpty, language));
      return;
    }

    const formattedTarget = /^\d{6}$/.test(cleaned)
      ? `PAYGO-QR-${cleaned}`
      : cleaned;

    setUploadedPreview('');
    setQrTarget(formattedTarget);
    setAmount((prev) => prev || '5000');
    setMode(/^\d{10,12}$/.test(digits) ? 'transfer' : 'pay');
    setError('');
    setScanBanner(
      language === 'ru'
        ? `Реквизиты приняты: ${formattedTarget}`
        : language === 'kk'
          ? `Деректемелер енгізілді: ${formattedTarget}`
          : `Code accepted: ${formattedTarget}`
    );
    setManualModalOpen(false);
    setPayModalOpen(true);
  };

  const handleSelectQuickQr = (preset: (typeof QR_PRESETS)[number]) => {
    setUploadedPreview('');
    setQrTarget(preset.code);
    setAmount(preset.amount);
    setMode('pay');
    setError('');
    setScanBanner(
      language === 'ru'
        ? `Распознан PAYGO QR: ${preset.label}`
        : language === 'kk'
          ? `PAYGO QR танылды: ${preset.label}`
          : `Detected PAYGO QR: ${preset.label}`
    );
    setPayModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount);
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !qrTarget.trim() ||
      !Number.isFinite(parsed) ||
      parsed <= 0
    ) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    if (typeof availableBalanceKzt === 'number') {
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

    const order = dispatchToWhatsApp({
      categoryId: 'qr',
      categoryNumber: 1,
      categoryTitle: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
      subServiceTitle: mode === 'pay' ? KASPI_TEXT.qr.modePay : KASPI_TEXT.qr.modeTransfer,
      provider: 'PAYGO QR Clearing',
      customerName,
      customerPhone: formatKzPhone(customerPhone) || customerPhone,
      amount: parsed,
      currency,
      details: [{ label: tr(QR_COPY.qrOrDetailsLabel, language), value: qrTarget }],
      language,
      onRecordOrder,
      onConfirmed: () => {
        setPayModalOpen(false);
        setConfirmed(order);
      },
    });
  };

  const formattedUserPhone = user?.phone ? formatKzPhone(user.phone) : '';
  const myQrPayload = `PAYGO.WORLD://transfer?member=${user?.memberId || 'PGW-482190'}${
    formattedUserPhone ? `&phone=${encodeURIComponent(formattedUserPhone)}` : ''
  }${Number(myQrAmount) > 0 ? `&amount=${Number(myQrAmount)}` : ''}`;

  const shareMessage = `Мой PAYGO QR (${user?.name || 'PAYGOWORLD'}${
    formattedUserPhone ? ` · ${formattedUserPhone}` : ''
  })${
    Number(myQrAmount) > 0 ? ` на сумму ${Number(myQrAmount).toLocaleString()} ₸` : ''
  }: ${myQrPayload}`;

  const handleShareQr = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'PAYGO QR',
          text: shareMessage,
        });
        return;
      } catch {
        // Fallback to clean share sheet if cancelled or blocked in iframe
      }
    }
    setShareSheetOpen(true);
  };

  if (confirmed) {
    return (
      <div className="space-y-4 pb-24">
        <ModuleHeader
          title={tr(KASPI_TEXT.qr.title, language)}
          onBack={onBack}
          backLabel={tr(KASPI_TEXT.common.back, language)}
        />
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
      <ModuleHeader
        title={tr(KASPI_TEXT.qr.title, language)}
        onBack={onBack}
        backLabel={tr(KASPI_TEXT.common.back, language)}
      />

      {/* Two Main Tabs: [ Сканировать QR ] | [ Мой QR ] */}
      <div
        role="tablist"
        aria-label="PAYGO QR Mode"
        className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'scan'}
          onClick={() => setActiveTab('scan')}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'scan'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
          }`}
        >
          <ScanLine className="w-4 h-4" />
          <span>{tr(QR_COPY.tabScan, language)}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'my_qr'}
          onClick={() => setActiveTab('my_qr')}
          className={`min-h-[46px] rounded-xl text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors ${
            activeTab === 'my_qr'
              ? 'bg-[#2563EB] text-white shadow-sm'
              : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>{tr(QR_COPY.tabMyQr, language)}</span>
        </button>
      </div>

      {activeTab === 'my_qr' ? (
        /* ---------------- TAB 2: МОЙ QR ---------------- */
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 sm:p-7 space-y-5 shadow-xs text-center">
          <div className="space-y-1">
            <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(QR_COPY.myQrTitle, language)}
            </h2>
            <p className="text-xs text-[#6B7280] dark:text-slate-400">
              {user?.name || 'PAYGOWORLD'}
              {formattedUserPhone && (
                <>
                  {' · '}
                  <span className="font-mono font-bold text-[#2563EB]">{formattedUserPhone}</span>
                </>
              )}
            </p>
          </div>

          <div className="py-2 flex flex-col items-center">
            <QrMatrixSvg
              seed={myQrPayload}
              sizeClass="w-52 h-52 sm:w-56 sm:h-56"
              accentColor="#2563EB"
              label={tr(QR_COPY.myQrTitle, language)}
            />
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-mono font-bold text-[#6B7280] dark:text-slate-400">
              <span>ID: {user?.memberId || 'PGW-482190'}</span>
              {Number(myQrAmount) > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#2563EB] font-extrabold tabular-nums">
                    {formatMoney(Number(myQrAmount), 'KZT', false)}
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Inline Amount Editor triggered by «Указать сумму» */}
          {amountEditorOpen && (
            <div className="max-w-sm mx-auto p-4 rounded-2xl bg-[#F8FAFC] dark:bg-slate-800/80 border border-[#E5E7EB] dark:border-slate-700 space-y-3 text-left">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(QR_COPY.specifyAmountBtn, language)} (₸)
                </span>
                <button
                  type="button"
                  onClick={() => setAmountEditorOpen(false)}
                  aria-label="Close"
                  className="w-7 h-7 rounded-lg text-[#6B7280] hover:bg-white dark:hover:bg-slate-700 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="number"
                min="0"
                step="any"
                value={amountDraft}
                onChange={(e) => setAmountDraft(e.target.value)}
                placeholder="5000 ₸"
                className="w-full min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 font-mono font-bold text-base tabular-nums focus:outline-none focus:border-[#2563EB]"
              />
              <div className="grid grid-cols-4 gap-1.5">
                {[1000, 2000, 5000, 10000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountDraft(String(val))}
                    className="min-h-[34px] rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-[11px] font-mono font-bold tabular-nums"
                  >
                    {val.toLocaleString()}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setMyQrAmount('');
                    setAmountDraft('');
                    setAmountEditorOpen(false);
                  }}
                  className="min-h-[40px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-xs font-bold text-[#6B7280] dark:text-slate-300 hover:bg-white dark:hover:bg-slate-900"
                >
                  {tr(QR_COPY.resetAmountBtn, language)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMyQrAmount(amountDraft);
                    setAmountEditorOpen(false);
                  }}
                  className="min-h-[40px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold"
                >
                  {tr(QR_COPY.applyAmountBtn, language)}
                </button>
              </div>
            </div>
          )}

          {/* Two Required Buttons: «Указать сумму» and «Поделиться QR» */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={() => {
                setAmountDraft(myQrAmount);
                setAmountEditorOpen((v) => !v);
              }}
              className="min-h-[48px] px-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border border-[#E5E7EB] dark:border-slate-700"
            >
              <Coins className="w-4 h-4 text-[#2563EB]" />
              <span>{tr(QR_COPY.specifyAmountBtn, language)}</span>
            </button>

            <button
              type="button"
              onClick={handleShareQr}
              className="min-h-[48px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              <Share2 className="w-4 h-4" />
              <span>{tr(QR_COPY.shareQrBtn, language)}</span>
            </button>
          </div>
        </section>
      ) : (
        /* ---------------- TAB 1: СКАНИРОВАТЬ QR (No Camera Prompt) ---------------- */
        <div className="space-y-4">
          <section
            className={`rounded-2xl overflow-hidden border transition-all duration-300 bg-[#090F1E] text-white shadow-lg ${
              torchOn
                ? 'border-[#FACC15]/80 ring-2 ring-[#FACC15]/35 shadow-[0_0_32px_rgba(250,204,21,0.22)]'
                : 'border-[#1E3A8A]/40'
            }`}
          >
            {/* Animated Viewfinder Frame */}
            <div
              className={`relative aspect-[4/3] sm:aspect-[16/9] max-h-[340px] w-full flex items-center justify-center overflow-hidden transition-colors duration-300 ${
                torchOn
                  ? 'bg-gradient-to-b from-[#1E3A8A] via-[#254B9E] to-[#132959]'
                  : 'bg-gradient-to-b from-[#070E20] via-[#0E1A36] to-[#081022]'
              }`}
            >
              {/* Subtle ambient light / grid */}
              <div
                aria-hidden="true"
                className={`absolute inset-0 transition-opacity duration-300 ${
                  torchOn ? 'opacity-35' : 'opacity-20'
                }`}
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(59,130,246,0.26) 1px, transparent 1px), linear-gradient(to bottom, rgba(59,130,246,0.26) 1px, transparent 1px)',
                  backgroundSize: '28px 28px',
                }}
              />
              {torchOn && (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                  style={{
                    background:
                      'radial-gradient(circle at center, rgba(250, 204, 21, 0.34) 0%, rgba(96, 165, 250, 0.24) 42%, transparent 72%)',
                  }}
                />
              )}

              {/* Uploaded QR Preview if selected */}
              {uploadedPreview && (
                <img
                  src={uploadedPreview}
                  alt="Uploaded QR"
                  className="absolute inset-0 w-full h-full object-contain bg-black/75 p-6"
                />
              )}

              {/* Torch Status Pill */}
              {torchOn && (
                <div className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-xl bg-[#FACC15] text-[#0F172A] text-[11px] font-extrabold flex items-center gap-1.5 shadow-md">
                  <Flashlight className="w-3.5 h-3.5" />
                  <span>{tr(QR_COPY.torchActiveBadge, language)}</span>
                </div>
              )}

              {/* Animated Scanner Brackets + Laser Beam */}
              <div className="relative z-10 flex flex-col items-center justify-center px-4 text-center">
                <div
                  className={`relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center rounded-2xl transition-all duration-300 ${
                    torchOn
                      ? 'bg-[#FACC15]/10 ring-2 ring-[#FACC15]/70 shadow-[0_0_28px_rgba(250,204,21,0.45)]'
                      : ''
                  }`}
                >
                  <span
                    className={`absolute top-0 left-0 w-9 h-9 border-t-4 border-l-4 rounded-tl-2xl transition-colors ${
                      torchOn ? 'border-[#FACC15]' : 'border-[#3B82F6]'
                    }`}
                  />
                  <span
                    className={`absolute top-0 right-0 w-9 h-9 border-t-4 border-r-4 rounded-tr-2xl transition-colors ${
                      torchOn ? 'border-[#FACC15]' : 'border-[#3B82F6]'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 left-0 w-9 h-9 border-b-4 border-l-4 rounded-bl-2xl transition-colors ${
                      torchOn ? 'border-[#FACC15]' : 'border-[#3B82F6]'
                    }`}
                  />
                  <span
                    className={`absolute bottom-0 right-0 w-9 h-9 border-b-4 border-r-4 rounded-br-2xl transition-colors ${
                      torchOn ? 'border-[#FACC15]' : 'border-[#3B82F6]'
                    }`}
                  />

                  {/* Animated Scanning Laser Line */}
                  <div className="absolute inset-x-3 top-3 bottom-3 overflow-hidden pointer-events-none">
                    <div
                      className={`h-0.5 w-full paygo-scan-beam ${
                        torchOn
                          ? 'bg-gradient-to-r from-transparent via-[#FACC15] to-transparent shadow-[0_0_16px_#FACC15]'
                          : 'bg-gradient-to-r from-transparent via-[#60A5FA] to-transparent shadow-[0_0_14px_#3B82F6]'
                      }`}
                    />
                  </div>

                  {!uploadedPreview && (
                    <div className="px-4 flex flex-col items-center gap-2">
                      <QrCode className={`w-10 h-10 transition-colors ${torchOn ? 'text-[#FEF08A]' : 'text-blue-300/75'}`} />
                      <p className={`text-xs font-extrabold tracking-wide transition-colors ${torchOn ? 'text-white' : 'text-blue-200'}`}>
                        {tr(QR_COPY.scannerHeading, language)}
                      </p>
                      <p className="text-[11px] text-slate-200 leading-snug max-w-[180px]">
                        {tr(QR_COPY.scannerHint, language)}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Flashlight Toggle in Corner */}
              <button
                type="button"
                onClick={() => setTorchOn((v) => !v)}
                aria-pressed={torchOn}
                className={`absolute top-3 right-3 z-20 min-h-[38px] px-3 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                  torchOn
                    ? 'bg-[#FACC15] text-[#0F172A] shadow-[0_0_18px_rgba(250,204,21,0.7)] ring-2 ring-white/60'
                    : 'bg-slate-900/85 hover:bg-slate-800 text-slate-200 border border-slate-700'
                }`}
              >
                <Flashlight className="w-3.5 h-3.5" />
                <span>{tr(torchOn ? QR_COPY.torchOn : QR_COPY.torchOff, language)}</span>
              </button>
            </div>

            {/* Scanner Primary Actions: Manual Code/Details + Upload QR Photo from Gallery */}
            <div className="p-4 bg-[#0B1325] border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleOpenManualEntry}
                className="min-h-[48px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Keyboard className="w-4 h-4 text-[#60A5FA] shrink-0" />
                <span>{tr(QR_COPY.manualEntryBtn, language)}</span>
              </button>

              <label
                htmlFor="paygo-qr-gallery-input"
                className="min-h-[48px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.99] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-all select-none"
              >
                <ImagePlus className="w-4 h-4 shrink-0" />
                <span>{tr(QR_COPY.uploadGalleryBtn, language)}</span>
              </label>
              <input
                id="paygo-qr-gallery-input"
                ref={qrFileInputRef}
                type="file"
                accept="image/*"
                onChange={handleGalleryQrUpload}
                className="sr-only"
              />
            </div>

            {/* Quick Tap Merchant QR Triggers */}
            <div className="px-4 pb-4 bg-[#0B1325] flex items-center gap-2 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-semibold text-slate-400 shrink-0">
                {language === 'ru' ? 'Быстрый QR:' : language === 'kk' ? 'Жылдам QR:' : 'Quick QR:'}
              </span>
              {QR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectQuickQr(preset)}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-800/90 hover:bg-[#2563EB] border border-slate-700 text-[11px] font-semibold text-slate-200 transition-colors"
                >
                  {preset.label} · {Number(preset.amount).toLocaleString()} ₸
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* MANUAL QR / IIN / PHONE ENTRY MODAL */}
      {manualModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(QR_COPY.manualModalTitle, language)}
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Keyboard className="w-5 h-5 text-[#2563EB]" />
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(QR_COPY.manualModalTitle, language)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setManualModalOpen(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleManualContinue} className="p-5 pb-8 sm:pb-5 space-y-4">
              {manualError && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
                  {manualError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(QR_COPY.manualInputLabel, language)} *
                </label>
                <input
                  type="text"
                  autoFocus
                  value={manualInput}
                  onChange={(e) => {
                    setManualInput(e.target.value);
                    setManualError('');
                  }}
                  placeholder={tr(QR_COPY.manualInputPlaceholder, language)}
                  className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-base font-mono font-bold focus:outline-none focus:border-[#2563EB]"
                  required
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['482910', '950412300412', 'PAYGO-QR-MAGNUM-804'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setManualInput(sample);
                      setManualError('');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-[#F5F5F7] dark:bg-slate-800 hover:border-[#2563EB] border border-transparent text-[11px] font-mono font-bold text-[#1A1A1A] dark:text-slate-200"
                  >
                    {sample}
                  </button>
                ))}
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(QR_COPY.continueToPayBtn, language)}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT / TRANSFER MODAL WINDOW */}
      {payModalOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(QR_COPY.paymentWindowTitle, language)}
        >
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(QR_COPY.paymentWindowTitle, language)}
              </h2>
              <button
                type="button"
                onClick={() => setPayModalOpen(false)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 pb-8 sm:pb-5 space-y-4 max-h-[84vh] overflow-y-auto">
              {scanBanner && (
                <div className="p-3 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-xs font-bold text-[#1D4ED8] dark:text-blue-300 flex items-center gap-3">
                  {uploadedPreview ? (
                    <img
                      src={uploadedPreview}
                      alt="QR thumbnail"
                      className="w-10 h-10 rounded-lg object-cover border border-blue-200 shrink-0"
                    />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  )}
                  <span className="truncate">{scanBanner}</span>
                </div>
              )}

              {/* Pay / Transfer Switcher */}
              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setMode('pay')}
                  className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold ${
                    mode === 'pay'
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                      : 'text-[#6B7280] dark:text-slate-400'
                  }`}
                >
                  {tr(KASPI_TEXT.qr.modePay, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('transfer')}
                  className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold ${
                    mode === 'transfer'
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                      : 'text-[#6B7280] dark:text-slate-400'
                  }`}
                >
                  {tr(KASPI_TEXT.qr.modeTransfer, language)}
                </button>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                    {tr(QR_COPY.qrOrDetailsLabel, language)} *
                  </label>
                  <input
                    type="text"
                    value={qrTarget}
                    onChange={(e) => {
                      setQrTarget(e.target.value);
                      setError('');
                    }}
                    placeholder="PAYGO-QR-MERCHANT-102 / +7 701 000 0000"
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono focus:outline-none focus:border-[#2563EB]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                    {tr(KASPI_TEXT.common.amount, language)} ({currency}) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={amount}
                    onChange={(e) => {
                      setAmount(e.target.value);
                      setError('');
                    }}
                    placeholder="5000"
                    className="w-full min-h-[48px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-lg font-mono font-bold tabular-nums focus:outline-none focus:border-[#2563EB]"
                    required
                  />
                  <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {[1000, 2500, 5000, 10000].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setAmount(String(val));
                          setError('');
                        }}
                        className="min-h-[34px] rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-mono font-bold tabular-nums"
                      >
                        {val.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                      {tr(KASPI_TEXT.common.yourName, language)} *
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setError('');
                      }}
                      className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#2563EB]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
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

                <button
                  type="submit"
                  className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {tr(mode === 'pay' ? QR_COPY.payAction : QR_COPY.transferAction, language)}
                  </span>
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* SHARE MY QR MODAL */}
      {shareSheetOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(QR_COPY.shareQrBtn, language)}
        >
          <div className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(QR_COPY.shareQrBtn, language)}
              </h3>
              <button
                type="button"
                onClick={() => setShareSheetOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-xs font-mono text-[#6B7280] dark:text-slate-300 break-all">
              {myQrPayload}
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(myQrPayload);
                    setCopiedMyQr(true);
                    setTimeout(() => setCopiedMyQr(false), 1800);
                  } catch {
                    setCopiedMyQr(false);
                  }
                }}
                className="w-full min-h-[46px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
              >
                {copiedMyQr ? (
                  <Check className="w-4 h-4 text-white" />
                ) : (
                  <Copy className="w-4 h-4 text-white" />
                )}
                <span>{tr(copiedMyQr ? QR_COPY.copied : QR_COPY.copyLink, language)}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
