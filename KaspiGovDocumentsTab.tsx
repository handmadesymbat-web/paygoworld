import { FormEvent, useEffect, useState } from 'react';
import {
  Baby,
  CarFront,
  Check,
  Copy,
  CreditCard,
  Edit3,
  HeartHandshake,
  IdCard,
  QrCode,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Language, UserProfile } from '../types';
import { GOV_DOCUMENTS, GovDocTypeId, GovDocumentTemplate } from '../data/govData';
import { tr } from '../data/kaspiData';

export interface StoredGovDocValues {
  holderName: string;
  iin: string;
  docNumber: string;
  validUntil: string;
  extraValue?: string;
}

const STORAGE_DOCS_KEY = 'paygo_gov_documents_v1';

function loadStoredDocs(): Partial<Record<GovDocTypeId, StoredGovDocValues>> {
  try {
    const raw = localStorage.getItem(STORAGE_DOCS_KEY);
    return raw ? (JSON.parse(raw) as Partial<Record<GovDocTypeId, StoredGovDocValues>>) : {};
  } catch {
    return {};
  }
}

export function GovDocIcon({ docId, className = 'w-5 h-5' }: { docId: GovDocTypeId; className?: string }) {
  switch (docId) {
    case 'national_id':
      return <IdCard className={className} />;
    case 'passport':
      return <CreditCard className={className} />;
    case 'driver_license':
      return <ShieldCheck className={className} />;
    case 'tech_passport':
      return <CarFront className={className} />;
    case 'birth_cert':
      return <Baby className={className} />;
    case 'marriage_cert':
      return <HeartHandshake className={className} />;
  }
}

function DocQrSvg({ seed, size = 180 }: { seed: string; size?: number }) {
  const cells = 21;
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const isFinder = (r: number, c: number) => {
    const inTopLeft = r < 7 && c < 7;
    const inTopRight = r < 7 && c >= cells - 7;
    const inBottomLeft = r >= cells - 7 && c < 7;
    return inTopLeft || inTopRight || inBottomLeft;
  };

  const finderFilled = (r: number, c: number) => {
    const lr = r < 7 ? r : r - (cells - 7);
    const lc = c < 7 ? c : c - (cells - 7);
    if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
    if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
    return false;
  };

  const rects: { x: number; y: number }[] = [];
  for (let r = 0; r < cells; r++) {
    for (let c = 0; c < cells; c++) {
      let fill = false;
      if (isFinder(r, c)) {
        fill = finderFilled(r, c);
      } else {
        const bitSeed = (hash ^ (r * 31 + c * 17)) >>> 0;
        fill = (bitSeed % 11) < 5;
      }
      if (fill) {
        rects.push({ x: c, y: r });
      }
    }
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${cells} ${cells}`}
      className="rounded-xl bg-white p-2.5 border border-[#E5E7EB]"
      aria-label="Digital Document QR Code"
    >
      <rect width={cells} height={cells} fill="#ffffff" />
      {rects.map((pt, idx) => (
        <rect key={idx} x={pt.x} y={pt.y} width={0.92} height={0.92} rx={0.14} fill="#111827" />
      ))}
    </svg>
  );
}

const DOC_TEXT = {
  heading: {
    kk: 'Цифрлық құжаттар',
    ru: 'Цифровые документы',
    en: 'Digital Documents',
  },
  sub: {
    kk: 'QR-код және кіру коды арқылы расталған мемлекеттік құжаттар',
    ru: 'Официальные документы с QR-кодом и кодом доступа eGov',
    en: 'Verified digital documents with QR & presentation access code',
  },
  presentBtn: {
    kk: 'Құжатты көрсету',
    ru: 'Предъявить документ',
    en: 'Present Document',
  },
  qrTab: {
    kk: 'QR-код',
    ru: 'QR-код',
    en: 'QR Code',
  },
  detailsTab: {
    kk: 'Деректемелер',
    ru: 'Реквизиты',
    en: 'Requisites',
  },
  editTab: {
    kk: 'Өзгерту',
    ru: 'Изменить',
    en: 'Edit',
  },
  holderLabel: {
    kk: 'Иесінің ТАӘ',
    ru: 'ФИО владельца',
    en: 'Holder Full Name',
  },
  iinLabel: {
    kk: 'ЖСН',
    ru: 'ИИН',
    en: 'IIN',
  },
  docNumLabel: {
    kk: 'Құжат нөмірі',
    ru: 'Номер документа',
    en: 'Document Number',
  },
  validLabel: {
    kk: 'Жарамдылық мерзімі',
    ru: 'Срок действия',
    en: 'Valid Until',
  },
  issuerLabel: {
    kk: 'Берген орган',
    ru: 'Орган выдачи',
    en: 'Issuing Authority',
  },
  accessCodeLabel: {
    kk: 'Құжатқа кіру коды',
    ru: 'Код доступа для предъявления',
    en: 'Presentation Access Code',
  },
  refreshCode: {
    kk: 'Кодты жаңарту',
    ru: 'Обновить код',
    en: 'Refresh Code',
  },
  copyLabel: {
    kk: 'Көшіру',
    ru: 'Копировать',
    en: 'Copy',
  },
  copiedLabel: {
    kk: 'Көшірілді',
    ru: 'Скопировано',
    en: 'Copied',
  },
  shareRequisites: {
    kk: 'Реквизиттерді көшіру',
    ru: 'Скопировать реквизиты',
    en: 'Copy Requisites',
  },
  saveBtn: {
    kk: 'Деректерді сақтау',
    ru: 'Сохранить реквизиты',
    en: 'Save Requisites',
  },
};

function generateAccessCode() {
  const part1 = Math.floor(100 + Math.random() * 900);
  const part2 = Math.floor(100 + Math.random() * 900);
  return `${part1} ${part2}`;
}

export function KaspiGovDocumentsTab({
  language,
  user,
}: {
  language: Language;
  user: UserProfile | null;
}) {
  const [storedDocs, setStoredDocs] = useState<Partial<Record<GovDocTypeId, StoredGovDocValues>>>(() =>
    loadStoredDocs()
  );
  const [activeDoc, setActiveDoc] = useState<GovDocumentTemplate | null>(null);
  const [modalMode, setModalMode] = useState<'qr' | 'details' | 'edit'>('qr');
  const [accessCode, setAccessCode] = useState(() => generateAccessCode());
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Edit form fields
  const [editName, setEditName] = useState('');
  const [editIin, setEditIin] = useState('');
  const [editNumber, setEditNumber] = useState('');
  const [editValid, setEditValid] = useState('');
  const [editExtra, setEditExtra] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DOCS_KEY, JSON.stringify(storedDocs));
    } catch {
      // ignore storage quota errors
    }
  }, [storedDocs]);

  const getDocValues = (doc: GovDocumentTemplate): StoredGovDocValues => {
    const saved = storedDocs[doc.id];
    return {
      holderName: saved?.holderName || user?.name || (language === 'en' ? 'PAYGO Citizen' : 'Азамат / Гражданин РК'),
      iin: saved?.iin || user?.iin || '950412300841',
      docNumber: saved?.docNumber || doc.defaultNumber,
      validUntil: saved?.validUntil || doc.defaultValidUntil,
      extraValue: saved?.extraValue ?? doc.defaultExtraValue,
    };
  };

  const openDocumentModal = (doc: GovDocumentTemplate, initialMode: 'qr' | 'details' = 'qr') => {
    const vals = getDocValues(doc);
    setEditName(vals.holderName);
    setEditIin(vals.iin);
    setEditNumber(vals.docNumber);
    setEditValid(vals.validUntil);
    setEditExtra(vals.extraValue || '');
    setAccessCode(generateAccessCode());
    setModalMode(initialMode);
    setActiveDoc(doc);
  };

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const handleSaveDocEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!activeDoc) return;
    setStoredDocs((prev) => ({
      ...prev,
      [activeDoc.id]: {
        holderName: editName.trim() || user?.name || 'Гражданин РК',
        iin: editIin.replace(/\D/g, '').slice(0, 12) || '950412300841',
        docNumber: editNumber.trim() || activeDoc.defaultNumber,
        validUntil: editValid.trim() || activeDoc.defaultValidUntil,
        extraValue: editExtra.trim(),
      },
    }));
    setModalMode('details');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(DOC_TEXT.heading, language)}
          </h2>
          <p className="text-xs sm:text-sm text-[#6B7280] dark:text-slate-400">
            {tr(DOC_TEXT.sub, language)}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {GOV_DOCUMENTS.map((doc) => {
          const values = getDocValues(doc);
          return (
            <div
              key={doc.id}
              className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <button
                type="button"
                onClick={() => openDocumentModal(doc, 'qr')}
                className="text-left w-full group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
              >
                <div className={`p-4 bg-gradient-to-br ${doc.accentGradient} text-white flex items-start justify-between gap-3`}>
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-xs flex items-center justify-center shrink-0">
                      <GovDocIcon docId={doc.id} className="w-5 h-5 text-white" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-base font-extrabold leading-snug truncate">{tr(doc.title, language)}</h3>
                      <p className="text-xs text-white/80 line-clamp-1 mt-0.5">{tr(doc.subtitle, language)}</p>
                    </div>
                  </div>
                  <QrCode className="w-5 h-5 text-white/85 shrink-0 group-hover:scale-110 transition-transform" />
                </div>

                <div className="p-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280] dark:text-slate-400">{tr(DOC_TEXT.holderLabel, language)}</span>
                    <span className="font-bold text-[#1A1A1A] dark:text-slate-100 truncate">{values.holderName}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B7280] dark:text-slate-400">{tr(DOC_TEXT.docNumLabel, language)}</span>
                    <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                      {values.docNumber}
                    </span>
                  </div>
                  {doc.extraFieldLabel && values.extraValue && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#6B7280] dark:text-slate-400">{tr(doc.extraFieldLabel, language)}</span>
                      <span className="font-semibold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {values.extraValue}
                      </span>
                    </div>
                  )}
                </div>
              </button>

              <div className="px-4 pb-4 pt-1 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openDocumentModal(doc, 'qr')}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors active:scale-[0.99]"
                >
                  <QrCode className="w-4 h-4 shrink-0" />
                  <span className="whitespace-nowrap">{tr(DOC_TEXT.presentBtn, language)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => openDocumentModal(doc, 'details')}
                  className="min-h-[44px] px-3.5 rounded-xl bg-[#F3F4F6] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 font-semibold text-xs whitespace-nowrap transition-colors"
                >
                  {tr(DOC_TEXT.detailsTab, language)}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Digital Document Presentation Modal */}
      {activeDoc && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveDoc(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className={`p-5 bg-gradient-to-br ${activeDoc.accentGradient} text-white flex items-center justify-between gap-3 shrink-0`}>
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                  <GovDocIcon docId={activeDoc.id} className="w-5 h-5 text-white" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold truncate">{tr(activeDoc.title, language)}</h3>
                  <p className="text-xs text-white/80 truncate">{tr(activeDoc.issuer, language)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveDoc(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white shrink-0"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Segmented switch */}
            <div className="px-5 pt-4 shrink-0">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F3F4F6] dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setModalMode('qr')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    modalMode === 'qr'
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                      : 'text-[#6B7280] dark:text-slate-400'
                  }`}
                >
                  {tr(DOC_TEXT.qrTab, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setModalMode('details')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    modalMode === 'details'
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                      : 'text-[#6B7280] dark:text-slate-400'
                  }`}
                >
                  {tr(DOC_TEXT.detailsTab, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setModalMode('edit')}
                  className={`min-h-[40px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap flex items-center justify-center gap-1 ${
                    modalMode === 'edit'
                      ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                      : 'text-[#6B7280] dark:text-slate-400'
                  }`}
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{tr(DOC_TEXT.editTab, language)}</span>
                </button>
              </div>
            </div>

            {/* Modal body */}
            <div className="p-5 overflow-y-auto space-y-4">
              {modalMode === 'qr' && (() => {
                const vals = getDocValues(activeDoc);
                const qrSeed = `PAYGO-EGOV|${activeDoc.id}|${vals.iin}|${vals.docNumber}|${accessCode}`;
                const shareText = `${tr(activeDoc.title, language)}\n${tr(DOC_TEXT.holderLabel, language)}: ${vals.holderName}\n${tr(DOC_TEXT.iinLabel, language)}: ${vals.iin}\n${tr(DOC_TEXT.docNumLabel, language)}: ${vals.docNumber}\n${tr(DOC_TEXT.validLabel, language)}: ${vals.validUntil}\nКод проверки: ${accessCode}`;

                return (
                  <div className="flex flex-col items-center text-center space-y-4">
                    <DocQrSvg seed={qrSeed} size={196} />

                    <div className="w-full rounded-2xl bg-[#F5F5F7] dark:bg-slate-800/80 p-3.5 space-y-2">
                      <p className="text-xs font-medium text-[#6B7280] dark:text-slate-400">
                        {tr(DOC_TEXT.accessCodeLabel, language)}
                      </p>
                      <div className="flex items-center justify-center gap-3">
                        <span className="font-mono text-2xl font-extrabold tracking-widest text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                          {accessCode}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(accessCode.replace(/\s+/g, ''), 'code')}
                          className="min-h-[36px] px-2.5 rounded-lg bg-white dark:bg-slate-700 text-xs font-bold text-[#1A1A1A] dark:text-slate-100 border border-[#E5E7EB] dark:border-slate-600 flex items-center gap-1"
                        >
                          {copiedKey === 'code' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === 'code' ? tr(DOC_TEXT.copiedLabel, language) : tr(DOC_TEXT.copyLabel, language)}</span>
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAccessCode(generateAccessCode())}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline pt-1"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{tr(DOC_TEXT.refreshCode, language)}</span>
                      </button>
                    </div>

                    <div className="w-full flex items-center justify-between text-xs text-[#6B7280] dark:text-slate-400 px-1">
                      <span>{vals.holderName}</span>
                      <span className="font-mono tabular-nums">{vals.iin}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(shareText, 'doc-share')}
                      className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors"
                    >
                      {copiedKey === 'doc-share' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      <span>
                        {copiedKey === 'doc-share' ? tr(DOC_TEXT.copiedLabel, language) : tr(DOC_TEXT.shareRequisites, language)}
                      </span>
                    </button>
                  </div>
                );
              })()}

              {modalMode === 'details' && (() => {
                const vals = getDocValues(activeDoc);
                const rows = [
                  { key: 'name', label: tr(DOC_TEXT.holderLabel, language), value: vals.holderName },
                  { key: 'iin', label: tr(DOC_TEXT.iinLabel, language), value: vals.iin, mono: true },
                  { key: 'num', label: tr(DOC_TEXT.docNumLabel, language), value: vals.docNumber, mono: true },
                  { key: 'valid', label: tr(DOC_TEXT.validLabel, language), value: vals.validUntil, mono: true },
                  { key: 'issuer', label: tr(DOC_TEXT.issuerLabel, language), value: tr(activeDoc.issuer, language) },
                  ...(activeDoc.extraFieldLabel && vals.extraValue
                    ? [{ key: 'extra', label: tr(activeDoc.extraFieldLabel, language), value: vals.extraValue }]
                    : []),
                ];

                return (
                  <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                    {rows.map((r) => (
                      <div key={r.key} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#6B7280] dark:text-slate-400">{r.label}</p>
                          <p className={`text-sm font-bold text-[#1A1A1A] dark:text-slate-100 mt-0.5 truncate ${r.mono ? 'font-mono tabular-nums' : ''}`}>
                            {r.value}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCopy(r.value, r.key)}
                          className="min-h-[38px] px-3 rounded-xl bg-[#F3F4F6] dark:bg-slate-800 text-xs font-bold text-[#1A1A1A] dark:text-slate-200 flex items-center gap-1 shrink-0"
                        >
                          {copiedKey === r.key ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedKey === r.key ? tr(DOC_TEXT.copiedLabel, language) : tr(DOC_TEXT.copyLabel, language)}</span>
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {modalMode === 'edit' && (
                <form onSubmit={handleSaveDocEdit} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(DOC_TEXT.holderLabel, language)}
                    </label>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                      required
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(DOC_TEXT.iinLabel, language)}
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={editIin}
                        onChange={(e) => setEditIin(e.target.value.replace(/\D/g, ''))}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono tabular-nums"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(DOC_TEXT.docNumLabel, language)}
                      </label>
                      <input
                        type="text"
                        value={editNumber}
                        onChange={(e) => setEditNumber(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
                        required
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                      {tr(DOC_TEXT.validLabel, language)}
                    </label>
                    <input
                      type="text"
                      value={editValid}
                      onChange={(e) => setEditValid(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
                    />
                  </div>
                  {activeDoc.extraFieldLabel && (
                    <div>
                      <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1">
                        {tr(activeDoc.extraFieldLabel, language)}
                      </label>
                      <input
                        type="text"
                        value={editExtra}
                        onChange={(e) => setEditExtra(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                      />
                    </div>
                  )}
                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm transition-colors"
                  >
                    {tr(DOC_TEXT.saveBtn, language)}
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
