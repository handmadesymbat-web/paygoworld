import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Loader2,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { ActiveModule, Language } from '../types';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  isError?: boolean;
}

const AI_COPY = {
  title: { kk: 'PAYGO AI Көмекші', ru: 'PAYGO AI Помощник', en: 'PAYGO AI Assistant' },
  subtitle: {
    kk: 'Аударымдар, мемқызметтер, тауарлар және PAYGO Pay бойынша ақылды кеңес',
    ru: 'Ответы по переводам, госуслугам, товарам и бизнесу PAYGO Pay',
    en: 'Smart guidance on transfers, gov services, shopping & PAYGO Pay',
  },
  welcome: {
    kk: 'Сәлем! Мен PAYGO AI. Аударымдар, мемлекеттік қызметтер, 0-0-12 тауарлар немесе PAYGO Pay бизнес режимі туралы сұраңыз — қажетті бөлімді бірден тауып беремін.',
    ru: 'Здравствуйте! Я PAYGO AI. Спросите меня о переводах, госуслугах, рассрочке 0-0-12, товарах или режиме бизнеса PAYGO Pay — помогу разобраться и сразу открыть нужный сервис.',
    en: 'Hello! I am PAYGO AI. Ask me about transfers, government services, 0-0-12 marketplace items, or PAYGO Pay business mode.',
  },
  placeholder: {
    kk: 'Сұрағыңызды жазыңыз...',
    ru: 'Задайте вопрос PAYGO AI...',
    en: 'Ask PAYGO AI anything...',
  },
};

const STARTER_PROMPTS: Record<Language, string[]> = {
  ru: [
    'Как перевести деньги по номеру телефона?',
    'Какие госуслуги доступны в PAYGOWORLD?',
    'Как оформить товар в рассрочку 0-0-12?',
    'Как принимать оплату в PAYGO Pay?',
  ],
  kk: [
    'Телефон нөмірімен қалай ақша аударуға болады?',
    'Қандай мемлекеттік қызметтер бар?',
    '0-0-12 бөліп төлеу қалай жұмыс істейді?',
    'PAYGO Pay арқылы төлемді қалай қабылдаймын?',
  ],
  en: [
    'How do I transfer by phone number?',
    'What government services are included?',
    'How does 0-0-12 installment shopping work?',
    'How do I accept QR payments in PAYGO Pay?',
  ],
};

const QUICK_MODULE_MATCHERS: {
  module: ActiveModule;
  label: { kk: string; ru: string; en: string };
  keywords: string[];
}[] = [
  {
    module: 'transfers',
    label: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    keywords: ['перевод', 'аударым', 'transfer', 'карт'],
  },
  {
    module: 'qr',
    label: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    keywords: ['qr', 'сканер', 'оплат'],
  },
  {
    module: 'gov',
    label: { kk: 'Мемқызметтер', ru: 'Госуслуги', en: 'Gov Services' },
    keywords: ['госуслуг', 'egov', 'иин', 'жсн', 'мемқызмет', 'справк', 'gov'],
  },
  {
    module: 'shop',
    label: { kk: 'Магазин 0-0-12', ru: 'Магазин 0-0-12', en: 'Marketplace' },
    keywords: ['магазин', 'товар', '0-0-12', 'рассроч', 'marketplace', 'shop'],
  },
  {
    module: 'business',
    label: { kk: 'PAYGO Pay Бизнес', ru: 'PAYGO Pay Бизнес', en: 'PAYGO Pay Business' },
    keywords: ['paygo pay', 'бизнес', 'выручк', 'продаж', 'business', 'merchant'],
  },
  {
    module: 'maps',
    label: { kk: 'PAYGO Maps', ru: 'PAYGO Maps', en: 'PAYGO Maps' },
    keywords: ['карт', 'банкомат', 'maps', 'азс', 'адрес'],
  },
];

function buildLocalPaygoReply(
  query: string,
  language: Language,
  balanceKzt: number,
  businessRevenueKzt: number
): string {
  const q = query.toLowerCase();
  const fmtBal = `${Math.round(balanceKzt).toLocaleString()} ₸`;
  const fmtBiz = `${Math.round(businessRevenueKzt).toLocaleString()} ₸`;

  if (q.includes('баланс') || q.includes('balance') || q.includes('қалдық') || q.includes('шот')) {
    if (language === 'kk') return `Сіздің PAYGOWORLD VISA Gold шотыңызда ${fmtBal} бар. «Менің Банкім» бөлімінен шотты толтыра аласыз.`;
    if (language === 'en') return `Your PAYGOWORLD VISA Gold balance is currently ${fmtBal}. You can top up or view your statement in My Bank.`;
    return `На вашем счёте PAYGOWORLD VISA Gold сейчас ${fmtBal}. Вы можете пополнить счёт или посмотреть выписку в разделе «Мой Банк».`;
  }

  if (q.includes('бизнес') || q.includes('paygo pay') || q.includes('выруч') || q.includes('түсім') || q.includes('business')) {
    if (language === 'kk') return `PAYGO Pay бизнес шотындағы бүгінгі түсім: ${fmtBiz}. QR арқылы төлем қабылдау үшін PAYGO Pay кабинетін ашыңыз.`;
    if (language === 'en') return `Your PAYGO Pay business revenue today is ${fmtBiz}. Open the PAYGO Pay merchant cabinet to generate QR charges.`;
    return `Выручка PAYGO Pay (Для бизнеса) за сегодня составляет ${fmtBiz}. Откройте кабинет PAYGO Pay для приёма оплаты по QR и учёта товаров.`;
  }

  if (q.includes('перевод') || q.includes('аударым') || q.includes('transfer')) {
    if (language === 'kk') return `Аударым жасау үшін «Аударымдар» бөлімін ашыңыз — телефон нөмірі, карта немесе өз шоттарыңыз арасында лезде жібере аласыз. Ағымдағы баланс: ${fmtBal}.`;
    if (language === 'en') return `Open Transfers to send money by phone number, 16-digit card, or internationally. Available balance: ${fmtBal}.`;
    return `Перейдите в раздел «Переводы», чтобы отправить средства по номеру телефона или карты без лишних шагов. Доступный баланс: ${fmtBal}.`;
  }

  if (q.includes('0-0-12') || q.includes('рассроч') || q.includes('бөліп') || q.includes('магазин') || q.includes('shop')) {
    if (language === 'kk') return `«Магазин» бөлімінде кез келген тауарды 0-0-12 бөліп төлеу арқылы 0% артық төлемсіз рәсімдеуге болады.`;
    if (language === 'en') return `In the Marketplace (Магазин), eligible items can be purchased with a 0-0-12 installment plan at 0% markup.`;
    return `В разделе «Магазин» выберите товар и оформите рассрочку 0-0-12 без переплаты или оплатите со счёта (${fmtBal}).`;
  }

  if (q.includes('госуслуг') || q.includes('мемқызмет') || q.includes('egov') || q.includes('gov')) {
    if (language === 'kk') return `«Мемқызметтер» бөлімінде ЖСН бойынша анықтамалар, салықтар мен eGov қызметтері қолжетімді.`;
    if (language === 'en') return `Government Services (Госуслуги) gives you instant access to eGov certificates, IIN lookup, and tax payments.`;
    return `В разделе «Госуслуги» доступны справки eGov по ИИН, проверка налогов, штрафов и другие государственные сервисы.`;
  }

  if (language === 'kk') {
    return `Сұранысыңыз қабылданды: «${query}». Ағымдағы PAYGOWORLD балансыңыз: ${fmtBal}, бизнес түсімі: ${fmtBiz}. Төмендегі жылдам бөлімдерден қажетті сервисті таңдаңыз.`;
  }
  if (language === 'en') {
    return `Got it: "${query}". Your PAYGOWORLD balance is ${fmtBal} and today's PAYGO Pay revenue is ${fmtBiz}. Use the shortcuts below to jump right in.`;
  }
  return `Ваш запрос «${query}» принят. Текущий баланс PAYGOWORLD VISA Gold: ${fmtBal}, выручка PAYGO Pay: ${fmtBiz}. Выберите нужный сервис или уточните вопрос.`;
}

export function PaygoAiModal({
  language,
  businessMode,
  balanceKzt = 0,
  businessRevenueKzt = 0,
  onClose,
  onNavigateModule,
}: {
  language: Language;
  businessMode: boolean;
  balanceKzt?: number;
  businessRevenueKzt?: number;
  onClose: () => void;
  onNavigateModule: (mod: ActiveModule) => void;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'ai-welcome',
      role: 'assistant',
      text: AI_COPY.welcome[language],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => !m.isError && m.id !== 'ai-welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          language,
          businessMode,
          balanceKzt,
          businessRevenueKzt,
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'PAYGO AI fallback');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
        },
      ]);
    } catch {
      const fallbackReply = buildLocalPaygoReply(
        trimmed,
        language,
        balanceKzt,
        businessRevenueKzt
      );
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: fallbackReply,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const getSuggestedModules = (text: string) => {
    const lower = text.toLowerCase();
    return QUICK_MODULE_MATCHERS.filter((m) =>
      m.keywords.some((kw) => lower.includes(kw))
    ).slice(0, 3);
  };

  return (
    <div
      className="fixed inset-0 z-[65] bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={AI_COPY.title[language]}
    >
      <div className="w-full sm:max-w-lg h-[88vh] sm:h-[620px] bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-gradient-to-r from-[#1D4ED8] via-[#2563EB] to-[#3B82F6] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-extrabold truncate">{AI_COPY.title[language]}</h2>
              <p className="text-[11px] text-blue-100 truncate">{AI_COPY.subtitle[language]}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 text-white flex items-center justify-center shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Messages Feed */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-[#F8FAFC] dark:bg-[#0B1120]">
          {messages.map((msg) => {
            const suggestions =
              msg.role === 'assistant' && !msg.isError && msg.id !== 'ai-welcome'
                ? getSuggestedModules(msg.text)
                : [];
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${
                  msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                }`}
              >
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    msg.role === 'user'
                      ? 'bg-[#2563EB] text-white'
                      : msg.isError
                        ? 'bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300'
                        : 'bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB]'
                  }`}
                >
                  {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </span>

                <div className={`max-w-[82%] space-y-2 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-[#2563EB] text-white rounded-tr-sm'
                        : msg.isError
                          ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-tl-sm'
                          : 'bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 rounded-tl-sm shadow-2xs'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {suggestions.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {suggestions.map((s) => (
                        <button
                          key={s.module}
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigateModule(s.module);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300 hover:bg-[#DBEAFE] flex items-center gap-1"
                        >
                          <span>{s.label[language]}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </span>
              <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-xs text-[#6B7280] flex items-center gap-2">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                <span>PAYGO AI...</span>
              </div>
            </div>
          )}

          {messages.length === 1 && !loading && (
            <div className="pt-2 space-y-1.5">
              {STARTER_PROMPTS[language].map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 hover:border-[#2563EB] text-xs font-semibold text-[#1A1A1A] dark:text-slate-200 transition-colors"
                >
                  {prompt}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={handleSubmit}
          className="p-3 sm:p-4 bg-white dark:bg-slate-900 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={AI_COPY.placeholder[language]}
            disabled={loading}
            className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm text-[#1A1A1A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send"
            className="min-h-[44px] min-w-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-50 text-white font-bold flex items-center justify-center transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
