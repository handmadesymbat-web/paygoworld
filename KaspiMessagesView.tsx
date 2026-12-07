import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BellRing,
  Bot,
  CheckCircle2,
  Compass,
  FileText,
  Headphones,
  Loader2,
  MessageCircle,
  Paperclip,
  Search,
  Send,
  Store,
  X,
} from 'lucide-react';
import { ActiveModule, Language, OrderBooking } from '../types';
import { tr } from '../data/kaspiData';
import { formatMoney } from '../utils/currency';

export type MessageThreadId = 'paygo_guide' | 'paygo_support' | 'notifications' | 'sellers';

interface ChatAttachment {
  name: string;
  mimeType: string;
  dataUrl: string;
  isImage: boolean;
}

interface ThreadMessage {
  id: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  time: string;
  attachment?: ChatAttachment;
  isError?: boolean;
}

const GUIDE_QUICK_TOPICS: {
  id: string;
  label: { kk: string; ru: string; en: string };
  prompt: { kk: string; ru: string; en: string };
}[] = [
  {
    id: 'transfers',
    label: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    prompt: {
      kk: 'PAYGOWORLD-та телефон нөмірі мен картаға ақша аудару қалай жұмыс істейді?',
      ru: 'Как работают переводы по номеру телефона и на карту в PAYGOWORLD?',
      en: 'How do phone number and card transfers work in PAYGOWORLD?',
    },
  },
  {
    id: 'qr',
    label: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    prompt: {
      kk: 'PAYGO QR арқылы қалай төлеуге және жеке QR-мен аударым қабылдауға болады?',
      ru: 'Как оплачивать по PAYGO QR и принимать переводы через Мой QR?',
      en: 'How do I pay with PAYGO QR and receive transfers with My QR?',
    },
  },
  {
    id: 'shop',
    label: {
      kk: 'Дүкен және 0-0-12 бөліп төлеу',
      ru: 'Магазин и рассрочка',
      en: 'Shop & 0-0-12',
    },
    prompt: {
      kk: 'Магазинде 0-0-12 бөліп төлеу мен тауар жеткізу қалай ресімделеді?',
      ru: 'Как оформить покупку и рассрочку 0-0-12 в Магазине PAYGOWORLD?',
      en: 'How do I shop with 0-0-12 installments in the Marketplace?',
    },
  },
  {
    id: 'gov',
    label: { kk: 'Мемқызметтер', ru: 'Госуслуги', en: 'Gov Services' },
    prompt: {
      kk: 'Қосымшада қандай мемлекеттік қызметтер мен анықтамалар қолжетімді?',
      ru: 'Какие госуслуги и справки доступны в разделе Госуслуги?',
      en: 'Which government services and eGov certificates are available?',
    },
  },
  {
    id: 'recovery',
    label: {
      kk: 'Қолжетімділікті қалпына келтіру',
      ru: 'Восстановление доступа',
      en: 'Account Recovery',
    },
    prompt: {
      kk: 'Құпия сөзді (PIN), телефон нөмірін немесе аккаунтқа кіруді қалай қалпына келтіруге болады?',
      ru: 'Как восстановить доступ к аккаунту, поменять PIN-код или номер телефона?',
      en: 'How can I recover account access, reset my PIN, or change my phone number?',
    },
  },
];

const QUICK_MODULE_LINKS: {
  module: ActiveModule;
  label: { kk: string; ru: string; en: string };
  keywords: string[];
}[] = [
  {
    module: 'transfers',
    label: { kk: 'Аударымдар', ru: 'Переводы', en: 'Transfers' },
    keywords: ['перевод', 'аударым', 'transfer'],
  },
  {
    module: 'qr',
    label: { kk: 'PAYGO QR', ru: 'PAYGO QR', en: 'PAYGO QR' },
    keywords: ['qr', 'мой qr', 'сканер'],
  },
  {
    module: 'shop',
    label: { kk: 'Магазин 0-0-12', ru: 'Магазин 0-0-12', en: 'Shop 0-0-12' },
    keywords: ['магазин', 'рассроч', '0-0-12', 'дүкен'],
  },
  {
    module: 'gov',
    label: { kk: 'Мемқызметтер', ru: 'Госуслуги', en: 'Gov Services' },
    keywords: ['госуслуг', 'egov', 'справк', 'мемқызмет', 'жсн', 'иин'],
  },
  {
    module: 'profile',
    label: { kk: 'Профиль және Қауіпсіздік', ru: 'Профиль и Безопасность', en: 'Profile & Security' },
    keywords: ['пин', 'pin', 'доступ', 'профил', 'номер', 'биометр', 'қалпына'],
  },
];

const MSG_COPY = {
  title: { kk: 'Хабарламалар', ru: 'Сообщения', en: 'Messages' },
  searchDialogs: {
    kk: 'Диалогтарды іздеу...',
    ru: 'Поиск по диалогам...',
    en: 'Search conversations...',
  },
  writePlaceholder: {
    kk: 'Хабарлама жазу...',
    ru: 'Написать сообщение...',
    en: 'Write a message...',
  },
  attachTitle: {
    kk: 'Файл немесе фото тіркеу',
    ru: 'Прикрепить файл или фото',
    en: 'Attach file or photo',
  },
  backToList: {
    kk: 'Диалогтар',
    ru: 'Все диалоги',
    en: 'All Chats',
  },
  notificationsEmpty: {
    kk: 'Жаңа аударымдар, PAYGO QR төлемдері және тапсырыстар туралы хабарламалар осында келеді.',
    ru: 'Уведомления о новых переводах, оплатах по PAYGO QR и заказах появятся здесь автоматически.',
    en: 'Notifications for new transfers, PAYGO QR payments, and orders appear here automatically.',
  },
  quickTopicsLabel: {
    kk: 'Жылдам тақырыптар:',
    ru: 'Быстрые темы:',
    en: 'Quick topics:',
  },
};

function nowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitialThreads(language: Language): Record<MessageThreadId, ThreadMessage[]> {
  return {
    paygo_guide: [
      {
        id: 'guide-welcome',
        sender: 'assistant',
        time: '24/7',
        text:
          language === 'kk'
            ? 'Сәлеметсіз бе! Мен PAYGO Гид — PAYGOWORLD ресми виртуалды көмекшісімін. Төмендегі тақырыптарды таңдаңыз немесе қазақша не орысша кез келген сұрақ қойыңыз.'
            : language === 'en'
              ? 'Hello! I am PAYGO Guide — your verified virtual assistant in PAYGOWORLD. Pick a topic below or ask any question.'
              : 'Здравствуйте! Я PAYGO Гид — официальный виртуальный помощник PAYGOWORLD. Выберите тему ниже или задайте любой вопрос на русском или казахском языке.',
      },
    ],
    paygo_support: [
      {
        id: 'support-welcome',
        sender: 'assistant',
        time: 'Онлайн',
        text:
          language === 'kk'
            ? 'PAYGO қолдау қызметіне қош келдіңіз! Чек, аударым немесе тапсырыс бойынша сұрағыңызды жазыңыз немесе фото тіркеңіз.'
            : language === 'en'
              ? 'Welcome to PAYGO Support! Describe your question or attach a screenshot/receipt below.'
              : 'Здравствуйте! Вы обратились в службу поддержки PAYGO. Опишите ваш вопрос или прикрепите скриншот/чек — мы сразу поможем.',
      },
    ],
    notifications: [
      {
        id: 'notif-info',
        sender: 'system',
        time: nowTime(),
        text:
          language === 'kk'
            ? 'Қауіпсіздік және аударым хабарламалары қосулы.'
            : language === 'en'
              ? 'Transfer & order notifications are active.'
              : 'Лента уведомлений о переводах, оплатах по PAYGO QR и заказах активна.',
      },
    ],
    sellers: [
      {
        id: 'seller-welcome',
        sender: 'assistant',
        time: '10:15',
        text:
          language === 'kk'
            ? 'Сатушылармен чат (Магазин және PAYGO Pay): жеткізу уақыты, кепілдік немесе 0-0-12 тауарлар туралы жазыңыз.'
            : language === 'en'
              ? 'Marketplace Seller Desk: message sellers about stock, delivery times, or 0-0-12 orders.'
              : 'Чат с продавцами Магазина PAYGOWORLD: уточните наличие товара, условия доставки или рассрочку 0-0-12 прямо здесь.',
      },
    ],
  };
}

export function KaspiMessagesView({
  language,
  orders,
  businessMode = false,
  initialThreadId,
  onOpenModule,
}: {
  language: Language;
  orders: OrderBooking[];
  businessMode?: boolean;
  initialThreadId?: MessageThreadId;
  onOpenModule?: (mod: ActiveModule) => void;
}) {
  const [selectedThread, setSelectedThread] = useState<MessageThreadId>(
    initialThreadId || 'paygo_guide'
  );
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(Boolean(initialThreadId));
  const [searchTerm, setSearchTerm] = useState('');
  const [threads, setThreads] = useState<Record<MessageThreadId, ThreadMessage[]>>(() => {
    try {
      const raw = localStorage.getItem('paygo_messenger_threads_v1');
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<Record<MessageThreadId, ThreadMessage[]>>;
        const base = getInitialThreads(language);
        return {
          paygo_guide: parsed.paygo_guide?.length ? parsed.paygo_guide : base.paygo_guide,
          paygo_support: parsed.paygo_support?.length ? parsed.paygo_support : base.paygo_support,
          notifications: parsed.notifications?.length ? parsed.notifications : base.notifications,
          sellers: parsed.sellers?.length ? parsed.sellers : base.sellers,
        };
      }
    } catch {
      // ignore
    }
    return getInitialThreads(language);
  });

  const [draft, setDraft] = useState('');
  const [pendingAttachment, setPendingAttachment] = useState<ChatAttachment | null>(null);
  const [sendingThread, setSendingThread] = useState<MessageThreadId | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (initialThreadId) {
      setSelectedThread(initialThreadId);
      setMobileShowChat(true);
    }
  }, [initialThreadId]);

  useEffect(() => {
    try {
      // Strip oversized inline dataUrls before saving to localStorage to stay within quota
      const safeThreads: Record<MessageThreadId, ThreadMessage[]> = {
        paygo_guide: threads.paygo_guide.slice(-30),
        paygo_support: threads.paygo_support.slice(-30),
        notifications: threads.notifications.slice(-20),
        sellers: threads.sellers.slice(-25),
      };
      localStorage.setItem('paygo_messenger_threads_v1', JSON.stringify(safeThreads));
    } catch {
      // ignore quota limits
    }
  }, [threads]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threads, selectedThread, sendingThread, orders.length]);

  const dialogs: {
    id: MessageThreadId;
    title: string;
    subtitle: string;
    verified: boolean;
    badge?: string;
    preview: string;
    time: string;
  }[] = [
    {
      id: 'paygo_guide',
      title: 'PAYGO Гид',
      subtitle:
        language === 'kk'
          ? 'Ресми виртуалды көмекші · 24/7'
          : language === 'en'
            ? 'Official Virtual Assistant · 24/7'
            : 'Официальный виртуальный помощник · 24/7',
      verified: true,
      preview:
        threads.paygo_guide[threads.paygo_guide.length - 1]?.text ||
        'Переводы, PAYGO QR, 0-0-12, Госуслуги...',
      time: threads.paygo_guide[threads.paygo_guide.length - 1]?.time || '24/7',
    },
    {
      id: 'paygo_support',
      title:
        language === 'kk'
          ? 'PAYGO Қолдау чаты'
          : language === 'en'
            ? 'PAYGO Support Chat'
            : 'Чат с поддержкой PAYGO',
      subtitle:
        language === 'kk'
          ? 'Қолдау операторы · Онлайн'
          : language === 'en'
            ? 'Support Specialist · Online'
            : 'Служба заботы о клиентах · Онлайн',
      verified: true,
      preview: threads.paygo_support[threads.paygo_support.length - 1]?.text || '',
      time: threads.paygo_support[threads.paygo_support.length - 1]?.time || 'Онлайн',
    },
    {
      id: 'notifications',
      title:
        language === 'kk'
          ? 'Аударымдар мен тапсырыстар'
          : language === 'en'
            ? 'Transfers & Orders Alerts'
            : 'Уведомления о переводах и заказах',
      subtitle:
        language === 'kk'
          ? 'Төлемдер, чектер және жеткізу'
          : language === 'en'
            ? 'Receipts, transfers & orders'
            : 'Чеки, переводы, QR и статусы заказов',
      verified: false,
      badge: orders.length > 0 ? String(orders.length) : undefined,
      preview:
        orders[0]
          ? `${orders[0].referenceCode} · ${tr(orders[0].subServiceTitle, language)}`
          : threads.notifications[threads.notifications.length - 1]?.text || '',
      time: orders[0]?.createdAt || threads.notifications[threads.notifications.length - 1]?.time || '',
    },
    {
      id: 'sellers',
      title:
        language === 'kk'
          ? 'Сатушылармен чат'
          : language === 'en'
            ? 'Chat with Sellers'
            : 'Чат с продавцами',
      subtitle:
        language === 'kk'
          ? 'Магазин және PAYGO Pay серіктестері'
          : language === 'en'
            ? 'Marketplace & PAYGO Pay Merchants'
            : 'Магазин 0-0-12 и партнёры PAYGO Pay',
      verified: false,
      preview: threads.sellers[threads.sellers.length - 1]?.text || '',
      time: threads.sellers[threads.sellers.length - 1]?.time || '10:15',
    },
  ];

  const filteredDialogs = dialogs.filter(
    (d) =>
      !searchTerm.trim() ||
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.preview.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const activeDialog = dialogs.find((d) => d.id === selectedThread) || dialogs[0];

  const handleAttachFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPendingAttachment({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          dataUrl: reader.result,
          isImage,
        });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const appendMessage = (threadId: MessageThreadId, msg: ThreadMessage) => {
    setThreads((prev) => ({
      ...prev,
      [threadId]: [...prev[threadId], msg],
    }));
  };

  const handleSendText = async (customText?: string, targetThread?: MessageThreadId) => {
    const threadId = targetThread || selectedThread;
    const textValue = (customText !== undefined ? customText : draft).trim();
    if (!textValue && !pendingAttachment) return;
    if (sendingThread === threadId) return;

    const attachmentToSend = customText === undefined ? pendingAttachment : null;
    const displayMessage =
      textValue ||
      (attachmentToSend
        ? `${language === 'kk' ? 'Тіркелген файл' : language === 'en' ? 'Attached file' : 'Прикреплён файл'}: ${attachmentToSend.name}`
        : '');

    const userMsg: ThreadMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: displayMessage,
      time: nowTime(),
      attachment: attachmentToSend || undefined,
    };

    const historyForAi = threads[threadId]
      .filter((m) => !m.isError && m.sender !== 'system')
      .slice(-8)
      .map((m) => ({
        role: m.sender === 'user' ? ('user' as const) : ('assistant' as const),
        text: m.text,
      }));

    appendMessage(threadId, userMsg);
    if (customText === undefined) {
      setDraft('');
      setPendingAttachment(null);
    }

    if (threadId === 'paygo_guide' || threadId === 'paygo_support' || threadId === 'sellers') {
      setSendingThread(threadId);
      try {
        const persona = threadId === 'paygo_guide' ? 'guide' : 'support';
        const contextMessage =
          threadId === 'sellers'
            ? `[Диалог с продавцом Магазина PAYGOWORLD / 0-0-12]: ${displayMessage}`
            : attachmentToSend
              ? `${displayMessage} (пользователь прикрепил файл: ${attachmentToSend.name})`
              : displayMessage;

        const res = await fetch('/api/ai/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: contextMessage,
            history: historyForAi,
            language,
            businessMode,
            persona,
          }),
        });
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok || !data.reply) {
          throw new Error(data.error || 'Не удалось получить ответ от сервиса.');
        }

        appendMessage(threadId, {
          id: `a-${Date.now()}`,
          sender: 'assistant',
          text: data.reply,
          time: nowTime(),
        });
      } catch (err: unknown) {
        const errMessage =
          err instanceof Error ? err.message : 'Ошибка соединения с сервером.';
        appendMessage(threadId, {
          id: `err-${Date.now()}`,
          sender: 'assistant',
          text: errMessage,
          time: nowTime(),
          isError: true,
        });
      } finally {
        setSendingThread(null);
      }
    } else if (threadId === 'notifications') {
      appendMessage('notifications', {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text:
          language === 'kk'
            ? 'Сұрау тіркелді. Толық кеңес алу үшін «PAYGO Гид» немесе «PAYGO Қолдау чаты» диалогын ашыңыз.'
            : language === 'en'
              ? 'Note recorded. Open «PAYGO Guide» or «PAYGO Support Chat» for live help.'
              : 'Заметка сохранена в истории уведомлений. Для консультации перейдите в чат с «PAYGO Гид» или «Чат с поддержкой PAYGO».',
        time: nowTime(),
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSendText();
  };

  const renderDialogAvatar = (id: MessageThreadId) => {
    switch (id) {
      case 'paygo_guide':
        return (
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white flex items-center justify-center shrink-0 shadow-xs">
            <Compass className="w-5 h-5" />
          </span>
        );
      case 'paygo_support':
        return (
          <span className="w-11 h-11 rounded-2xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center shrink-0">
            <Headphones className="w-5 h-5" />
          </span>
        );
      case 'notifications':
        return (
          <span className="w-11 h-11 rounded-2xl bg-[#DBEAFE] dark:bg-blue-900/40 text-[#1D4ED8] dark:text-blue-300 flex items-center justify-center shrink-0">
            <BellRing className="w-5 h-5" />
          </span>
        );
      case 'sellers':
        return (
          <span className="w-11 h-11 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-200 flex items-center justify-center shrink-0">
            <Store className="w-5 h-5" />
          </span>
        );
    }
  };

  const getSuggestedModules = (text: string) => {
    const lower = text.toLowerCase();
    return QUICK_MODULE_LINKS.filter((item) =>
      item.keywords.some((kw) => lower.includes(kw))
    ).slice(0, 3);
  };

  const currentMessages = threads[selectedThread] || [];

  return (
    <div className="space-y-3 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
          {tr(MSG_COPY.title, language)}
        </h1>
      </div>

      {/* Messenger Split Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-xs overflow-hidden grid grid-cols-1 md:grid-cols-12 h-[calc(100vh-195px)] min-h-[520px] max-h-[760px]">
        {/* LEFT PANE: DIALOG LIST */}
        <aside
          className={`md:col-span-5 lg:col-span-4 border-r border-[#E5E7EB] dark:border-slate-800 flex flex-col min-h-0 ${
            mobileShowChat ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="p-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 text-[#6B7280] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder={tr(MSG_COPY.searchDialogs, language)}
                className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB]/60 dark:border-slate-700 text-xs sm:text-sm focus:outline-none focus:border-[#2563EB]"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-[#E5E7EB]/70 dark:divide-slate-800">
            {filteredDialogs.map((dialog) => {
              const isActive = dialog.id === selectedThread;
              return (
                <button
                  key={dialog.id}
                  type="button"
                  onClick={() => {
                    setSelectedThread(dialog.id);
                    setMobileShowChat(true);
                  }}
                  className={`w-full p-3.5 flex items-start gap-3 text-left transition-colors ${
                    isActive
                      ? 'bg-[#EFF6FF] dark:bg-blue-950/35'
                      : 'hover:bg-[#F8FAFC] dark:hover:bg-slate-800/60'
                  }`}
                >
                  {renderDialogAvatar(dialog.id)}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                          {dialog.title}
                        </span>
                        {dialog.verified && (
                          <BadgeCheck
                            className="w-4 h-4 text-[#2563EB] shrink-0"
                            aria-label="Verified"
                          />
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-[#6B7280] dark:text-slate-400 shrink-0">
                        {dialog.time}
                      </span>
                    </div>

                    <p className="text-[11px] font-semibold text-[#2563EB] truncate mt-0.5">
                      {dialog.subtitle}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                        {dialog.preview}
                      </p>
                      {dialog.badge && (
                        <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-[#2563EB] text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                          {dialog.badge}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT PANE: ACTIVE CHAT THREAD */}
        <section
          className={`md:col-span-7 lg:col-span-8 flex flex-col min-h-0 bg-[#F8FAFC] dark:bg-[#0B1120] ${
            mobileShowChat ? 'flex' : 'hidden md:flex'
          }`}
        >
          {/* Chat Header */}
          <div className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileShowChat(false)}
                aria-label={tr(MSG_COPY.backToList, language)}
                className="md:hidden min-h-[38px] px-2.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 flex items-center gap-1 text-xs font-bold shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{tr(MSG_COPY.backToList, language)}</span>
              </button>

              {renderDialogAvatar(activeDialog.id)}

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm sm:text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                    {activeDialog.title}
                  </h2>
                  {activeDialog.verified && (
                    <BadgeCheck className="w-4 h-4 text-[#2563EB] shrink-0" aria-label="Verified" />
                  )}
                </div>
                <p className="text-[11px] text-[#6B7280] dark:text-slate-400 truncate">
                  {activeDialog.subtitle}
                </p>
              </div>
            </div>
          </div>

          {/* Quick Prompt Bar inside PAYGO Гид */}
          {selectedThread === 'paygo_guide' && (
            <div className="px-4 py-2.5 bg-white/90 dark:bg-slate-900/90 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              <span className="text-[11px] font-bold text-[#6B7280] dark:text-slate-400 shrink-0 mr-1">
                {tr(MSG_COPY.quickTopicsLabel, language)}
              </span>
              {GUIDE_QUICK_TOPICS.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  disabled={sendingThread === 'paygo_guide'}
                  onClick={() => handleSendText(tr(topic.prompt, language), 'paygo_guide')}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/50 hover:bg-[#DBEAFE] border border-blue-200 dark:border-blue-800 text-xs font-bold text-[#1D4ED8] dark:text-blue-300 transition-colors"
                >
                  {tr(topic.label, language)}
                </button>
              ))}
            </div>
          )}

          {/* Chat Feed */}
          <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-3">
            {/* Real Transfers & Orders Cards inside Notifications thread */}
            {selectedThread === 'notifications' && (
              <div className="space-y-2.5">
                {orders.length === 0 ? (
                  <div className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-xs text-[#6B7280] dark:text-slate-400">
                    {tr(MSG_COPY.notificationsEmpty, language)}
                  </div>
                ) : (
                  orders.map((order) => (
                    <div
                      key={order.id}
                      className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-2xs"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex items-center gap-2 text-[11px] font-mono text-[#6B7280] dark:text-slate-400">
                          <span className="font-bold text-[#2563EB]">{order.referenceCode}</span>
                          <span>·</span>
                          <span>{tr(order.categoryTitle, language)}</span>
                          <span>·</span>
                          <span>{order.createdAt}</span>
                        </div>
                        <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                          {tr(order.subServiceTitle, language)}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400">
                          {order.customerName} · {order.customerPhone}
                        </p>
                      </div>
                      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                        <span className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                          {formatMoney(order.amount, order.currency, true)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{language === 'ru' ? 'Проведено' : language === 'kk' ? 'Орындалды' : 'Done'}</span>
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* Message Bubbles */}
            {currentMessages.map((msg) => {
              const isUser = msg.sender === 'user';
              const isSystem = msg.sender === 'system';
              const moduleChips =
                selectedThread === 'paygo_guide' &&
                msg.sender === 'assistant' &&
                !msg.isError &&
                msg.id !== 'guide-welcome' &&
                onOpenModule
                  ? getSuggestedModules(msg.text)
                  : [];

              if (isSystem) {
                return (
                  <div key={msg.id} className="flex justify-center">
                    <span className="px-3 py-1 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[11px] font-medium text-[#6B7280] dark:text-slate-400 text-center">
                      {msg.text}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${isUser ? 'justify-end' : 'justify-start'}`}
                >
                  {!isUser && (
                    <span className="w-7 h-7 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center shrink-0 mb-0.5">
                      {selectedThread === 'paygo_guide' ? (
                        <Compass className="w-4 h-4" />
                      ) : selectedThread === 'paygo_support' ? (
                        <Headphones className="w-4 h-4" />
                      ) : (
                        <Bot className="w-4 h-4" />
                      )}
                    </span>
                  )}

                  <div className={`max-w-[82%] space-y-1.5 ${isUser ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                        isUser
                          ? 'bg-[#2563EB] text-white rounded-br-sm'
                          : msg.isError
                            ? 'bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-bl-sm'
                            : 'bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-[#1A1A1A] dark:text-slate-100 rounded-bl-sm shadow-2xs'
                      }`}
                    >
                      {msg.attachment && (
                        <div className="mb-2">
                          {msg.attachment.isImage ? (
                            <img
                              src={msg.attachment.dataUrl}
                              alt={msg.attachment.name}
                              className="max-h-44 rounded-xl object-cover border border-white/20"
                            />
                          ) : (
                            <div
                              className={`px-2.5 py-2 rounded-xl flex items-center gap-2 text-xs font-bold ${
                                isUser
                                  ? 'bg-white/15 text-white'
                                  : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100'
                              }`}
                            >
                              <FileText className="w-4 h-4 shrink-0" />
                              <span className="truncate">{msg.attachment.name}</span>
                            </div>
                          )}
                        </div>
                      )}

                      <p>{msg.text}</p>
                      <span
                        className={`block text-[10px] mt-1 text-right ${
                          isUser ? 'text-blue-100' : 'text-[#6B7280] dark:text-slate-400'
                        }`}
                      >
                        {msg.time}
                      </span>
                    </div>

                    {moduleChips.length > 0 && onOpenModule && (
                      <div className="flex flex-wrap gap-1.5">
                        {moduleChips.map((chip) => (
                          <button
                            key={chip.module}
                            type="button"
                            onClick={() => onOpenModule(chip.module)}
                            className="px-2.5 py-1 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 text-[11px] font-bold text-[#1D4ED8] dark:text-blue-300 hover:bg-[#DBEAFE] flex items-center gap-1"
                          >
                            <span>{tr(chip.label, language)}</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {sendingThread === selectedThread && (
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] flex items-center justify-center">
                  <Compass className="w-4 h-4" />
                </span>
                <div className="px-3.5 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 text-xs text-[#6B7280] flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563EB]" />
                  <span>
                    {selectedThread === 'paygo_guide'
                      ? 'PAYGO Гид печатает...'
                      : 'Отвечаем...'}
                  </span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Pending Attachment Preview */}
          {pendingAttachment && (
            <div className="px-4 py-2 bg-white dark:bg-slate-900 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {pendingAttachment.isImage ? (
                  <img
                    src={pendingAttachment.dataUrl}
                    alt={pendingAttachment.name}
                    className="w-9 h-9 rounded-lg object-cover border border-[#E5E7EB] shrink-0"
                  />
                ) : (
                  <span className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </span>
                )}
                <span className="text-xs font-semibold text-[#1A1A1A] dark:text-slate-200 truncate">
                  {pendingAttachment.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPendingAttachment(null)}
                aria-label="Remove attachment"
                className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Bottom Composer (Always visible at bottom of chat) */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 sm:p-3 bg-white dark:bg-slate-900 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <label
              title={tr(MSG_COPY.attachTitle, language)}
              aria-label={tr(MSG_COPY.attachTitle, language)}
              className="min-h-[42px] min-w-[42px] rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#6B7280] hover:text-[#2563EB] flex items-center justify-center cursor-pointer shrink-0 transition-colors"
            >
              <Paperclip className="w-4 h-4" />
              <input
                type="file"
                accept="image/*,.pdf,.doc,.docx,.txt"
                onChange={handleAttachFile}
                className="sr-only"
              />
            </label>

            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={tr(MSG_COPY.writePlaceholder, language)}
              disabled={sendingThread === selectedThread}
              className="flex-1 min-h-[42px] px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm text-[#1A1A1A] dark:text-slate-100 focus:outline-none focus:border-[#2563EB]"
            />

            <button
              type="submit"
              disabled={sendingThread === selectedThread || (!draft.trim() && !pendingAttachment)}
              aria-label="Send"
              className="min-h-[42px] min-w-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#1D4ED8] hover:opacity-95 disabled:opacity-45 text-white font-bold flex items-center justify-center shrink-0 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
