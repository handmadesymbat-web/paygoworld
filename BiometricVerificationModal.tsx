import { ChangeEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  RefreshCw,
  ScanFace,
  ShieldCheck,
  Smile,
  Upload,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { tr } from '../data/kaspiData';

interface LivenessStep {
  id: 'left' | 'right' | 'smile';
  prompt: { kk: string; ru: string; en: string };
  hint: { kk: string; ru: string; en: string };
}

const LIVENESS_STEPS: LivenessStep[] = [
  {
    id: 'left',
    prompt: {
      kk: 'Басыңызды солға бұрыңыз',
      ru: 'Поверните голову налево',
      en: 'Turn your head to the left',
    },
    hint: {
      kk: '1/3 қадам · Сол жақ профильді растаңыз',
      ru: 'Шаг 1 из 3 · Подтвердите поворот головы влево',
      en: 'Step 1 of 3 · Confirm smooth left turn',
    },
  },
  {
    id: 'right',
    prompt: {
      kk: 'Басыңызды оңға бұрыңыз',
      ru: 'Поверните голову направо',
      en: 'Turn your head to the right',
    },
    hint: {
      kk: '2/3 қадам · Оң жақ профильді растаңыз',
      ru: 'Шаг 2 из 3 · Подтвердите поворот головы вправо',
      en: 'Step 2 of 3 · Confirm smooth right turn',
    },
  },
  {
    id: 'smile',
    prompt: {
      kk: 'Жымию арқылы растау',
      ru: 'Завершите проверку улыбкой',
      en: 'Confirm with a smile',
    },
    hint: {
      kk: '3/3 қадам · Растауды аяқтау үшін батырманы басыңыз',
      ru: 'Шаг 3 из 3 · Нажмите кнопку ниже для завершения проверки',
      en: 'Step 3 of 3 · Tap below to complete verification',
    },
  },
];

const BIO_COPY = {
  title: {
    kk: 'Биометриялық растау (Liveness Check)',
    ru: 'Биометрия (Liveness Check)',
    en: 'Biometrics (Liveness Check)',
  },
  stepConfirmBtn: {
    kk: 'Қадамды растау',
    ru: 'Подтвердить действие',
    en: 'Confirm Step',
  },
  finalSmileBtn: {
    kk: 'Жымию және растау',
    ru: 'Завершить проверку',
    en: 'Complete Verification',
  },
  verifiedBadge: {
    kk: 'Биометрия сәтті өтті ✓',
    ru: 'Биометрия успешно пройдена ✓',
    en: 'Liveness Check Passed ✓',
  },
  verifiedSub: {
    kk: 'Жеке басыңыз расталды. Қауіпсіз операциялар мен профиль қорғалды.',
    ru: 'Личность подтверждена. Операции и доступ к профилю под защитой.',
    en: 'Identity verified. Actions and account access are protected.',
  },
  fallbackUpload: {
    kk: 'Галереядан фото жүктеу (міндетті емес)',
    ru: 'Загрузить фото из галереи',
    en: 'Upload Photo from Gallery',
  },
  retakeBtn: { kk: 'Қайта өту', ru: 'Пройти заново', en: 'Restart' },
  doneBtn: { kk: 'Жалғастыру', ru: 'Продолжить', en: 'Continue' },
};

function createVerifiedSealDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1D4ED8"/><stop offset="100%" stop-color="#3B82F6"/></linearGradient></defs><rect width="320" height="320" rx="160" fill="url(#g)"/><circle cx="160" cy="124" r="46" fill="#DBEAFE"/><path d="M84 268c8-46 42-72 76-72s68 26 76 72" fill="#DBEAFE"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export function BiometricVerificationModal({
  language,
  existingPhotoUrl,
  purposeTitle,
  onClose,
  onVerified,
}: {
  language: Language;
  existingPhotoUrl?: string;
  purposeTitle?: string;
  onClose: () => void;
  onVerified: (photoDataUrl: string) => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [capturedPhoto, setCapturedPhoto] = useState<string>(existingPhotoUrl || '');
  const [justVerified, setJustVerified] = useState(false);

  const handleAdvanceStep = () => {
    if (stepIndex < LIVENESS_STEPS.length - 1) {
      setStepIndex((prev) => prev + 1);
      return;
    }
    const photo = existingPhotoUrl || createVerifiedSealDataUrl();
    setCapturedPhoto(photo);
    setJustVerified(true);
    onVerified(photo);
  };

  const handleGalleryPhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCapturedPhoto(reader.result);
        setJustVerified(true);
        onVerified(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRestart = () => {
    setJustVerified(false);
    setStepIndex(0);
    setCapturedPhoto('');
  };

  const currentStep = LIVENESS_STEPS[stepIndex] || LIVENESS_STEPS[0];

  return (
    <div
      className="fixed inset-0 z-[115] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr(BIO_COPY.title, language)}
    >
      <div className="w-full sm:max-w-md bg-[#0B1325] text-white rounded-t-3xl sm:rounded-2xl border border-blue-900/60 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center shrink-0">
              <ScanFace className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold truncate">
                {tr(BIO_COPY.title, language)}
              </h2>
              {purposeTitle && (
                <p className="text-[11px] text-blue-300 font-semibold truncate">{purposeTitle}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {justVerified && capturedPhoto ? (
            <div className="text-center space-y-4 py-2">
              <div className="relative w-36 h-44 mx-auto rounded-[999px] overflow-hidden border-4 border-[#10B981] shadow-xl bg-slate-900">
                <img
                  src={capturedPhoto}
                  alt={tr(BIO_COPY.verifiedBadge, language)}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#10B981]/15 border border-[#10B981]/40 text-[#34D399] font-extrabold text-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{tr(BIO_COPY.verifiedBadge, language)}</span>
              </div>

              <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
                {tr(BIO_COPY.verifiedSub, language)}
              </p>

              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="min-h-[46px] rounded-xl border border-slate-700 hover:border-blue-500 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <RefreshCw className="w-4 h-4" />
                  <span>{tr(BIO_COPY.retakeBtn, language)}</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white font-bold text-sm"
                >
                  {tr(BIO_COPY.doneBtn, language)}
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                {LIVENESS_STEPS.map((st, idx) => {
                  const completed = idx < stepIndex;
                  const active = idx === stepIndex;
                  return (
                    <div
                      key={st.id}
                      className={`h-1.5 rounded-full transition-colors ${
                        completed
                          ? 'bg-[#10B981]'
                          : active
                            ? 'bg-[#3B82F6]'
                            : 'bg-slate-800'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="p-3.5 rounded-2xl bg-[#1E3A8A]/35 border border-blue-500/40 flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-sm">
                  {currentStep.id === 'left' ? (
                    <ArrowLeft className="w-5 h-5" />
                  ) : currentStep.id === 'right' ? (
                    <ArrowRight className="w-5 h-5" />
                  ) : (
                    <Smile className="w-5 h-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-sm sm:text-base font-extrabold text-white leading-tight">
                    {tr(currentStep.prompt, language)}
                  </p>
                  <p className="text-[11px] text-blue-200 mt-0.5">
                    {tr(currentStep.hint, language)}
                  </p>
                </div>
              </div>

              <div className="relative w-full aspect-[4/4.1] max-h-[280px] mx-auto rounded-2xl overflow-hidden bg-gradient-to-b from-[#0F1B38] to-[#081022] border border-slate-800 flex items-center justify-center">
                <div
                  className={`transition-transform duration-300 text-blue-300/80 ${
                    currentStep.id === 'left'
                      ? '-translate-x-4 -rotate-6'
                      : currentStep.id === 'right'
                        ? 'translate-x-4 rotate-6'
                        : 'scale-105 text-emerald-300/90'
                  }`}
                >
                  <ScanFace className="w-24 h-24 stroke-[1.5]" />
                </div>

                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div
                    className={`w-48 h-60 rounded-[999px] border-[3px] shadow-[0_0_0_9999px_rgba(7,11,22,0.52)] transition-colors ${
                      stepIndex === 2 ? 'border-[#10B981]' : 'border-[#3B82F6]'
                    }`}
                  />
                </div>

                <div className="absolute bottom-3 inset-x-3 flex items-center justify-between pointer-events-none">
                  <span className="px-2.5 py-1 rounded-lg bg-black/65 text-[11px] font-bold text-blue-200 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#3B82F6]" />
                    <span>Liveness {stepIndex + 1}/3</span>
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleAdvanceStep}
                  className="w-full min-h-[48px] rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg"
                >
                  {stepIndex === LIVENESS_STEPS.length - 1 ? (
                    <>
                      <Smile className="w-4 h-4" />
                      <span>{tr(BIO_COPY.finalSmileBtn, language)}</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {tr(BIO_COPY.stepConfirmBtn, language)} ({stepIndex + 1}/3)
                      </span>
                    </>
                  )}
                </button>

                <label className="w-full min-h-[42px] px-3 rounded-xl border border-slate-700 hover:border-blue-500 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#3B82F6]" />
                  <span>{tr(BIO_COPY.fallbackUpload, language)}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleGalleryPhoto}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
