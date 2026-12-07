import { useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Delete, KeyRound, X } from 'lucide-react';
import {
  

  ActiveModule,
  BusinessProduct,
  BusinessSaleRecord,
  ClassifiedListing,
  Currency,
  Language,
  LoginSession,
  MobileOperatorId,
  NavTab,
  OrderBooking,
  SuperAppCategory,
  ThemeMode,
  UserProfile,
  WalletBalances,
} from './types';
import { INITIAL_CLASSIFIED_ADS } from './data/classifiedsData';
import { KaspiTopBar } from './components/KaspiTopBar';
import { KaspiBottomNav } from './components/KaspiBottomNav';
import { KaspiHomeView } from './components/KaspiHomeView';
import {
  KaspiPaymentsView,
  KaspiQrView,
  KaspiTransfersView,
} from './components/KaspiFinanceViews';
import { KaspiBankView } from './components/KaspiBankView';
import {
  KaspiClassifiedsView,
  KaspiShopView,
  KaspiTravelView,
} from './components/KaspiCommerceViews';
import { KaspiPharmacyView } from './components/KaspiPharmacyView';
import { KaspiFoodView } from './components/KaspiFoodView';
import { KaspiGovView } from './components/KaspiGovView';
import { KaspiGuideView } from './components/KaspiGuideView';
import { KaspiPromoView } from './components/KaspiPromoView';
import { KaspiJobsView } from './components/KaspiJobsView';
import { KaspiMapsView } from './components/KaspiMapsView';
import { KaspiBusinessView } from './components/KaspiBusinessView';
import { KaspiProfileView } from './components/KaspiProfileView';
import {
  KaspiCategoryDetailView,
  KaspiMessagesView,
  KaspiServicesDirectoryView,
  MessageThreadId,
} from './components/KaspiServicesAndMessages';
import { VisualSearchModal, VoiceSearchModal } from './components/SearchToolsModals';
import { BiometricVerificationModal } from './components/BiometricVerificationModal';
import { PaygoAiModal } from './components/PaygoAiModal';
import { PinLockScreen, PinPromptTarget } from './components/PinLockScreen';
import { TopUpCardModal } from './components/PaygoCardModals';
import { convertCurrency, formatMoney } from './utils/currency';
import { buildWhatsAppOrderPayload } from './utils/whatsapp';
import { getOrCreateProfile, updateBalance, saveTransaction, getTransactions } from './supabaseService';

const INITIAL_BALANCES: WalletBalances = {
  KZT: 125000,
  USD: 0,
  EUR: 0,
};

const NON_DEBIT_CATEGORIES = new Set([
  'bank-installment',
  'bank-loan',
  'bank-deposit',
  'bank-certificate',
  'child-card',
  'reserve-cash',
  'card-reissue',
  'close-account',
  'classifieds',
  'jobs',
  'business',
]);

const INITIAL_SEED_ORDER: OrderBooking = {
  id: 'ord-seed-topup',
  referenceCode: 'PGW-100001',
  categoryId: 'card-topup',
  categoryTitle: { kk: 'Шотты толтыру', ru: 'Пополнение PAYGOWORLD', en: 'Top up PAYGOWORLD' },
  subServiceTitle: { kk: 'Бастапқы теңгерім', ru: 'Пополнение PAYGOWORLD', en: 'PAYGOWORLD Top-Up' },
  provider: 'PAYGOWORLD Card Desk',
  customerName: 'Айбек Нұрланов',
  customerPhone: '+7 (707) 555-88-90',
  amount: 125000,
  currency: 'KZT',
  paymentMethod: 'card',
  details: { Карта: '4400 •••• •••• 8890' },
  whatsappUrl: '',
  whatsappMessage: 'Пополнение PAYGOWORLD: 125 000 ₸',
  createdAt: '06.12.2026',
  direction: 'in',
};

const DEFAULT_USER: UserProfile = {
  name: 'Айбек Нұрланов',
  email: 'aibek@paygo.world',
  phone: '',
  memberId: 'PGW-482190',
  iin: '950412300412',
  city: 'Алматы',
  avatarPreset: 'blue',
  statusLabel: { kk: 'Жеке тұлға', ru: 'Физическое лицо', en: 'Individual' },
  pushEnabled: true,
  biometricLoginEnabled: true,
  trustedContacts: [],
};

function sanitizeLoadedUser(u: UserProfile | null): UserProfile | null {
  if (!u) return null;
  const digits = (u.phone || '').replace(/\D/g, '');
  if (digits === '77087516085' || digits === '87087516085') {
    return { ...u, phone: '' };
  }
  return u;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {  const activeUserId = 'PGW-482190';

  // Сайт ашылғанда Supabase-тен балансты және транзакцияларды жүктеу
  useEffect(() => {
    (async () => {
      try {
        const profile = await getOrCreateProfile(activeUserId, 'aibek@paygo.world', 'Айбек Нұрланов');
        if (profile && typeof profile.balance === 'number') {
          setBalances((prev) => ({ ...prev, KZT: profile.balance }));
        }
        const dbTx = await getTransactions(activeUserId);
        if (dbTx && dbTx.length > 0) {
          const mapped: OrderBooking[] = dbTx.map((t: any) =>
            t.metadata?.order ? t.metadata.order : {
              id: t.id,
              referenceCode: t.id.slice(0, 8).toUpperCase(),
              categoryId: 'transfer',
              categoryTitle: { kk: t.title, ru: t.title, en: t.title },
              subServiceTitle: { kk: t.title, ru: t.title, en: t.title },
              provider: 'PAYGOWORLD',
              customerName: 'Айбек Нұрланов',
              customerPhone: '',
              amount: Number(t.amount),
              currency: 'KZT',
              paymentMethod: 'card',
              details: {},
              whatsappUrl: '',
              whatsappMessage: t.title,
              createdAt: new Date(t.created_at).toLocaleDateString('ru-RU'),
              direction: Number(t.amount) >= 0 ? 'in' : 'out',
            }
          );
          setOrders(mapped);
        }
      } catch (e) {
        console.error('Supabase load error:', e);
      }
    })();
  }, []);

  // Баланс өзгерген сайын Supabase-ке сақтау
  useEffect(() => {
    updateBalance(activeUserId, balances.KZT).catch(() => {});
  }, [balances.KZT]);

  const [language, setLanguage] = useState<Language>(() => loadJson('paygo_kaspi_lang', 'kk'));
  const [currency, setCurrency] = useState<Currency>(() => loadJson('paygo_kaspi_curr', 'KZT'));
  const [theme, setTheme] = useState<ThemeMode>(() => loadJson('paygo_kaspi_theme', 'light'));
  const [activeModule, setActiveModule] = useState<ActiveModule>('home');
  const [selectedCategory, setSelectedCategory] = useState<SuperAppCategory | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<MobileOperatorId | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [voiceSearchOpen, setVoiceSearchOpen] = useState(false);
  const [visualSearchOpen, setVisualSearchOpen] = useState(false);
  const [visualSearchSeed, setVisualSearchSeed] = useState<{
    previewUrl: string;
    fileName: string;
  } | null>(null);
  const [aiChatOpen, setAiChatOpen] = useState(false);
  const [messageThread, setMessageThread] = useState<MessageThreadId | undefined>(undefined);

  // Liveness Biometric state (reusable for Profile Security AND important financial approvals)
  const [biometricOpen, setBiometricOpen] = useState(false);
  const [biometricPurpose, setBiometricPurpose] = useState<string | undefined>(undefined);
  const biometricCallbackRef = useRef<(() => void) | null>(null);

  // PAYGO Pay (Business Mode) state
  const [businessMode, setBusinessMode] = useState<boolean>(() =>
    loadJson('paygo_business_mode_v1', false)
  );
  const [businessProducts, setBusinessProducts] = useState<BusinessProduct[]>(() =>
    loadJson('paygo_business_products_v1', [])
  );
  const [businessSales, setBusinessSales] = useState<BusinessSaleRecord[]>(() =>
    loadJson('paygo_business_sales_v1', [])
  );

  // Security PIN Lock (My Bank & Profile only — Home opens immediately)
  const [isBankUnlocked, setIsBankUnlocked] = useState(false);
  const [isProfileUnlocked, setIsProfileUnlocked] = useState(false);
  const [pinPromptTarget, setPinPromptTarget] = useState<PinPromptTarget | 'none'>('none');
  const [hideBalanceOnStart, setHideBalanceOnStart] = useState<boolean>(() =>
    loadJson('pg_hide_bal_start', false)
  );
  const [showBalance, setShowBalance] = useState<boolean>(() => {
    const hideStart = loadJson('pg_hide_bal_start', false);
    if (hideStart) return false;
    return loadJson('paygo_show_balance_v1', true);
  });
  const [confirmTransfersWithPin, setConfirmTransfersWithPin] = useState<boolean>(() =>
    loadJson('pg_confirm_tx_pin', true)
  );
  const [dailyLimit, setDailyLimit] = useState<number>(() =>
    loadJson('pg_limit', 500000)
  );
  const [cardFrozen, setCardFrozen] = useState<boolean>(() =>
    loadJson('paygo_card_blocked', false)
  );
  const [twoFactorAuth, setTwoFactorAuth] = useState<boolean>(() =>
    loadJson('pg_2fa', true)
  );
  const [sessions, setSessions] = useState<LoginSession[]>(() =>
    loadJson<LoginSession[]>('pg_sessions', [
      {
        id: '1',
        device: 'Smartphone / Web Browser (Current)',
        location: 'Алматы, Қазақстан',
        time: 'Қазір желіде',
        current: true,
      },
      {
        id: '2',
        device: 'Windows PC • Web PAYGO',
        location: 'Алматы, Қазақстан',
        time: 'Кеше, 18:40',
        current: false,
      },
    ])
  );
  const [pendingTx, setPendingTx] = useState<{
    order: OrderBooking;
    debitKzt: number;
    onConfirmed?: () => void;
  } | null>(null);
  const [txConfirmPin, setTxConfirmPin] = useState('');
  const [txPinError, setTxPinError] = useState(false);

  const [quickTopUpOpen, setQuickTopUpOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError: boolean } | null>(null);

  // Persisted multi-currency wallet balances
  const [balances, setBalances] = useState<WalletBalances>(() =>
    loadJson<WalletBalances>('paygo_kaspi_balances_v1', INITIAL_BALANCES)
  );
  const [orders, setOrders] = useState<OrderBooking[]>(() => {
    const raw = localStorage.getItem('paygo_kaspi_orders');
    if (raw === null) return [INITIAL_SEED_ORDER];
    try {
      return JSON.parse(raw) as OrderBooking[];
    } catch {
      return [INITIAL_SEED_ORDER];
    }
  });
  const [ads, setAds] = useState<ClassifiedListing[]>(() =>
    loadJson('paygo_kaspi_ads', INITIAL_CLASSIFIED_ADS)
  );

  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setSplashFading(true), 1700);
    const hideTimer = setTimeout(() => setShowSplash(false), 2000);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  const [user, setUser] = useState<UserProfile | null>(() => {
    const loggedOut = localStorage.getItem('paygo_kaspi_logged_out') === 'true';
    if (loggedOut) return null;
    return sanitizeLoadedUser(loadJson<UserProfile | null>('paygo_kaspi_user', DEFAULT_USER));
  });

  const [accounts, setAccounts] = useState<UserProfile[]>(() => {
    const saved = loadJson<UserProfile[]>('paygo_kaspi_accounts_v1', []);
    if (saved.length > 0) {
      return saved.map((a) => sanitizeLoadedUser(a) || DEFAULT_USER);
    }
    const initialUser = sanitizeLoadedUser(loadJson<UserProfile | null>('paygo_kaspi_user', DEFAULT_USER));
    return initialUser ? [initialUser] : [DEFAULT_USER];
  });

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_lang', JSON.stringify(language));
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_curr', JSON.stringify(currency));
  }, [currency]);

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_theme', JSON.stringify(theme));
    const applyTheme = () => {
      const isDark =
        theme === 'dark' ||
        (theme === 'system' &&
          typeof window !== 'undefined' &&
          window.matchMedia('(prefers-color-scheme: dark)').matches);
      document.documentElement.classList.toggle('dark', isDark);
    };
    applyTheme();
    if (theme === 'system' && typeof window !== 'undefined') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', applyTheme);
      return () => mq.removeEventListener('change', applyTheme);
    }
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_balances_v1', JSON.stringify(balances));
  }, [balances]);

  useEffect(() => {
    localStorage.setItem('paygo_show_balance_v1', JSON.stringify(showBalance));
  }, [showBalance]);

  useEffect(() => {
    localStorage.setItem('pg_hide_bal_start', JSON.stringify(hideBalanceOnStart));
  }, [hideBalanceOnStart]);

  useEffect(() => {
    localStorage.setItem('pg_confirm_tx_pin', JSON.stringify(confirmTransfersWithPin));
  }, [confirmTransfersWithPin]);

  useEffect(() => {
    localStorage.setItem('pg_limit', JSON.stringify(dailyLimit));
  }, [dailyLimit]);

  useEffect(() => {
    localStorage.setItem('paygo_card_blocked', JSON.stringify(cardFrozen));
  }, [cardFrozen]);

  useEffect(() => {
    localStorage.setItem('pg_2fa', JSON.stringify(twoFactorAuth));
  }, [twoFactorAuth]);

  useEffect(() => {
    localStorage.setItem('pg_sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    localStorage.setItem('paygo_kaspi_ads', JSON.stringify(ads));
  }, [ads]);

  useEffect(() => {
    localStorage.setItem('paygo_business_mode_v1', JSON.stringify(businessMode));
  }, [businessMode]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_business_products_v1', JSON.stringify(businessProducts));
    } catch {
      // Ignore quota errors
    }
  }, [businessProducts]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_business_sales_v1', JSON.stringify(businessSales));
    } catch {
      // Ignore quota errors
    }
  }, [businessSales]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_kaspi_accounts_v1', JSON.stringify(accounts));
    } catch {
      // Ignore storage quota overflow
    }
  }, [accounts]);

  useEffect(() => {
    if (user) {
      try {
        localStorage.setItem('paygo_kaspi_user', JSON.stringify(user));
        localStorage.removeItem('paygo_kaspi_logged_out');
      } catch {
        // Ignore storage quota overflow for large camera snapshots
      }
    }
  }, [user]);

  const todayRevenueKzt = useMemo(() => {
    const todayIso = new Date().toISOString().slice(0, 10);
    return businessSales
      .filter((s) => s.dateIso === todayIso)
      .reduce((acc, s) => acc + s.amountKzt, 0);
  }, [businessSales]);

  const handleSaveUser = (updated: UserProfile) => {
    setUser(updated);
    setAccounts((prev) => {
      const exists = prev.some((a) => a.memberId === updated.memberId);
      if (!exists) return [updated, ...prev];
      return prev.map((a) => (a.memberId === updated.memberId ? updated : a));
    });
  };

  const handleAddAccount = (newAcc: UserProfile) => {
    setAccounts((prev) => {
      const filtered = prev.filter((a) => a.memberId !== newAcc.memberId);
      return [newAcc, ...filtered];
    });
    setUser(newAcc);
  };

  const handleSwitchAccount = (memberId: string) => {
    const found = accounts.find((a) => a.memberId === memberId);
    if (found) {
      setUser(found);
      setIsBankUnlocked(false);
      setIsProfileUnlocked(false);
      localStorage.removeItem('paygo_kaspi_logged_out');
    }
  };

  const handleDeleteAccount = (memberId: string) => {
    const remaining = accounts.filter((a) => a.memberId !== memberId);
    setAccounts(remaining);
    setIsBankUnlocked(false);
    setIsProfileUnlocked(false);
    if (remaining.length > 0) {
      setUser(remaining[0]);
    } else {
      localStorage.setItem('paygo_kaspi_logged_out', 'true');
      localStorage.removeItem('paygo_kaspi_user');
      setUser(null);
    }
  };

  const requestBiometric = (purposeTitle?: string, onSuccess?: () => void) => {
    setBiometricPurpose(purposeTitle);
    biometricCallbackRef.current = onSuccess || null;
    setBiometricOpen(true);
  };

  const handleBiometricVerified = (photoDataUrl: string) => {
    const verifiedAt = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const base = user || DEFAULT_USER;
    handleSaveUser({
      ...base,
      biometricVerified: true,
      biometricLoginEnabled: true,
      biometricPhotoUrl: photoDataUrl,
      biometricVerifiedAt: verifiedAt,
      avatarUrl: base.avatarUrl || photoDataUrl,
    });
    if (biometricCallbackRef.current) {
      const cb = biometricCallbackRef.current;
      biometricCallbackRef.current = null;
      cb();
    }
  };

  const notify = (text: string, isError = false) => {
    setToast({ text, isError });
    setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const totalBalanceKzt = useMemo(
    () =>
      balances.KZT +
      convertCurrency(balances.USD, 'USD', 'KZT') +
      convertCurrency(balances.EUR, 'EUR', 'KZT'),
    [balances]
  );

  const executeDebitOrder = (order: OrderBooking, debitKzt: number) => {
    setBalances((prev) => {
      if (order.currency === 'KZT' && prev.KZT >= order.amount) {
        return { ...prev, KZT: Math.max(0, Math.round(prev.KZT - order.amount)) };
      }
      const totalNow =
        prev.KZT +
        convertCurrency(prev.USD, 'USD', 'KZT') +
        convertCurrency(prev.EUR, 'EUR', 'KZT');
      const remainingKzt = Math.max(0, Math.round(totalNow - debitKzt));
      return { KZT: remainingKzt, USD: 0, EUR: 0 };
    });
    setOrders((prev) => [{ ...order, direction: 'out' }, ...prev]);
    notify(
      language === 'kk'
        ? 'Операция сәтті расталды!'
        : language === 'ru'
          ? 'Операция успешно подтверждена!'
          : 'Operation confirmed!'
    );
  };saveTransaction(activeUserId, newOrder.subServiceTitle?.kk || newOrder.provider, newOrder.direction === 'out' ? -newOrder.amount : newOrder.amount, { order: newOrder });


  const handleRecordOrder = (order: OrderBooking, onConfirmed?: () => void): boolean => {
    const isIncoming =
      order.direction === 'in' ||
      order.categoryId === 'card-topup' ||
      order.categoryId === 'visa-phone-topup';
    const isNonDebit = NON_DEBIT_CATEGORIES.has(order.categoryId);

    if (isIncoming && order.amount > 0) {
      const addKzt = convertCurrency(order.amount, order.currency, 'KZT');
      setBalances((prev) => ({
        ...prev,
        KZT: Math.round(prev.KZT + addKzt),
      }));
      setOrders((prev) => [{ ...order, direction: 'in' }, ...prev]);
      notify(
        language === 'kk'
          ? 'Шот сәтті толтырылды!'
          : language === 'ru'
            ? 'Счёт успешно пополнен!'
            : 'Account topped up!'
      );
      onConfirmed?.();
      return true;
    }

    if (!isNonDebit && order.amount > 0) {
      if (cardFrozen) {
        notify(
          language === 'kk'
            ? 'Карта уақытша бұғатталған! Қауіпсіздік бөлімінен ашыңыз.'
            : language === 'ru'
              ? 'Карта временно заблокирована! Разблокируйте в разделе безопасности.'
              : 'Card is temporarily frozen! Unfreeze it in Security settings.',
          true
        );
        return false;
      }

      const debitKzt = convertCurrency(order.amount, order.currency, 'KZT');
      if (debitKzt > totalBalanceKzt + 0.01) {
        notify(
          language === 'kk'
            ? 'Қаражат жеткіліксіз!'
            : language === 'ru'
              ? 'Недостаточно средств!'
              : 'Insufficient funds!',
          true
        );
        return false;
      }

      if (debitKzt > dailyLimit) {
        notify(
          language === 'kk'
            ? `Тәуліктік лимиттен (${dailyLimit.toLocaleString()} ₸) асып кетті!`
            : language === 'ru'
              ? `Превышен суточный лимит (${dailyLimit.toLocaleString()} ₸)!`
              : `Exceeds daily limit (${dailyLimit.toLocaleString()} ₸)!`,
          true
        );
        return false;
      }

      if (confirmTransfersWithPin) {
        setPendingTx({ order, debitKzt, onConfirmed });
        setTxConfirmPin('');
        setTxPinError(false);
        return false;
      }

      executeDebitOrder(order, debitKzt);
      onConfirmed?.();
      return true;
    }

    setOrders((prev) => [order, ...prev]);
    notify(
      language === 'kk'
        ? 'Операция сәтті орындалды!'
        : language === 'ru'
          ? 'Операция выполнена успешно!'
          : 'Operation successful!'
    );
    onConfirmed?.();
    return true;
  };

  const handleTxPinDigit = (digit: string) => {
    if (!pendingTx || txConfirmPin.length >= 4 || txPinError) return;
    const next = txConfirmPin + digit;
    setTxConfirmPin(next);
    if (next.length === 4) {
      const expected = user?.pinCode || '1234';
      if (next === expected) {
        const tx = pendingTx;
        setPendingTx(null);
        setTxConfirmPin('');
        setTxPinError(false);
        executeDebitOrder(tx.order, tx.debitKzt);
        tx.onConfirmed?.();
      } else {
        setTxPinError(true);
        notify(
          language === 'kk'
            ? 'Растау PIN-коды қате!'
            : language === 'ru'
              ? 'Неверный PIN-код подтверждения!'
              : 'Incorrect confirmation PIN!',
          true
        );
        setTimeout(() => {
          setTxConfirmPin('');
          setTxPinError(false);
        }, 500);
      }
    }
  };

  const handleAddAd = (ad: ClassifiedListing) => {
    setAds((prev) => [ad, ...prev]);
  };

  const handleDeleteAd = (adId: string) => {
    setAds((prev) => prev.filter((a) => a.id !== adId));
  };

  const handleLogout = () => {
    localStorage.setItem('paygo_kaspi_logged_out', 'true');
    setIsBankUnlocked(false);
    setIsProfileUnlocked(false);
    setUser(null);
  };

  const openModule = (mod: ActiveModule) => {
    if (mod === 'bank' && !isBankUnlocked) {
      setPinPromptTarget('bank');
      return;
    }
    if (mod === 'profile' && user && !isProfileUnlocked) {
      setPinPromptTarget('profile');
      return;
    }
    setSelectedCategory(null);
    if (mod !== 'payments') setSelectedOperator(null);
    if (mod !== 'messages') setMessageThread(undefined);
    setActiveModule(mod);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMessagesThread = (threadId: MessageThreadId) => {
    setSelectedCategory(null);
    setSelectedOperator(null);
    setMessageThread(threadId);
    setActiveModule('messages');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectOperator = (opId: MobileOperatorId) => {
    setSelectedCategory(null);
    setSelectedOperator(opId);
    setActiveModule('payments');
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (cat: SuperAppCategory) => {
    if (cat.id === 'food') {
      openModule('food');
      return;
    }
    setSelectedCategory(cat);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeBottomTab: NavTab =
    activeModule === 'qr'
      ? 'qr'
      : activeModule === 'messages'
        ? 'messages'
        : activeModule === 'profile'
          ? 'profile'
          : activeModule === 'services' || activeModule === 'gov' || selectedCategory !== null
            ? 'services'
            : 'home';

  const handleBottomTabSelect = (tab: NavTab) => {
    if (tab === 'profile' && user && !isProfileUnlocked) {
      setPinPromptTarget('profile');
      return;
    }
    setSelectedCategory(null);
    setSelectedOperator(null);
    setSearchQuery('');
    setActiveModule(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const completePinTargetUnlock = (target: PinPromptTarget) => {
    if (hideBalanceOnStart) setShowBalance(false);
    setPinPromptTarget('none');
    setSelectedCategory(null);
    setSelectedOperator(null);
    setSearchQuery('');
    if (target === 'bank') {
      setIsBankUnlocked(true);
      setActiveModule('bank');
    } else {
      setIsProfileUnlocked(true);
      setActiveModule('profile');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F5F5F7] dark:bg-[#0B1120] text-[#1A1A1A] dark:text-slate-100 flex flex-col">
      {toast && (
        <div
          role="status"
          className={`fixed top-16 left-1/2 -translate-x-1/2 z-[120] px-4 py-2.5 rounded-2xl shadow-xl text-xs sm:text-sm font-bold flex items-center gap-2 border backdrop-blur-md transition-all ${
            toast.isError
              ? 'bg-red-600/95 text-white border-red-400'
              : 'bg-emerald-600/95 text-white border-emerald-400'
          }`}
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span className="whitespace-nowrap">{toast.text}</span>
        </div>
      )}

      {showSplash && (
        <div
          aria-label="PAYGOWORLD"
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-gradient-to-br from-[#0F2460] via-[#1D4ED8] to-[#3B82F6] text-white px-6 transition-opacity duration-300 ${
            splashFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-white/15 blur-3xl" />
            <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#60A5FA]/30 blur-3xl" />
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-white/15 backdrop-blur-md border border-white/30 shadow-2xl flex items-center justify-center mb-6">
              <span className="text-3xl sm:text-4xl font-black tracking-tight text-white">PG</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-[0.14em] text-white drop-shadow-md select-none">
              PAYGOWORLD
            </h1>

            <p className="mt-3 text-xs sm:text-sm font-semibold tracking-[0.22em] text-blue-100/90 uppercase">
              ONE APP · ONE WORLD
            </p>

            <div className="mt-8 w-36 h-1 rounded-full bg-white/25 overflow-hidden">
              <div className="h-full w-full bg-white rounded-full animate-pulse" />
            </div>
          </div>
        </div>
      )}

      <KaspiTopBar
        language={language}
        onLanguageChange={setLanguage}
        currency={currency}
        onCurrencyChange={setCurrency}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (q && activeModule !== 'home') {
            setSelectedCategory(null);
            setActiveModule('home');
          }
        }}
        ordersCount={orders.length}
        onBrandClick={() => openModule('home')}
        onNotificationsClick={() => openMessagesThread('notifications')}
        onOpenVoiceSearch={() => setVoiceSearchOpen(true)}
        onOpenVisualSearch={(photoData) => {
          setVisualSearchSeed(photoData || null);
          setVisualSearchOpen(true);
        }}
        onOpenAiChat={() => setAiChatOpen(true)}
      />

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-5 pt-4 sm:pt-6 pb-8">
        {selectedCategory ? (
          <KaspiCategoryDetailView
            category={selectedCategory}
            language={language}
            currency={currency}
            user={user}
            onBack={() => setSelectedCategory(null)}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'home' ? (
          <KaspiHomeView
            language={language}
            currency={currency}
            balances={balances}
            showBalance={showBalance}
            onToggleShowBalance={() => setShowBalance((prev) => !prev)}
            onOpenTopUp={() => setQuickTopUpOpen(true)}
            searchQuery={searchQuery}
            businessMode={businessMode}
            todayRevenueKzt={todayRevenueKzt}
            onToggleBusinessMode={(enabled) => setBusinessMode(enabled)}
            onOpenAiChat={() => setAiChatOpen(true)}
            onOpenModule={openModule}
            onSelectOperator={handleSelectOperator}
            onSelectCategory={handleSelectCategory}
          />
        ) : activeModule === 'qr' ? (
          <KaspiQrView
            language={language}
            currency={currency}
            user={user}
            availableBalanceKzt={totalBalanceKzt}
            onInsufficientBalance={() =>
              notify(
                language === 'kk'
                  ? 'Қаражат жеткіліксіз!'
                  : language === 'ru'
                    ? 'Недостаточно средств!'
                    : 'Insufficient funds!',
                true
              )
            }
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'bank' ? (
          <KaspiBankView
            language={language}
            currency={currency}
            balances={balances}
            showBalance={showBalance}
            onToggleShowBalance={() => setShowBalance((prev) => !prev)}
            cardBlocked={cardFrozen}
            onToggleCardBlocked={() => setCardFrozen((prev) => !prev)}
            orders={orders}
            user={user}
            onSaveUser={handleSaveUser}
            onOpenBiometric={() => requestBiometric()}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'payments' ? (
          <KaspiPaymentsView
            language={language}
            currency={currency}
            user={user}
            orders={orders}
            initialOperator={selectedOperator}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'transfers' ? (
          <KaspiTransfersView
            language={language}
            currency={currency}
            user={user}
            orders={orders}
            availableBalanceKzt={totalBalanceKzt}
            onInsufficientBalance={() =>
              notify(
                language === 'kk'
                  ? 'Қаражат жеткіліксіз!'
                  : language === 'ru'
                    ? 'Недостаточно средств!'
                    : 'Insufficient funds!',
                true
              )
            }
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
            onRequireBiometric={(purpose, onSuccess) => requestBiometric(purpose, onSuccess)}
          />
        ) : activeModule === 'shop' ? (
          <KaspiShopView
            language={language}
            currency={currency}
            user={user}
            businessProducts={businessProducts}
            onAddBusinessProduct={(prod) => setBusinessProducts((prev) => [prod, ...prev])}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'pharmacy' ? (
          <KaspiPharmacyView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'food' ? (
          <KaspiFoodView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'travel' ? (
          <KaspiTravelView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'classifieds' ? (
          <KaspiClassifiedsView
            language={language}
            currency={currency}
            user={user}
            ads={ads}
            onAddAd={handleAddAd}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'guide' ? (
          <KaspiGuideView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onDone={() => openModule('home')}
            onOpenModule={openModule}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'promo' ? (
          <KaspiPromoView
            language={language}
            currency={currency}
            onBack={() => openModule('home')}
            onOpenModule={openModule}
          />
        ) : activeModule === 'jobs' ? (
          <KaspiJobsView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : activeModule === 'maps' ? (
          <KaspiMapsView
            language={language}
            onBack={() => openModule('home')}
            onOpenModule={openModule}
          />
        ) : activeModule === 'business' ? (
          <KaspiBusinessView
            language={language}
            currency={currency}
            user={user}
            businessMode={businessMode}
            onToggleBusinessMode={setBusinessMode}
            products={businessProducts}
            onAddProduct={(prod) => setBusinessProducts((prev) => [prod, ...prev])}
            onToggleProductStock={(id) =>
              setBusinessProducts((prev) =>
                prev.map((p) => (p.id === id ? { ...p, inStock: !p.inStock } : p))
              )
            }
            onDeleteProduct={(id) =>
              setBusinessProducts((prev) => prev.filter((p) => p.id !== id))
            }
            sales={businessSales}
            onRecordSale={(sale) => setBusinessSales((prev) => [sale, ...prev])}
            onRecordOrder={handleRecordOrder}
            onRequireBiometric={(purpose, onSuccess) => requestBiometric(purpose, onSuccess)}
            onBack={() => openModule('home')}
            onOpenShop={() => openModule('shop')}
          />
        ) : activeModule === 'messages' ? (
          <KaspiMessagesView
            language={language}
            orders={orders}
            businessMode={businessMode}
            initialThreadId={messageThread}
            onOpenModule={openModule}
          />
        ) : activeModule === 'profile' ? (
          <KaspiProfileView
            language={language}
            onLanguageChange={setLanguage}
            currency={currency}
            theme={theme}
            onThemeChange={setTheme}
            businessMode={businessMode}
            onToggleBusinessMode={setBusinessMode}
            onOpenBusiness={() => openModule('business')}
            user={user}
            accounts={accounts}
            onSaveUser={handleSaveUser}
            onAddAccount={handleAddAccount}
            onSwitchAccount={handleSwitchAccount}
            onDeleteAccount={handleDeleteAccount}
            onOpenBiometric={() => requestBiometric()}
            onLockApp={() => {
              setIsBankUnlocked(false);
              setIsProfileUnlocked(false);
              setActiveModule('home');
              notify(
                language === 'kk'
                  ? '«Менің Банкім» мен Профиль құлыпталды'
                  : language === 'ru'
                    ? 'Доступ к Банку и Профилю заблокирован'
                    : 'Bank & Profile access locked'
              );
            }}
            confirmTransfersWithPin={confirmTransfersWithPin}
            onToggleConfirmTransfersWithPin={() => setConfirmTransfersWithPin((prev) => !prev)}
            hideBalanceOnStart={hideBalanceOnStart}
            onToggleHideBalanceOnStart={() => setHideBalanceOnStart((prev) => !prev)}
            dailyLimit={dailyLimit}
            onChangeDailyLimit={setDailyLimit}
            cardFrozen={cardFrozen}
            onToggleCardFrozen={() => setCardFrozen((prev) => !prev)}
            twoFactorAuth={twoFactorAuth}
            onToggleTwoFactorAuth={() => setTwoFactorAuth((prev) => !prev)}
            sessions={sessions}
            onTerminateSession={(id) =>
              setSessions((prev) => prev.filter((s) => s.id !== id))
            }
            onTerminateAllOtherSessions={() =>
              setSessions((prev) => prev.filter((s) => s.current))
            }
            onLogout={handleLogout}
            orders={orders}
            userAds={ads.filter((a) => a.isUserPosted)}
            onDeleteAd={handleDeleteAd}
            onOpenClassifieds={() => openModule('classifieds')}
          />
        ) : activeModule === 'gov' ? (
          <KaspiGovView
            language={language}
            currency={currency}
            user={user}
            onBack={() => openModule('home')}
            onRecordOrder={handleRecordOrder}
          />
        ) : (
          <KaspiServicesDirectoryView
            language={language}
            onSelectCategory={handleSelectCategory}
            onOpenPaygoGuide={() => openMessagesThread('paygo_guide')}
          />
        )}
      </main>

      <KaspiBottomNav
        activeTab={activeBottomTab}
        onSelectTab={handleBottomTabSelect}
        language={language}
        messagesCount={orders.length}
      />

      {voiceSearchOpen && (
        <VoiceSearchModal
          language={language}
          onClose={() => setVoiceSearchOpen(false)}
          onApplyQuery={(q) => {
            setSelectedCategory(null);
            setActiveModule('home');
            setSearchQuery(q);
          }}
        />
      )}

      {visualSearchOpen && (
        <VisualSearchModal
          language={language}
          currency={currency}
          initialPreviewUrl={visualSearchSeed?.previewUrl}
          initialFileName={visualSearchSeed?.fileName}
          onClose={() => {
            setVisualSearchOpen(false);
            setVisualSearchSeed(null);
          }}
          onNavigateModule={(mod) => {
            openModule(mod);
          }}
        />
      )}

      {biometricOpen && (
        <BiometricVerificationModal
          language={language}
          existingPhotoUrl={user?.biometricPhotoUrl}
          purposeTitle={biometricPurpose}
          onClose={() => {
            biometricCallbackRef.current = null;
            setBiometricPurpose(undefined);
            setBiometricOpen(false);
          }}
          onVerified={handleBiometricVerified}
        />
      )}

      {aiChatOpen && (
        <PaygoAiModal
          language={language}
          businessMode={businessMode}
          balanceKzt={totalBalanceKzt}
          businessRevenueKzt={todayRevenueKzt}
          onClose={() => setAiChatOpen(false)}
          onNavigateModule={(mod) => openModule(mod)}
        />
      )}

      {quickTopUpOpen && (
        <TopUpCardModal
          language={language}
          user={user}
          onClose={() => setQuickTopUpOpen(false)}
          onOpenAtms={() => {
            setQuickTopUpOpen(false);
            openModule('maps');
          }}
          onSubmitOrder={(params) => {
            const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
            const cName = (params.customerName || user?.name || 'PAYGOWORLD Client').trim();
            const cPhone = (params.customerPhone || user?.phone || '+7 (707) 555-88-90').trim();
            const { url, message } = buildWhatsAppOrderPayload({
              referenceCode,
              categoryNumber: 2,
              categoryTitle: params.categoryTitle[language],
              subServiceTitle: params.serviceTitle[language],
              provider: params.provider,
              customerName: cName,
              customerPhone: cPhone,
              quantity: 1,
              totalFormatted: formatMoney(params.amount, 'KZT', false),
              paymentMethodLabel: 'PAYGOWORLD Top-Up',
              details: params.details,
            });
            const detailMap: Record<string, string> = {};
            params.details.forEach((d) => {
              detailMap[d.label] = d.value;
            });
            handleRecordOrder({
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
              direction: 'in',
            });
          }}
        />
      )}
      {pendingTx && (
        <div
          className="fixed inset-0 z-[110] bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Transaction PIN Confirmation"
        >
          <div className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {language === 'kk'
                      ? 'Операцияны PIN-кодпен растау'
                      : language === 'ru'
                        ? 'Подтверждение операции PIN-кодом'
                        : 'Confirm Operation with PIN'}
                  </h2>
                  <p className="text-[11px] text-[#6B7280] dark:text-slate-400">
                    {pendingTx.order.subServiceTitle[language]} ·{' '}
                    <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-200">
                      {formatMoney(pendingTx.order.amount, pendingTx.order.currency, false)}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingTx(null);
                  setTxConfirmPin('');
                }}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center text-[#6B7280]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex justify-center gap-3.5 py-2">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                    txConfirmPin.length > i
                      ? txPinError
                        ? 'bg-red-500 border-red-500 scale-125'
                        : 'bg-[#2563EB] border-[#2563EB] scale-110'
                      : 'border-slate-300 dark:border-slate-600'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                <button
                  key={digit}
                  type="button"
                  onClick={() => handleTxPinDigit(digit)}
                  className="h-12 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 font-mono text-lg font-bold text-[#1A1A1A] dark:text-slate-100 active:scale-95 transition-transform"
                >
                  {digit}
                </button>
              ))}
              <div />
              <button
                type="button"
                onClick={() => handleTxPinDigit('0')}
                className="h-12 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 font-mono text-lg font-bold text-[#1A1A1A] dark:text-slate-100 active:scale-95 transition-transform"
              >
                0
              </button>
              <button
                type="button"
                onClick={() => setTxConfirmPin((prev) => prev.slice(0, -1))}
                aria-label="Delete"
                className="h-12 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#6B7280] dark:text-slate-300 flex items-center justify-center active:scale-95 transition-transform"
              >
                <Delete className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {!showSplash && pinPromptTarget !== 'none' && (
        <PinLockScreen
          target={pinPromptTarget}
          language={language}
          onLanguageChange={setLanguage}
          expectedPin={user?.pinCode || '1234'}
          userName={user?.name}
          biometryEnabled={user?.biometricLoginEnabled ?? true}
          onClose={() => setPinPromptTarget('none')}
          onUnlock={() => completePinTargetUnlock(pinPromptTarget)}
          onTriggerBiometric={() => {
            const activeTarget = pinPromptTarget;
            requestBiometric(
              activeTarget === 'bank'
                ? language === 'ru'
                  ? 'Доступ к «Мой Банк»'
                  : language === 'kk'
                    ? '«Менің Банкім» бөліміне кіру'
                    : 'Unlock My Bank'
                : language === 'ru'
                  ? 'Доступ к «Профиль и Настройки»'
                  : language === 'kk'
                    ? '«Профиль және Баптаулар» бөліміне кіру'
                    : 'Unlock Profile & Settings',
              () => {
                setBiometricOpen(false);
                completePinTargetUnlock(activeTarget);
              }
            );
          }}
        />
      )}
    </div>
  );
}