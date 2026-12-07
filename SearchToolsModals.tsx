import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  CheckCircle2,
  ChevronRight,
  ImagePlus,
  Mic,
  MicOff,
  Search,
  ShoppingBag,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import { ActiveModule, Currency, Language } from '../types';
import { MARKETPLACE_PRODUCTS, tr } from '../data/kaspiData';
import { MEDICINE_PRODUCTS, PHARMACY_TEXT } from '../data/pharmacyData';
import { convertFromKzt, formatMoney } from '../utils/currency';

type VoiceLangCode = 'kk-KZ' | 'ru-RU' | 'en-US';

const VOICE_LANG_MAP: Record<Language, VoiceLangCode> = {
  kk: 'kk-KZ',
  ru: 'ru-RU',
  en: 'en-US',
};

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechRecognitionResultEventLike {
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      0: { transcript: string };
    };
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

const VOICE_COPY = {
  title: { kk: 'Дауыспен іздеу', ru: 'Голосовой поиск', en: 'Voice Search' },
  speakBtn: { kk: 'Сөйлеңіз...', ru: 'Говорите...', en: 'Speak...' },
  listeningBtn: { kk: 'Тыңдап тұрмын...', ru: 'Слушаю... Нажмите стоп', en: 'Listening... Tap to stop' },
  readyHeadline: {
    kk: 'Қажетті қызметті немесе тауарды дауыстап айтыңыз',
    ru: 'Нажмите «Говорите...» и произнесите запрос',
    en: 'Tap "Speak..." and say what you are looking for',
  },
  listeningHeadline: {
    kk: 'Дауыс жазылуда, анық сөйлеңіз',
    ru: 'Идёт распознавание речи...',
    en: 'Listening to your voice...',
  },
  micUnavailableNotice: {
    kk: 'Браузерде микрофон бұғатталған немесе қолжетімсіз. Төмендегі дайын сұраныстарды таңдаңыз немесе мәтін енгізіңіз.',
    ru: 'Микрофон недоступен или заблокирован в браузере — выберите готовый голосовой запрос ниже или введите вручную.',
    en: 'Microphone is blocked or unavailable in this browser — choose a voice suggestion below or type your query.',
  },
  inputPlaceholder: {
    kk: 'Мысалы: Нөмір бойынша аударым',
    ru: 'Например: Перевод по номеру',
    en: 'For example: Transfer by phone',
  },
  applyBtn: { kk: 'Іздеу', ru: 'Найти', en: 'Search' },
  quickPhrasesLabel: {
    kk: 'Дауыстық сұраныс мысалдары:',
    ru: 'Подсказки голосовых запросов:',
    en: 'Voice query suggestions:',
  },
};

const VOICE_SUGGESTIONS: Record<VoiceLangCode, { query: string; hint: string }[]> = {
  'ru-RU': [
    { query: 'Перевод по номеру', hint: 'Переводы' },
    { query: 'Оплата мобильного', hint: 'Платежи · 0%' },
    { query: 'Купить смартфон', hint: 'Магазин · 0-0-12' },
    { query: 'Штрафы по ИИН', hint: 'Госуслуги' },
    { query: 'Ибупрофен', hint: 'Аптека' },
    { query: 'Авиабилеты', hint: 'Travel' },
  ],
  'kk-KZ': [
    { query: 'Нөмір бойынша аударым', hint: 'Аударымдар' },
    { query: 'Ұялы байланыс төлеу', hint: 'Төлемдер · 0%' },
    { query: 'Смартфон сатып алу', hint: 'Магазин · 0-0-12' },
    { query: 'ЖСН бойынша айыппұлдар', hint: 'Мемқызметтер' },
    { query: 'Ибупрофен', hint: 'Аптека' },
    { query: 'Әуе билеттері', hint: 'Travel' },
  ],
  'en-US': [
    { query: 'Transfer by phone', hint: 'Transfers' },
    { query: 'Mobile top-up', hint: 'Payments · 0%' },
    { query: 'Buy smartphone', hint: 'Marketplace · 0-0-12' },
    { query: 'Traffic fines by IIN', hint: 'Gov Services' },
    { query: 'Ibuprofen', hint: 'Pharmacy' },
    { query: 'Flights', hint: 'Travel' },
  ],
};

const WAVE_HEIGHTS = [16, 26, 38, 22, 44, 30, 48, 24, 52, 24, 48, 30, 44, 22, 38, 26, 16];

/* ---------------- VOICE SEARCH MODAL ---------------- */
export function VoiceSearchModal({
  language,
  onClose,
  onApplyQuery,
}: {
  language: Language;
  onClose: () => void;
  onApplyQuery: (query: string) => void;
}) {
  const [speechLang, setSpeechLang] = useState<VoiceLangCode>(VOICE_LANG_MAP[language]);
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micBlocked, setMicBlocked] = useState(false);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors
    }
    setIsListening(false);
  };

  const handleToggleListening = () => {
    if (isListening) {
      stopListening();
      return;
    }

    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      setMicBlocked(true);
      return;
    }

    try {
      const recognition = new RecognitionCtor();
      recognition.lang = speechLang;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        let collected = '';
        let hasFinal = false;
        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          collected += res[0]?.transcript || '';
          if (res.isFinal) hasFinal = true;
        }
        const cleaned = collected.trim();
        if (cleaned) {
          setTranscript(cleaned);
          if (hasFinal) {
            setIsListening(false);
            setTimeout(() => {
              onApplyQuery(cleaned);
              onClose();
            }, 320);
          }
        }
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        if (
          event.error === 'not-allowed' ||
          event.error === 'service-not-allowed' ||
          event.error === 'audio-capture' ||
          event.error === 'network'
        ) {
          setMicBlocked(true);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
      setMicBlocked(false);
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      setMicBlocked(true);
    }
  };

  const suggestions = VOICE_SUGGESTIONS[speechLang];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr(VOICE_COPY.title, language)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Mobile bottom-sheet grab handle */}
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
        </div>

        {/* Header */}
        <div className="px-5 py-3.5 sm:py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
              <Mic className="w-4 h-4" />
            </span>
            <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(VOICE_COPY.title, language)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto">
          {/* Language Switcher */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#F5F5F7] dark:bg-slate-800">
            {[
              { code: 'kk-KZ' as const, label: 'Қазақша' },
              { code: 'ru-RU' as const, label: 'Русский' },
              { code: 'en-US' as const, label: 'English' },
            ].map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  if (isListening) stopListening();
                  setSpeechLang(item.code);
                }}
                className={`min-h-[38px] rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  speechLang === item.code
                    ? 'bg-white dark:bg-slate-900 text-[#2563EB] shadow-xs'
                    : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Animated Sound Wave + Speak Button */}
          <div className="rounded-2xl bg-gradient-to-b from-[#EFF6FF]/90 to-[#F8FAFC] dark:from-slate-800/80 dark:to-slate-900 border border-[#DBEAFE] dark:border-slate-700/80 px-4 py-5 flex flex-col items-center text-center space-y-4">
            {/* Sound Wave Visualizer */}
            <div
              className="flex items-center justify-center gap-1.5 h-14 px-2"
              aria-hidden="true"
            >
              {WAVE_HEIGHTS.map((heightPx, idx) => (
                <span
                  key={idx}
                  style={{
                    height: `${heightPx}px`,
                    animationDelay: `${(idx % 6) * 110}ms`,
                  }}
                  className={`w-1.5 rounded-full transition-colors ${
                    isListening
                      ? 'bg-gradient-to-t from-[#1D4ED8] to-[#38BDF8] paygo-wave-bar-active'
                      : 'bg-gradient-to-t from-[#2563EB]/60 to-[#60A5FA]/80 paygo-wave-bar-idle'
                  }`}
                />
              ))}
            </div>

            {/* Central Mic Action Button («Говорите...») */}
            <div className="relative flex flex-col items-center">
              {isListening && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-[#2563EB]/30 paygo-mic-pulse pointer-events-none"
                />
              )}
              <button
                type="button"
                onClick={handleToggleListening}
                className={`relative z-10 min-h-[48px] px-6 py-3 rounded-2xl font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-md active:scale-[0.97] transition-all whitespace-nowrap cursor-pointer ${
                  isListening
                    ? 'bg-[#DC2626] hover:bg-[#B91C1C] text-white'
                    : 'bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 text-white'
                }`}
              >
                {isListening ? (
                  <>
                    <Square className="w-4 h-4 fill-current shrink-0" />
                    <span>{tr(VOICE_COPY.listeningBtn, language)}</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 shrink-0" />
                    <span>{tr(VOICE_COPY.speakBtn, language)}</span>
                  </>
                )}
              </button>
            </div>

            <p className="text-xs font-semibold text-[#4B5563] dark:text-slate-300 max-w-xs">
              {isListening
                ? tr(VOICE_COPY.listeningHeadline, language)
                : tr(VOICE_COPY.readyHeadline, language)}
            </p>

            {micBlocked && (
              <div className="w-full rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 px-3 py-2.5 flex items-start gap-2 text-left">
                <MicOff className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs font-medium text-amber-900 dark:text-amber-200 leading-relaxed">
                  {tr(VOICE_COPY.micUnavailableNotice, language)}
                </p>
              </div>
            )}
          </div>

          {/* Manual / Recognized Query Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (transcript.trim()) {
                onApplyQuery(transcript.trim());
                onClose();
              }
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={tr(VOICE_COPY.inputPlaceholder, language)}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#1A1A1A] dark:text-slate-100 placeholder-[#9CA3AF] focus:border-[#2563EB] focus:outline-none"
            />
            <button
              type="submit"
              disabled={!transcript.trim()}
              className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-45 text-white font-bold text-xs shrink-0 whitespace-nowrap cursor-pointer"
            >
              {tr(VOICE_COPY.applyBtn, language)}
            </button>
          </form>

          {/* Voice Query Suggestions (Always Clickable Even If Mic Is Blocked) */}
          <div className="space-y-2 text-left">
            <p className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
              {tr(VOICE_COPY.quickPhrasesLabel, language)}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {suggestions.map((item) => (
                <button
                  key={item.query}
                  type="button"
                  onClick={() => {
                    if (isListening) stopListening();
                    onApplyQuery(item.query);
                    onClose();
                  }}
                  className="min-h-[46px] px-3 py-2 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB]/80 dark:border-slate-700 hover:border-[#2563EB] hover:bg-[#EFF6FF] dark:hover:bg-slate-800/80 text-left flex items-center justify-between gap-2 transition-colors active:scale-[0.98] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                      {item.query}
                    </p>
                    <p className="text-[11px] font-medium text-[#6B7280] dark:text-slate-400 truncate">
                      {item.hint}
                    </p>
                  </div>
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- CAMERA / VISUAL SEARCH MODAL ---------------- */
const PHOTO_COPY = {
  title: { kk: 'Фото бойынша іздеу', ru: 'Поиск по фото', en: 'Search by Photo' },
  subtitle: {
    kk: 'Галереядан сурет таңдасаңыз, Магазин мен Аптекадан ұқсас тауарлар бірден табылады',
    ru: 'Выберите фото из галереи, чтобы мгновенно подобрать похожие товары из Магазина и Аптеки',
    en: 'Choose a photo from your gallery to find matching Shop & Pharmacy products immediately',
  },
  chooseGallery: { kk: 'Галереядан фото таңдау', ru: 'Выбрать фото из галереи', en: 'Choose Photo from Gallery' },
  changePhoto: { kk: 'Басқа фото', ru: 'Другое фото', en: 'Change Photo' },
  matchesTitle: { kk: 'Табылған ұқсас тауарлар', ru: 'Найденные похожие товары', en: 'Matching Products Found' },
  filterTag: { kk: 'Нәтижені атауы бойынша нақтылау...', ru: 'Уточнить по названию (необязательно)...', en: 'Refine results by keyword...' },
  emptyHint: {
    kk: 'Сұраныс бойынша нақты сәйкестік табылмады. Іздеу сөзін өзгертіп көріңіз.',
    ru: 'По этому уточнению совпадений нет. Попробуйте очистить фильтр.',
    en: 'No exact filter matches. Clear the filter to view all visual matches.',
  },
};

type MatchedVisualItem = {
  id: string;
  source: 'shop' | 'pharmacy';
  category: string;
  title: string;
  subtitle: string;
  priceFormatted: string;
  image?: string;
  searchKeywords: string;
};

type VisualImageProfile = {
  tone: 'bright' | 'warm' | 'cool' | 'dark';
  dominantHint: string;
};

function analyzeImageProfile(dataUrl: string): Promise<VisualImageProfile> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 24;
        canvas.height = 24;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ tone: 'warm', dominantHint: '' });
          return;
        }
        ctx.drawImage(img, 0, 0, 24, 24);
        const data = ctx.getImageData(0, 0, 24, 24).data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        const count = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          rSum += data[i];
          gSum += data[i + 1];
          bSum += data[i + 2];
        }
        const avgR = rSum / count;
        const avgG = gSum / count;
        const avgB = bSum / count;
        const brightness = (avgR + avgG + avgB) / 3;

        if (brightness > 175) {
          resolve({ tone: 'bright', dominantHint: 'аптека здоровье крем уход' });
        } else if (avgB > avgR + 14) {
          resolve({ tone: 'cool', dominantHint: 'смартфон ноутбук электроника' });
        } else if (avgR > avgB + 18) {
          resolve({ tone: 'warm', dominantHint: 'диван сумка парфюм' });
        } else {
          resolve({ tone: 'dark', dominantHint: 'наушники часы электроника' });
        }
      } catch {
        resolve({ tone: 'warm', dominantHint: '' });
      }
    };
    img.onerror = () => resolve({ tone: 'warm', dominantHint: '' });
    img.src = dataUrl;
  });
}

const FILENAME_MATCH_HINTS: { pattern: RegExp; category?: string; terms: string[] }[] = [
  { pattern: /phone|iphone|samsung|pixel|xiaomi|smartphone|смартфон|телефон/i, terms: ['смартфон', 'titan', 'smartphone'] },
  { pattern: /laptop|macbook|notebook|ноут/i, terms: ['ноутбук', 'ultrabook', 'laptop'] },
  { pattern: /headphone|airpod|earbud|наушник|құлаққап/i, terms: ['наушники', 'aurum', 'headphones'] },
  { pattern: /watch|часы|сағат|rolex|apple_watch/i, terms: ['часы', 'chronograph', 'watch'] },
  { pattern: /shoe|sneaker|nike|adidas|кроссов|ботин|туфл/i, terms: ['кроссовки', 'aerorun', 'ботинки'] },
  { pattern: /bag|сумк|рюкзак|backpack/i, terms: ['сумка', 'рюкзак', 'bag'] },
  { pattern: /sofa|couch|chair|desk|table|диван|стол|шкаф|мебел/i, terms: ['диван', 'стол', 'шкаф'] },
  { pattern: /perfume|parfum|duhi|духи|парфюм|диффузор/i, terms: ['парфюм', 'диффузор', 'lumière'] },
  { pattern: /med|pill|tablet|vitamin|сыворотка|ибупрофен|нурофен|аптек/i, terms: ['ибупрофен', 'витамин', 'нурофен', 'омега'] },
  { pattern: /coffee|food|honey|кофе|еда|мед|мёд/i, terms: ['кофе', 'мёд', 'масло'] },
];

export function VisualSearchModal({
  language,
  currency,
  initialPreviewUrl,
  initialFileName,
  onClose,
  onNavigateModule,
}: {
  language: Language;
  currency: Currency;
  initialPreviewUrl?: string;
  initialFileName?: string;
  onClose: () => void;
  onNavigateModule: (mod: ActiveModule) => void;
}) {
  const [previewUrl, setPreviewUrl] = useState(initialPreviewUrl || '');
  const [fileNameHint, setFileNameHint] = useState((initialFileName || '').toLowerCase());
  const [tone, setTone] = useState<'bright' | 'warm' | 'cool' | 'dark'>('warm');
  const [refineText, setRefineText] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | 'shop' | 'pharmacy'>('all');

  useEffect(() => {
    if (initialPreviewUrl) {
      setPreviewUrl(initialPreviewUrl);
      analyzeImageProfile(initialPreviewUrl).then((profile) => {
        setTone(profile.tone);
      });
    }
  }, [initialPreviewUrl]);

  useEffect(() => {
    if (initialFileName) {
      setFileNameHint(initialFileName.toLowerCase());
    }
  }, [initialFileName]);

  const handleFilePicked = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setFileNameHint(file.name.toLowerCase());
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
        const detected = await analyzeImageProfile(reader.result);
        setTone(detected.tone);
      }
    };
    reader.readAsDataURL(file);
  };

  const shopMatches: MatchedVisualItem[] = useMemo(
    () =>
      MARKETPLACE_PRODUCTS.map((p) => ({
        id: p.id,
        source: 'shop',
        category: p.category,
        title: tr(p.title, language),
        subtitle: `${p.brand} · ${tr(p.deliveryEta, language)}`,
        priceFormatted: formatMoney(convertFromKzt(p.priceKzt, currency), currency, false),
        image: p.image,
        searchKeywords: `${p.title.kk} ${p.title.ru} ${p.title.en} ${p.brand} ${p.category}`.toLowerCase(),
      })),
    [language, currency]
  );

  const pharmacyMatches: MatchedVisualItem[] = useMemo(
    () =>
      MEDICINE_PRODUCTS.map((m) => ({
        id: m.id,
        source: 'pharmacy',
        category: m.category,
        title: tr(m.title, language),
        subtitle: `${tr(PHARMACY_TEXT.title, language)} · ${m.manufacturer}`,
        priceFormatted: formatMoney(convertFromKzt(m.priceKzt, currency), currency, false),
        image: m.image,
        searchKeywords: `${m.title.kk} ${m.title.ru} ${m.title.en} ${m.manufacturer} ${m.category}`.toLowerCase(),
      })),
    [language, currency]
  );

  const combined = useMemo(() => {
    // Score items based on filename hint + detected image color/luminance profile
    const matchedHintTerms: string[] = [];
    for (const rule of FILENAME_MATCH_HINTS) {
      if (rule.pattern.test(fileNameHint)) {
        matchedHintTerms.push(...rule.terms);
      }
    }

    const baseList: MatchedVisualItem[] =
      tone === 'bright'
        ? [...pharmacyMatches.slice(0, 6), ...shopMatches]
        : tone === 'cool' || tone === 'dark'
          ? [...shopMatches, ...pharmacyMatches.slice(0, 4)]
          : [
              shopMatches[0],
              shopMatches[2],
              shopMatches[7],
              pharmacyMatches[0],
              shopMatches[16],
              shopMatches[19],
              shopMatches[32],
              pharmacyMatches[6],
              ...shopMatches,
            ].filter((item, idx, arr) => Boolean(item) && arr.findIndex((x) => x.id === item.id) === idx);

    let ordered = baseList;
    if (matchedHintTerms.length > 0) {
      const prioritized = baseList.filter((item) =>
        matchedHintTerms.some((term) => item.searchKeywords.includes(term))
      );
      const rest = baseList.filter(
        (item) => !matchedHintTerms.some((term) => item.searchKeywords.includes(term))
      );
      ordered = [...prioritized, ...rest];
    }

    if (sourceFilter !== 'all') {
      ordered = ordered.filter((item) => item.source === sourceFilter);
    }

    const kw = refineText.trim().toLowerCase();
    if (kw) {
      ordered = ordered.filter(
        (item) =>
          item.title.toLowerCase().includes(kw) ||
          item.subtitle.toLowerCase().includes(kw) ||
          item.searchKeywords.includes(kw)
      );
    }

    return ordered;
  }, [fileNameHint, tone, shopMatches, pharmacyMatches, sourceFilter, refineText]);

  const filterLabels =
    language === 'kk'
      ? { all: 'Барлығы', shop: 'Магазин', pharmacy: 'Аптека' }
      : language === 'ru'
        ? { all: 'Все', shop: 'Магазин', pharmacy: 'Аптека' }
        : { all: 'All', shop: 'Shop', pharmacy: 'Pharmacy' };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr(PHOTO_COPY.title, language)}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="sm:hidden flex justify-center pt-2.5 pb-1">
          <span className="w-10 h-1 rounded-full bg-slate-300 dark:bg-slate-700" aria-hidden="true" />
        </div>

        <div className="px-5 py-3.5 sm:py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
              <Camera className="w-4 h-4" />
            </span>
            <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {tr(PHOTO_COPY.title, language)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {!previewUrl ? (
            <div className="space-y-4 py-2">
              <p className="text-xs text-[#6B7280] dark:text-slate-400">
                {tr(PHOTO_COPY.subtitle, language)}
              </p>

              <label className="min-h-[56px] w-full px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2.5 cursor-pointer shadow-sm">
                <ImagePlus className="w-5 h-5 shrink-0" />
                <span>{tr(PHOTO_COPY.chooseGallery, language)}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFilePicked}
                  className="sr-only"
                />
              </label>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Uploaded Photo Preview + Change Photo Action */}
              <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-slate-800 bg-[#F5F5F7] dark:bg-slate-800">
                <img
                  src={previewUrl}
                  alt={tr(PHOTO_COPY.title, language)}
                  referrerPolicy="no-referrer"
                  className="w-full h-44 sm:h-48 object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/80 via-black/45 to-transparent flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-white text-xs font-bold min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
                    <span className="truncate">
                      {tr(PHOTO_COPY.matchesTitle, language)} ({combined.length})
                    </span>
                  </div>
                  <label className="min-h-[34px] px-3 rounded-lg bg-white/95 hover:bg-white text-[#1A1A1A] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap shadow-xs">
                    <ImagePlus className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{tr(PHOTO_COPY.changePhoto, language)}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFilePicked}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {/* Filter & Keyword Refine */}
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={refineText}
                    onChange={(e) => setRefineText(e.target.value)}
                    placeholder={tr(PHOTO_COPY.filterTag, language)}
                    className="w-full min-h-[40px] pl-8 pr-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-[#1A1A1A] dark:text-slate-100 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>
                <div className="flex gap-1 shrink-0">
                  {(['all', 'shop', 'pharmacy'] as const).map((src) => (
                    <button
                      key={src}
                      type="button"
                      onClick={() => setSourceFilter(src)}
                      className={`px-3 min-h-[40px] rounded-xl text-xs font-bold border transition-colors whitespace-nowrap cursor-pointer ${
                        sourceFilter === src
                          ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-[#1A1A1A] dark:border-[#2563EB]'
                          : 'border-[#E5E7EB] dark:border-slate-700 text-[#6B7280] dark:text-slate-300 hover:border-[#2563EB]'
                      }`}
                    >
                      {filterLabels[src]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Results List */}
              {combined.length > 0 ? (
                <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 border border-[#E5E7EB] dark:border-slate-800 rounded-2xl overflow-hidden">
                  {combined.slice(0, 6).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        onNavigateModule(item.source);
                        onClose();
                      }}
                      className="w-full p-3 flex items-center justify-between gap-3 text-left hover:bg-[#F5F5F7] dark:hover:bg-slate-800/80 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-12 h-12 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden shrink-0 border border-[#E5E7EB]/60 dark:border-slate-700/60">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#2563EB]">
                              <ShoppingBag className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#6B7280] dark:text-slate-400 truncate mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-xs font-extrabold text-[#2563EB] tabular-nums">
                          {item.priceFormatted}
                        </span>
                        <ChevronRight className="w-4 h-4 text-[#6B7280]" />
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 text-center space-y-2">
                  <Sparkles className="w-5 h-5 text-[#2563EB] mx-auto" />
                  <p className="text-xs text-[#6B7280] dark:text-slate-400">
                    {tr(PHOTO_COPY.emptyHint, language)}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
