import { useEffect, useState } from 'react';
import { AlertCircle, Delete, Lock, ScanFace, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { Language } from '../types';

export type PinPromptTarget = 'bank' | 'profile';

interface PinLockScreenProps {
  target: PinPromptTarget;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  expectedPin: string;
  userName?: string;
  biometryEnabled: boolean;
  onUnlock: () => void;
  onTriggerBiometric: () => void;
  onClose: () => void;
}

const PIN_COPY = {
  bankTitle: {
    kk: '«Менің Банкім» бөліміне кіру',
    ru: 'Доступ к «Мой Банк»',
    en: 'Access to «My Bank»',
  },
  profileTitle: {
    kk: '«Профиль және Баптаулар» бөліміне кіру',
    ru: 'Доступ к «Профиль и Настройки»',
    en: 'Access to «Profile & Settings»',
  },
  enterPin: {
    kk: 'Қауіпсіздік кодын енгізіңіз',
    ru: 'Введите код безопасности',
    en: 'Enter Security PIN',
  },
  pinHint: {
    kk: 'Әдепкі код:',
    ru: 'Код по умолчанию:',
    en: 'Default PIN:',
  },
  wrongPin: {
    kk: 'Қате код! Қалған мүмкіндік:',
    ru: 'Неверный код! Осталось попыток:',
    en: 'Incorrect PIN! Remaining attempts:',
  },
  lockedOut: {
    kk: 'Қауіпсіздік үшін 5 минутқа бұғатталды!',
    ru: 'Заблокировано на 5 минут в целях безопасности!',
    en: 'Locked for 5 minutes for security!',
  },
  faceId: {
    kk: 'Face ID / Биометрия',
    ru: 'Face ID / Биометрия',
    en: 'Face ID / Biometrics',
  },
  protected: {
    kk: 'Қорғалған бөлім · PAYGOWORLD',
    ru: 'Защищённый раздел · PAYGOWORLD',
    en: 'Protected Section · PAYGOWORLD',
  },
};

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 5 * 60 * 1000;

export function PinLockScreen({
  target,
  language,
  onLanguageChange,
  expectedPin,
  userName,
  biometryEnabled,
  onUnlock,
  onTriggerBiometric,
  onClose,
}: PinLockScreenProps) {
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState<number>(() => {
    const raw = Number(localStorage.getItem('pg_pin_attempts') || '0');
    return Number.isFinite(raw) ? raw : 0;
  });
  const [lockUntil, setLockUntil] = useState<number>(() => {
    const raw = Number(localStorage.getItem('pg_pin_lock_until') || '0');
    return Number.isFinite(raw) ? raw : 0;
  });
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [notice, setNotice] = useState('');

  const isLockedOut = lockUntil > nowMs;

  useEffect(() => {
    if (!isLockedOut) return;
    const interval = setInterval(() => {
      const t = Date.now();
      setNowMs(t);
      if (t >= lockUntil) {
        setFailedAttempts(0);
        setLockUntil(0);
        localStorage.removeItem('pg_pin_attempts');
        localStorage.removeItem('pg_pin_lock_until');
        setNotice('');
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isLockedOut, lockUntil]);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const handleDigit = (digit: string) => {
    if (lockUntil > Date.now()) {
      showNotice(PIN_COPY.lockedOut[language]);
      return;
    }
    if (pinInput.length >= 4 || pinError) return;
    const next = pinInput + digit;
    setPinInput(next);

    if (next.length === 4) {
      if (next === expectedPin) {
        setFailedAttempts(0);
        setLockUntil(0);
        localStorage.removeItem('pg_pin_attempts');
        localStorage.removeItem('pg_pin_lock_until');
        setTimeout(() => {
          setPinInput('');
          onUnlock();
        }, 100);
      } else {
        const nextAttempts = failedAttempts + 1;
        setFailedAttempts(nextAttempts);
        localStorage.setItem('pg_pin_attempts', String(nextAttempts));
        setPinError(true);

        if (nextAttempts >= MAX_ATTEMPTS) {
          const until = Date.now() + LOCKOUT_MS;
          setLockUntil(until);
          setNowMs(Date.now());
          localStorage.setItem('pg_pin_lock_until', String(until));
          showNotice(PIN_COPY.lockedOut[language]);
        } else {
          const remaining = MAX_ATTEMPTS - nextAttempts;
          showNotice(`${PIN_COPY.wrongPin[language]} ${remaining}`);
        }

        setTimeout(() => {
          setPinInput('');
          setPinError(false);
        }, 500);
      }
    }
  };

  const handleBackspace = () => {
    if (pinError) return;
    setPinInput((prev) => prev.slice(0, -1));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const remainingSeconds = Math.max(0, Math.ceil((lockUntil - nowMs) / 1000));
  const lockMinutes = Math.floor(remainingSeconds / 60);
  const lockSeconds = String(remainingSeconds % 60).padStart(2, '0');
  const sectionTitle = target === 'bank' ? PIN_COPY.bankTitle[language] : PIN_COPY.profileTitle[language];

  return (
    <div
      className="fixed inset-0 z-[105] h-[100dvh] bg-[#070E20]/98 backdrop-blur-md text-white flex flex-col justify-between py-4 px-5 sm:py-6 sm:px-6 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={sectionTitle}
    >
      {/* Subtle Ambient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-28 -left-24 w-80 h-80 rounded-full bg-[#2563EB]/20 blur-3xl" />
        <div className="absolute -bottom-28 -right-24 w-80 h-80 rounded-full bg-[#3B82F6]/15 blur-3xl" />
      </div>

      {/* Toast Notification for Wrong PIN / Lockout */}
      {notice && (
        <div
          role="alert"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-red-600/95 border border-red-400 text-white text-xs font-bold shadow-xl flex items-center gap-2 whitespace-nowrap"
        >
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Top Row: Security badge + Language Switcher + Close Button */}
      <div className="relative z-10 w-full max-w-md mx-auto flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-slate-400 font-semibold truncate">
          <ShieldCheck className="w-4 h-4 text-[#60A5FA] shrink-0" />
          <span className="truncate">{PIN_COPY.protected[language]}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-900/90 border border-slate-800 shrink-0">
            {(['kk', 'ru', 'en'] as const).map((lang) => (
              <button
                key={lang}
                type="button"
                onClick={() => onLanguageChange(lang)}
                className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                  language === lang
                    ? 'bg-[#2563EB] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang === 'kk' ? 'KZ' : lang.toUpperCase()}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Header + PIN Dots */}
      <div className="relative z-10 w-full max-w-sm mx-auto flex flex-col items-center text-center shrink-0">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] flex items-center justify-center mb-2.5 shadow-lg shadow-blue-600/35">
          {isLockedOut ? (
            <ShieldAlert className="w-6 h-6 text-red-200" />
          ) : (
            <Lock className="w-6 h-6 text-white" />
          )}
        </div>

        <h2 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">{sectionTitle}</h2>
        {userName && (
          <p className="text-xs sm:text-sm font-semibold text-blue-300 mt-0.5">{userName}</p>
        )}
        <p className="text-slate-400 text-xs mt-1.5">
          {isLockedOut ? (
            <span className="text-red-400 font-bold tabular-nums">
              {PIN_COPY.lockedOut[language]} ({lockMinutes}:{lockSeconds})
            </span>
          ) : pinError ? (
            <span className="text-red-400 font-semibold">
              {PIN_COPY.wrongPin[language]} {Math.max(0, MAX_ATTEMPTS - failedAttempts)}
            </span>
          ) : (
            PIN_COPY.enterPin[language]
          )}
        </p>

        {/* 4 PIN Indicators */}
        <div className="flex items-center gap-3.5 my-3.5" aria-label="PIN progress">
          {[0, 1, 2, 3].map((i) => {
            const filled = i < pinInput.length;
            return (
              <span
                key={i}
                className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-150 ${
                  pinError
                    ? 'bg-red-500 border-red-400 scale-125'
                    : filled
                      ? 'bg-[#3B82F6] border-[#60A5FA] scale-110 shadow-[0_0_10px_rgba(59,130,246,0.75)]'
                      : 'bg-transparent border-slate-600'
                }`}
              />
            );
          })}
        </div>

        <p className="text-[11px] font-mono text-slate-400">
          {expectedPin === '1234' ? `${PIN_COPY.pinHint[language]} 1234` : ''}
        </p>
      </div>

      {/* Numeric Keypad — Guaranteed to fit 100dvh with 0 & Delete visible */}
      <div className="relative z-10 w-full max-w-[272px] mx-auto shrink-0">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
            <button
              key={digit}
              type="button"
              disabled={isLockedOut}
              onClick={() => handleDigit(digit)}
              className="h-13 sm:h-14 rounded-2xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 disabled:opacity-40 border border-slate-800 text-xl font-mono font-bold text-white flex items-center justify-center transition-all cursor-pointer select-none"
            >
              {digit}
            </button>
          ))}

          {/* Bottom-left: Face ID */}
          <button
            type="button"
            onClick={() => {
              if (biometryEnabled) {
                onTriggerBiometric();
              } else {
                showNotice(
                  language === 'kk'
                    ? 'Face ID баптауларда өшірулі'
                    : language === 'ru'
                      ? 'Face ID отключён в настройках'
                      : 'Face ID is disabled in settings'
                );
              }
            }}
            aria-label={PIN_COPY.faceId[language]}
            title={PIN_COPY.faceId[language]}
            className={`h-13 sm:h-14 rounded-2xl border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
              biometryEnabled
                ? 'bg-[#2563EB]/15 hover:bg-[#2563EB]/25 border-[#2563EB]/35 text-[#60A5FA]'
                : 'bg-slate-900/50 border-slate-800/60 text-slate-500'
            }`}
          >
            <ScanFace className="w-6 h-6" />
          </button>

          <button
            type="button"
            disabled={isLockedOut}
            onClick={() => handleDigit('0')}
            className="h-13 sm:h-14 rounded-2xl bg-slate-900/90 hover:bg-slate-800 active:scale-95 disabled:opacity-40 border border-slate-800 text-xl font-mono font-bold text-white flex items-center justify-center transition-all cursor-pointer select-none"
          >
            0
          </button>

          <button
            type="button"
            disabled={isLockedOut}
            onClick={handleBackspace}
            aria-label="Delete"
            className="h-13 sm:h-14 rounded-2xl bg-slate-900/60 hover:bg-slate-800 active:scale-95 disabled:opacity-40 border border-slate-800/70 text-slate-300 flex items-center justify-center transition-all cursor-pointer"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Footer note */}
      <div className="relative z-10 text-center text-[11px] text-slate-500 shrink-0">
        ONE APP · ONE WORLD
      </div>
    </div>
  );
}
