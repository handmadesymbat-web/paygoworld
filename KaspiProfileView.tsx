import { ChangeEvent, FormEvent, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Edit3,
  EyeOff,
  Fingerprint,
  Globe,
  History,
  ImagePlus,
  KeyRound,
  Lock,
  LogOut,
  MapPin,
  Megaphone,
  Monitor,
  Moon,
  Phone,
  Plus,
  Receipt,
  ScanFace,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Smartphone,
  Sun,
  Trash2,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  ClassifiedListing,
  Currency,
  Language,
  LoginSession,
  OrderBooking,
  ThemeMode,
  TrustedContact,
  UserProfile,
} from '../types';
import { KASPI_LANGUAGE_LABELS, tr } from '../data/kaspiData';
import { CLASSIFIED_CATEGORIES, KZ_CITIES } from '../data/classifiedsData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { PhoneInputKZ } from './PhoneInputKZ';

type ProfileTab = 'account' | 'orders' | 'ads';

const AVATAR_PRESETS = [
  { id: 'blue', bg: 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white' },
  { id: 'red', bg: 'bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white' },
  { id: 'dark', bg: 'bg-[#0F172A] text-white' },
  { id: 'gold', bg: 'bg-[#D4AF37] text-[#1A1A1A]' },
  { id: 'emerald', bg: 'bg-[#0EA5E9] text-white' },
];

const P_COPY = {
  title: { kk: 'Профиль және Баптаулар', ru: 'Профиль и Настройки', en: 'Profile & Settings' },
  individualBadge: { kk: 'Жеке тұлға', ru: 'Физическое лицо', en: 'Individual' },
  addImage: { kk: 'Сурет қосу', ru: 'Добавить изображение', en: 'Add Image' },
  addAccount: { kk: 'Аккаунт қосу', ru: 'Добавить аккаунт', en: 'Add Account' },
  switchAccount: { kk: 'Аккаунттар', ru: 'Аккаунты', en: 'Accounts' },
  activeLabel: { kk: 'Белсенді', ru: 'Активен', en: 'Active' },
  editProfile: { kk: 'Өзгерту', ru: 'Изменить', en: 'Edit' },
  saveProfile: { kk: 'Сақтау', ru: 'Сохранить', en: 'Save' },
  cancel: { kk: 'Болдырмау', ru: 'Отмена', en: 'Cancel' },
  tabs: {
    account: { kk: 'Баптаулар және Қауіпсіздік', ru: 'Настройки и Безопасность', en: 'Settings & Security' },
    orders: { kk: 'Менің тапсырыстарым', ru: 'Мои заказы', en: 'My Orders' },
    ads: { kk: 'Менің жарнамаларым', ru: 'Мои объявления', en: 'My Posted Ads' },
  },
  appSettingsTitle: {
    kk: 'Қосымша баптаулары',
    ru: 'Настройки приложения',
    en: 'App Settings',
  },
  pushLabel: { kk: 'Push-хабарламалар', ru: 'Push-уведомления', en: 'Push Notifications' },
  pushDesc: {
    kk: 'Аударымдар, тапсырыстар мен жеңілдіктер туралы ескертулер',
    ru: 'Мгновенные уведомления о переводах, заказах и акциях',
    en: 'Instant alerts for transfers, orders, and offers',
  },
  langLabel: { kk: 'Қосымша тілі', ru: 'Язык приложения', en: 'App Language' },
  themeLabel: { kk: 'Қосымша тақырыбы', ru: 'Тема приложения', en: 'App Theme' },
  themes: {
    light: { kk: 'Жарық', ru: 'Светлая', en: 'Light' },
    dark: { kk: 'Қараңғы', ru: 'Темная', en: 'Dark' },
    system: { kk: 'Жүйелік', ru: 'Системная', en: 'System' },
  },
  securityTitle: {
    kk: 'Қауіпсіздік және қолжетімділік',
    ru: 'Безопасность и доступ',
    en: 'Security & Access',
  },
  trustedContacts: {
    kk: 'Сенімді контактілер',
    ru: 'Доверенные контакты',
    en: 'Trusted Contacts',
  },
  trustedDesc: {
    kk: 'Төтенше жағдайлар мен растаулар үшін сенімді нөмірлер',
    ru: 'Экстренные и доверенные номера для защиты аккаунта',
    en: 'Emergency and trusted numbers for account recovery',
  },
  addContactBtn: { kk: 'Байланыс қосу', ru: 'Добавить доверенный контакт', en: 'Add Trusted Contact' },
  pinTitle: { kk: 'Кіру кодын өзгерту (4 сан)', ru: 'Изменить код доступа', en: 'Change Access PIN' },
  pinDesc: {
    kk: 'Қосымшаға кіру үшін 4 таңбалы PIN-код',
    ru: '4-значный PIN-код для быстрого входа и подтверждений',
    en: '4-digit PIN code for quick unlock and approvals',
  },
  pinBtn: { kk: 'PIN-кодты өзгерту', ru: 'Сменить PIN-код', en: 'Update PIN' },
  bioSwitchTitle: {
    kk: 'Бейне-биометрия (Liveness) / Face ID',
    ru: 'Видео-биометрия (Liveness) / Face ID',
    en: 'Video Biometrics (Liveness) / Face ID',
  },
  bioVerified: { kk: 'Бейне-биометрия расталды ✓', ru: 'Видео-биометрия пройдена ✓', en: 'Liveness Check Passed ✓' },
  bioSetupBtn: { kk: 'Бейне-биометриядан өту', ru: 'Пройти видео-биометрию', en: 'Run Liveness Check' },
  businessSwitchTitle: {
    kk: 'PAYGO Pay (Бизнес режимі)',
    ru: 'PAYGO Pay (Для бизнеса)',
    en: 'PAYGO Pay (Business Mode)',
  },
  businessSwitchDesc: {
    kk: 'QR төлем қабылдау, тауарлар мен түсім есебі',
    ru: 'Приём оплаты по PAYGO QR, витрина товаров и выручка',
    en: 'Accept QR payments, store listings & revenue tracker',
  },
  businessOpenBtn: {
    kk: 'PAYGO Pay ашу',
    ru: 'Открыть PAYGO Pay',
    en: 'Open PAYGO Pay',
  },
  changePhoneTitle: {
    kk: 'Телефон нөмірін өзгерту',
    ru: 'Изменить номер телефона',
    en: 'Change Phone Number',
  },
  changePhoneDesc: {
    kk: 'SMS-код арқылы жаңа нөмірді байланыстыру',
    ru: 'Привязка нового номера телефона через подтверждение SMS-кодом',
    en: 'Link a new mobile number via SMS verification code',
  },
  changePhoneBtn: { kk: 'Нөмірді өзгерту', ru: 'Изменить номер', en: 'Change Number' },
  logoutBtn: { kk: 'Шығу', ru: 'Выйти', en: 'Sign Out' },
  deleteAccountBtn: {
    kk: 'Тіркелгіні жою',
    ru: 'Удалить учетную запись',
    en: 'Delete Account',
  },
  deleteConfirmTitle: {
    kk: 'Тіркелгіні жоюды растау',
    ru: 'Удалить учетную запись?',
    en: 'Delete Account?',
  },
  deleteConfirmDesc: {
    kk: 'Барлық жеке деректер, сенімді контактілер мен ағымдағы сессия өшіріледі. Бұл әрекетті қайтару мүмкін емес.',
    ru: 'Ваши данные профиля, PIN-код и доверенные контакты для этого аккаунта будут удалены без возможности восстановления.',
    en: 'Your profile details, PIN code, and trusted contacts for this account will be permanently removed.',
  },
  deleteConfirmAction: {
    kk: 'Иә, тіркелгіні жою',
    ru: 'Да, удалить аккаунт',
    en: 'Yes, Delete Account',
  },
  fields: {
    fullName: { kk: 'Аты-жөні', ru: 'Имя пользователя', en: 'Full Name' },
    phone: { kk: 'Телефон нөмірі', ru: 'Номер телефона', en: 'Phone Number' },
    iin: { kk: 'ЖСН (12 сан)', ru: 'ИИН (12 цифр)', en: 'IIN (12 digits)' },
    city: { kk: 'Қала', ru: 'Город', en: 'City' },
    email: { kk: 'Email', ru: 'Email', en: 'Email' },
  },
  emptyOrders: {
    kk: 'Әзірге тапсырыстар мен өтінімдер жоқ.',
    ru: 'Заказов и заявок пока нет.',
    en: 'No orders or applications submitted yet.',
  },
  emptyAds: {
    kk: 'Сіз әлі жарнама жариялаған жоқсыз.',
    ru: 'Вы ещё не размещали объявления.',
    en: 'You have not posted any ads yet.',
  },
  goPostAd: { kk: '+ Жарнама беру', ru: '+ Подать объявление', en: '+ Post an Ad' },
  authTitle: { kk: 'PAYGO.WORLD-қа кіру немесе тіркелу', ru: 'Вход или регистрация в PAYGO.WORLD', en: 'Sign In or Register on PAYGO.WORLD' },
  authSubtitle: {
    kk: 'Тапсырыстарыңыз, баптауларыңыз және жеке деректеріңіз бір жерде сақталады.',
    ru: 'Ваши заказы, объявления и настройки безопасности в едином профиле.',
    en: 'Keep your orders, ads, and security settings synced in one account.',
  },
  authBtn: { kk: 'Кіру / Тіркелу', ru: 'Войти / Зарегистрироваться', en: 'Sign In / Register' },
};

interface KaspiProfileViewProps {
  language: Language;
  onLanguageChange: (lang: Language) => void;
  currency: Currency;
  theme: ThemeMode;
  onThemeChange: (t: ThemeMode) => void;
  businessMode: boolean;
  onToggleBusinessMode: (enabled: boolean) => void;
  onOpenBusiness: () => void;
  user: UserProfile | null;
  accounts: UserProfile[];
  onSaveUser: (u: UserProfile) => void;
  onAddAccount: (u: UserProfile) => void;
  onSwitchAccount: (memberId: string) => void;
  onDeleteAccount: (memberId: string) => void;
  onOpenBiometric: () => void;
  onLockApp?: () => void;
  confirmTransfersWithPin?: boolean;
  onToggleConfirmTransfersWithPin?: () => void;
  hideBalanceOnStart?: boolean;
  onToggleHideBalanceOnStart?: () => void;
  dailyLimit?: number;
  onChangeDailyLimit?: (limit: number) => void;
  cardFrozen?: boolean;
  onToggleCardFrozen?: () => void;
  twoFactorAuth?: boolean;
  onToggleTwoFactorAuth?: () => void;
  sessions?: LoginSession[];
  onTerminateSession?: (id: string) => void;
  onTerminateAllOtherSessions?: () => void;
  onLogout: () => void;
  orders: OrderBooking[];
  userAds: ClassifiedListing[];
  onDeleteAd: (id: string) => void;
  onOpenClassifieds: () => void;
}

export function KaspiProfileView({
  language,
  onLanguageChange,
  currency,
  theme,
  onThemeChange,
  businessMode,
  onToggleBusinessMode,
  onOpenBusiness,
  user,
  accounts,
  onSaveUser,
  onAddAccount,
  onSwitchAccount,
  onDeleteAccount,
  onOpenBiometric,
  onLockApp,
  confirmTransfersWithPin = true,
  onToggleConfirmTransfersWithPin,
  hideBalanceOnStart = false,
  onToggleHideBalanceOnStart,
  dailyLimit = 500000,
  onChangeDailyLimit,
  cardFrozen = false,
  onToggleCardFrozen,
  twoFactorAuth = true,
  onToggleTwoFactorAuth,
  sessions = [],
  onTerminateSession,
  onTerminateAllOtherSessions,
  onLogout,
  orders,
  userAds,
  onDeleteAd,
  onOpenClassifieds,
}: KaspiProfileViewProps) {
  const [activeTab, setActiveTab] = useState<ProfileTab>('account');
  const [isEditing, setIsEditing] = useState(false);

  // Auth / Edit fields
  const [nameInput, setNameInput] = useState(user?.name || '');
  const [phoneInput, setPhoneInput] = useState(user?.phone ? formatKzPhone(user.phone) : '');
  const [iinInput, setIinInput] = useState(user?.iin || '950412300412');
  const [cityInput, setCityInput] = useState(user?.city || 'Алматы');
  const [emailInput, setEmailInput] = useState(user?.email || 'member@paygo.world');

  // Modals & Interactive Security Flows
  const [contactAd, setContactAd] = useState<ClassifiedListing | null>(null);
  const [copiedAdPhone, setCopiedAdPhone] = useState(false);
  const [addAccountOpen, setAddAccountOpen] = useState(false);
  const [newAccName, setNewAccName] = useState('');
  const [newAccPhone, setNewAccPhone] = useState('');
  const [newAccCity, setNewAccCity] = useState('Алматы');

  const [trustedModalOpen, setTrustedModalOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactRelation, setContactRelation] = useState(
    language === 'kk' ? 'Отбасы' : language === 'ru' ? 'Семья' : 'Family'
  );

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMessage, setPinMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [phoneModalOpen, setPhoneModalOpen] = useState(false);
  const [phoneStep, setPhoneStep] = useState<'enter' | 'verify'>('enter');
  const [nextPhone, setNextPhone] = useState('');
  const [generatedSmsCode, setGeneratedSmsCode] = useState('');
  const [smsCodeInput, setSmsCodeInput] = useState('');
  const [phoneMessage, setPhoneMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const [limitModalOpen, setLimitModalOpen] = useState(false);
  const [limitDraft, setLimitDraft] = useState(dailyLimit);
  const [devicesModalOpen, setDevicesModalOpen] = useState(false);

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [toastNotice, setToastNotice] = useState('');

  const showToast = (msg: string) => {
    setToastNotice(msg);
    setTimeout(() => setToastNotice(''), 2500);
  };

  const handleAvatarUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSaveUser({ ...user, avatarUrl: reader.result });
        showToast(language === 'ru' ? 'Изображение профиля обновлено' : 'Profile photo updated');
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePresetAvatar = (presetId: string) => {
    if (!user) return;
    onSaveUser({ ...user, avatarUrl: undefined, avatarPreset: presetId });
  };

  const handleAuthSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!nameInput.trim() || !phoneInput.trim()) return;
    onAddAccount({
      name: nameInput.trim(),
      phone: phoneInput.trim(),
      iin: iinInput.replace(/\D/g, '').slice(0, 12) || '950412300412',
      city: cityInput || 'Алматы',
      email: emailInput.trim() || 'member@paygo.world',
      memberId: `PGW-${Math.floor(100000 + Math.random() * 899999)}`,
      avatarPreset: 'red',
      statusLabel: P_COPY.individualBadge,
      pushEnabled: true,
      biometricLoginEnabled: false,
      trustedContacts: [],
    });
  };

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!user || !nameInput.trim() || !phoneInput.trim()) return;
    onSaveUser({
      ...user,
      name: nameInput.trim(),
      phone: phoneInput.trim(),
      iin: iinInput.replace(/\D/g, '').slice(0, 12),
      city: cityInput,
      email: emailInput.trim(),
      statusLabel: user.statusLabel || P_COPY.individualBadge,
    });
    setIsEditing(false);
    showToast(language === 'ru' ? 'Профиль сохранён' : 'Profile saved');
  };

  const handleCreateExtraAccount = (e: FormEvent) => {
    e.preventDefault();
    if (!newAccName.trim() || !newAccPhone.trim()) return;
    const created: UserProfile = {
      name: newAccName.trim(),
      phone: newAccPhone.trim(),
      email: `${newAccName.trim().toLowerCase().replace(/\s+/g, '.')}@paygo.world`,
      city: newAccCity,
      iin: String(Math.floor(100000000000 + Math.random() * 899999999999)),
      memberId: `PGW-${Math.floor(100000 + Math.random() * 899999)}`,
      avatarPreset: 'dark',
      statusLabel: P_COPY.individualBadge,
      pushEnabled: true,
      biometricLoginEnabled: false,
      trustedContacts: [],
    };
    onAddAccount(created);
    setNewAccName('');
    setNewAccPhone('');
    setAddAccountOpen(false);
    showToast(
      language === 'ru'
        ? `Аккаунт «${created.name}» добавлен и активирован`
        : `Account "${created.name}" added`
    );
  };

  const handleAddTrustedContact = (e: FormEvent) => {
    e.preventDefault();
    if (!user || !contactName.trim() || !contactPhone.trim()) return;
    const item: TrustedContact = {
      id: `tc-${Date.now()}`,
      name: contactName.trim(),
      phone: contactPhone.trim(),
      relation: contactRelation.trim() || 'Контакт',
    };
    onSaveUser({
      ...user,
      trustedContacts: [...(user.trustedContacts || []), item],
    });
    setContactName('');
    setContactPhone('');
  };

  const handleRemoveTrustedContact = (id: string) => {
    if (!user) return;
    onSaveUser({
      ...user,
      trustedContacts: (user.trustedContacts || []).filter((c) => c.id !== id),
    });
  };

  const handlePinSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setPinMessage(null);
    const activePin = user.pinCode || '1234';
    if (currentPin !== activePin) {
      setPinMessage({
        ok: false,
        text: language === 'ru' ? 'Текущий PIN-код указан неверно (по умолчанию 1234).' : 'Current PIN is incorrect (default 1234).',
      });
      return;
    }
    if (!/^\d{4}$/.test(newPin)) {
      setPinMessage({
        ok: false,
        text: language === 'ru' ? 'PIN-код должен состоять ровно из 4 цифр.' : 'PIN must be exactly 4 digits.',
      });
      return;
    }
    if (newPin !== confirmPin) {
      setPinMessage({
        ok: false,
        text: language === 'ru' ? 'Новые PIN-коды не совпадают.' : 'PIN codes do not match.',
      });
      return;
    }
    onSaveUser({ ...user, pinCode: newPin });
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinMessage({
      ok: true,
      text: language === 'ru' ? '4-значный код доступа успешно обновлён.' : '4-digit PIN updated.',
    });
    setTimeout(() => {
      setPinModalOpen(false);
      setPinMessage(null);
    }, 900);
  };

  const handleSendSmsCode = (e: FormEvent) => {
    e.preventDefault();
    setPhoneMessage(null);
    const digits = nextPhone.replace(/\D/g, '');
    if (digits.length < 10) {
      setPhoneMessage({
        ok: false,
        text: language === 'ru' ? 'Введите корректный номер телефона.' : 'Enter a valid phone number.',
      });
      return;
    }
    const code = String(Math.floor(1000 + Math.random() * 9000));
    setGeneratedSmsCode(code);
    setSmsCodeInput('');
    setPhoneStep('verify');
  };

  const handleVerifySmsCode = (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (smsCodeInput.trim() !== generatedSmsCode) {
      setPhoneMessage({
        ok: false,
        text: language === 'ru' ? 'Неверный SMS-код. Попробуйте ещё раз.' : 'Invalid SMS code.',
      });
      return;
    }
    onSaveUser({ ...user, phone: nextPhone.trim() });
    setPhoneModalOpen(false);
    setPhoneStep('enter');
    setNextPhone('');
    setSmsCodeInput('');
    setPhoneMessage(null);
    showToast(language === 'ru' ? 'Номер телефона успешно изменён' : 'Phone number updated');
  };

  /* ---------------- RENDER: SIGN IN / REGISTER IF SIGNED OUT ---------------- */
  if (!user) {
    return (
      <div className="max-w-lg mx-auto space-y-4 pb-24">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
          {tr(P_COPY.title, language)}
        </h1>

        {accounts.length > 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 space-y-2.5 shadow-xs">
            <p className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
              {tr(P_COPY.switchAccount, language)}
            </p>
            <div className="space-y-2">
              {accounts.map((acc) => (
                <button
                  key={acc.memberId}
                  type="button"
                  onClick={() => onSwitchAccount(acc.memberId)}
                  className="w-full p-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:border-[#2563EB] border border-transparent flex items-center justify-between text-left"
                >
                  <div>
                    <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">{acc.name}</p>
                    <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">{formatKzPhone(acc.phone)}</p>
                  </div>
                  <span className="text-xs font-bold text-[#2563EB]">
                    {language === 'ru' ? 'Войти' : 'Sign In'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={handleAuthSubmit}
          className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 sm:p-6 space-y-4 shadow-xs"
        >
          <div className="flex items-center gap-3 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <span className="w-11 h-11 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <UserIcon className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(P_COPY.authTitle, language)}
              </h2>
              <p className="text-xs text-[#6B7280] dark:text-slate-400">
                {tr(P_COPY.authSubtitle, language)}
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
              {tr(P_COPY.fields.fullName, language)} *
            </label>
            <input
              type="text"
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              placeholder="Айбек Нұрланов"
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                {tr(P_COPY.fields.phone, language)} *
              </label>
              <PhoneInputKZ
                value={phoneInput}
                onChange={setPhoneInput}
                language={language}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1.5">
                {tr(P_COPY.fields.city, language)}
              </label>
              <select
                value={cityInput}
                onChange={(e) => setCityInput(e.target.value)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
              >
                {KZ_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
          >
            {tr(P_COPY.authBtn, language)}
          </button>
        </form>
      </div>
    );
  }

  const presetObj = AVATAR_PRESETS.find((a) => a.id === user.avatarPreset) || AVATAR_PRESETS[0];
  const initials = (user.name || 'P')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');

  const pushEnabled = user.pushEnabled ?? true;
  const biometricLoginEnabled = user.biometricLoginEnabled ?? Boolean(user.biometricVerified);
  const trustedContacts = user.trustedContacts || [];

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center justify-between">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100">
          {tr(P_COPY.title, language)}
        </h1>
        <span className="text-xs font-mono font-bold text-[#6B7280] dark:text-slate-400">
          ID: {user.memberId}
        </span>
      </div>

      {toastNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{toastNotice}</span>
        </div>
      )}

      {/* 1. TOP PROFILE BLOCK: Avatar + «Добавить изображение» + Name + Phone + «Добавить аккаунт» */}
      <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              {user.avatarUrl || user.biometricPhotoUrl ? (
                <img
                  src={user.avatarUrl || user.biometricPhotoUrl}
                  alt={user.name}
                  className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 ${
                    user.biometricVerified ? 'border-[#16A34A]' : 'border-[#E5E7EB] dark:border-slate-700'
                  }`}
                />
              ) : (
                <div
                  className={`w-18 h-18 sm:w-20 sm:h-20 rounded-2xl flex items-center justify-center font-extrabold text-xl sm:text-2xl ${presetObj.bg}`}
                >
                  {initials || 'PG'}
                </div>
              )}
              <label
                title={tr(P_COPY.addImage, language)}
                className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-xl bg-white dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100 flex items-center justify-center shadow-sm cursor-pointer hover:border-[#2563EB]"
              >
                <Camera className="w-4 h-4" />
                <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
              </label>
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                  {user.name}
                </h2>
                <span className="text-xs font-bold text-[#16A34A]">
                  · {tr(user.statusLabel || P_COPY.individualBadge, language)}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#6B7280] dark:text-slate-400">
                <span className="font-mono font-bold text-[#1A1A1A] dark:text-slate-200">
                  {formatKzPhone(user.phone) || '—'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#2563EB]" />
                  {user.city || 'Алматы'}
                </span>
                {user.biometricVerified && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-[#16A34A] font-bold">{tr(P_COPY.bioVerified, language)}</span>
                  </>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1.5">
                <label className="min-h-[34px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-[#1A1A1A] dark:text-slate-100 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{tr(P_COPY.addImage, language)}</span>
                  <input type="file" accept="image/*" onChange={handleAvatarUpload} className="sr-only" />
                </label>

                <div className="flex items-center gap-1.5">
                  {AVATAR_PRESETS.filter((p) => p.id !== 'red').map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => handlePresetAvatar(p.id)}
                      aria-label={`Avatar style ${p.id}`}
                      className={`w-5 h-5 rounded-full ${p.bg} border border-black/10 ${
                        !user.avatarUrl && (user.avatarPreset === p.id || (p.id === 'blue' && user.avatarPreset === 'red'))
                          ? 'ring-2 ring-[#2563EB] ring-offset-1'
                          : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setAddAccountOpen(true)}
              className="min-h-[42px] px-3.5 rounded-xl bg-[#1A1A1A] dark:bg-[#2563EB] hover:opacity-90 text-white text-xs font-bold inline-flex items-center gap-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{tr(P_COPY.addAccount, language)}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNameInput(user.name);
                setPhoneInput(user.phone);
                setIinInput(user.iin || '950412300412');
                setCityInput(user.city || 'Алматы');
                setEmailInput(user.email || '');
                setIsEditing((prev) => !prev);
              }}
              className="min-h-[42px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{tr(isEditing ? P_COPY.cancel : P_COPY.editProfile, language)}</span>
            </button>
          </div>
        </div>

        {/* Multi-Account Switcher Strip */}
        {accounts.length > 1 && (
          <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2">
            <p className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
              {tr(P_COPY.switchAccount, language)} ({accounts.length})
            </p>
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {accounts.map((acc) => {
                const isCurrent = acc.memberId === user.memberId;
                return (
                  <button
                    key={acc.memberId}
                    type="button"
                    onClick={() => !isCurrent && onSwitchAccount(acc.memberId)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-xl border text-left shrink-0 flex items-center gap-2.5 transition-colors ${
                      isCurrent
                        ? 'bg-[#2563EB]/10 border-[#2563EB] text-[#1A1A1A] dark:text-slate-100'
                        : 'bg-[#F5F5F7] dark:bg-slate-800 border-transparent hover:border-[#E5E7EB] dark:hover:border-slate-700'
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-[#1A1A1A] dark:bg-slate-700 text-white text-xs font-bold flex items-center justify-center">
                      {acc.name[0]?.toUpperCase() || 'P'}
                    </span>
                    <div>
                      <p className="text-xs font-bold leading-tight">{acc.name}</p>
                      <p className="text-[11px] font-mono text-[#6B7280] dark:text-slate-400">{formatKzPhone(acc.phone)}</p>
                    </div>
                    {isCurrent && (
                      <Check className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Inline Profile Editor */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(P_COPY.fields.fullName, language)}
                </label>
                <input
                  type="text"
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(P_COPY.fields.phone, language)}
                </label>
                <PhoneInputKZ
                  value={phoneInput}
                  onChange={setPhoneInput}
                  trustedContacts={user?.trustedContacts}
                  language={language}
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(P_COPY.fields.iin, language)}
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={12}
                  value={iinInput}
                  onChange={(e) => setIinInput(e.target.value.replace(/\D/g, '').slice(0, 12))}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(P_COPY.fields.city, language)}
                </label>
                <select
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
                >
                  {KZ_CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {tr(P_COPY.fields.email, language)}
                </label>
                <input
                  type="email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="w-full min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>{tr(P_COPY.saveProfile, language)}</span>
            </button>
          </form>
        )}
      </section>

      {/* 2. PROFILE NAVIGATION TABS */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800">
        {(
          [
            ['account', P_COPY.tabs.account, KeyRound, undefined],
            ['orders', P_COPY.tabs.orders, Receipt, orders.length],
            ['ads', P_COPY.tabs.ads, Megaphone, userAds.length],
          ] as const
        ).map(([id, label, Icon, count]) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`min-h-[44px] px-2 rounded-lg text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0 hidden sm:inline" />
              <span className="truncate">{tr(label, language)}</span>
              {count !== undefined && count > 0 && (
                <span className="font-mono text-[10px] opacity-80 tabular-nums">({count})</span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB 1 (DEFAULT): НАСТРОЙКИ ПРИЛОЖЕНИЯ + БЕЗОПАСНОСТЬ И ДОСТУП + ВЫЙТИ / УДАЛИТЬ */}
      {activeTab === 'account' && (
        <div className="space-y-4">
          {/* Блок «PAYGO Pay (Для бизнеса)» */}
          <section className="rounded-2xl bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-3.5 min-w-0">
              <span className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <Briefcase className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-base font-extrabold">{tr(P_COPY.businessSwitchTitle, language)}</h2>
                <p className="text-xs text-blue-100 mt-0.5">{tr(P_COPY.businessSwitchDesc, language)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => {
                  if (!businessMode) onToggleBusinessMode(true);
                  onOpenBusiness();
                }}
                className="min-h-[42px] px-4 rounded-xl bg-white text-[#1D4ED8] hover:bg-blue-50 font-extrabold text-xs"
              >
                {tr(P_COPY.businessOpenBtn, language)}
              </button>
              <button
                type="button"
                role="switch"
                aria-checked={businessMode}
                aria-label={tr(P_COPY.businessSwitchTitle, language)}
                onClick={() => onToggleBusinessMode(!businessMode)}
                className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                  businessMode ? 'bg-[#38BDF8]' : 'bg-white/25'
                }`}
              >
                <span
                  className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    businessMode ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </section>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Раздел «Настройки приложения» */}
            <section className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-5 shadow-xs">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
                <Globe className="w-4 h-4 text-[#2563EB]" />
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(P_COPY.appSettingsTitle, language)}
                </h2>
              </div>

              {/* Push-уведомления */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {tr(P_COPY.pushLabel, language)}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {tr(P_COPY.pushDesc, language)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={pushEnabled}
                  aria-label={tr(P_COPY.pushLabel, language)}
                  onClick={() => {
                    onSaveUser({ ...user, pushEnabled: !pushEnabled });
                    showToast(
                      !pushEnabled
                        ? language === 'ru'
                          ? 'Push-уведомления включены'
                          : 'Push notifications enabled'
                        : language === 'ru'
                          ? 'Push-уведомления выключены'
                          : 'Push notifications disabled'
                    );
                  }}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    pushEnabled ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      pushEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Язык приложения: Қазақша, Русский, English */}
              <div className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2">
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(P_COPY.langLabel, language)}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['kk', 'ru', 'en'] as const).map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onLanguageChange(lang)}
                      className={`min-h-[44px] rounded-xl border text-xs font-bold transition-colors ${
                        language === lang
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 border-transparent hover:border-[#E5E7EB]'
                      }`}
                    >
                      {KASPI_LANGUAGE_LABELS[lang]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Тема приложения: Светлая / Темная / Системная */}
              <div className="pt-4 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2">
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(P_COPY.themeLabel, language)}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      ['light', P_COPY.themes.light, Sun],
                      ['dark', P_COPY.themes.dark, Moon],
                      ['system', P_COPY.themes.system, Monitor],
                    ] as const
                  ).map(([mode, label, Icon]) => {
                    const active = theme === mode;
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => onThemeChange(mode)}
                        className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-colors ${
                          active
                            ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white border-transparent'
                            : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#1A1A1A] dark:text-slate-100 border-transparent hover:border-[#E5E7EB]'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{tr(label, language)}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Раздел «Безопасность и доступ» */}
            <section className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs">
              <div className="flex items-center gap-2 pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
                <ShieldCheck className="w-4 h-4 text-[#059669]" />
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(P_COPY.securityTitle, language)}
                </h2>
              </div>

              {/* 1. Добавить доверенные контакты */}
              <div className="flex items-center justify-between gap-3 py-1">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {tr(P_COPY.trustedContacts, language)}
                      {trustedContacts.length > 0 && (
                        <span className="ml-1.5 font-mono text-xs text-[#4F46E5]">({trustedContacts.length})</span>
                      )}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {tr(P_COPY.trustedDesc, language)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setTrustedModalOpen(true)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold shrink-0"
                >
                  {language === 'ru' ? 'Настроить' : language === 'kk' ? 'Баптау' : 'Manage'}
                </button>
              </div>

              {/* 2. Изменить код доступа (4-значный PIN) */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {tr(P_COPY.pinTitle, language)}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {user.pinCode
                        ? language === 'ru'
                          ? 'PIN-код установлен (••••)'
                          : 'PIN code is active (••••)'
                        : tr(P_COPY.pinDesc, language)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPinMessage(null);
                    setPinModalOpen(true);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold shrink-0"
                >
                  {tr(P_COPY.pinBtn, language)}
                </button>
              </div>

              {/* 3. Вход по отпечатку пальца / Face ID (переключатель биометрии) */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                      <Fingerprint className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                        {tr(P_COPY.bioSwitchTitle, language)}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">
                        {user.biometricVerified
                          ? tr(P_COPY.bioVerified, language)
                          : language === 'ru'
                            ? 'Быстрая авторизация и подтверждение платежей'
                            : 'Fast sign-in and transaction approval'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={biometricLoginEnabled}
                    aria-label={tr(P_COPY.bioSwitchTitle, language)}
                    onClick={() => {
                      const next = !biometricLoginEnabled;
                      onSaveUser({ ...user, biometricLoginEnabled: next });
                      if (next && !user.biometricVerified) {
                        onOpenBiometric();
                      }
                    }}
                    className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                      biometricLoginEnabled ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                    }`}
                  >
                    <span
                      className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        biometricLoginEnabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onOpenBiometric}
                  className="w-full min-h-[42px] rounded-xl bg-[#EFF6FF] dark:bg-blue-950/50 hover:bg-[#DBEAFE] text-[#1D4ED8] dark:text-blue-300 font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <ScanFace className="w-4 h-4" />
                  <span>{tr(P_COPY.bioSetupBtn, language)}</span>
                </button>
              </div>

              {/* 4. Изменить номер телефона (через SMS-код) */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#0EA5E9]/10 text-[#0EA5E9] flex items-center justify-center shrink-0">
                    <Smartphone className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {tr(P_COPY.changePhoneTitle, language)}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 font-mono">
                      {formatKzPhone(user.phone) || '—'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPhoneStep('enter');
                    setPhoneMessage(null);
                    setNextPhone('');
                    setPhoneModalOpen(true);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold shrink-0"
                >
                  {tr(P_COPY.changePhoneBtn, language)}
                </button>
              </div>

              {/* 5. Подтверждать переводы PIN-кодом */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center shrink-0">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Аударымдарды PIN-кодпен растау'
                        : language === 'ru'
                          ? 'Подтверждать переводы PIN-кодом'
                          : 'Confirm transfers with PIN'}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {language === 'kk'
                        ? 'Шығыс төлемдер мен аударымдар алдында код сұрау'
                        : language === 'ru'
                          ? 'Запрашивать PIN перед отправкой платежей и переводов'
                          : 'Require 4-digit PIN before outgoing payments & transfers'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={confirmTransfersWithPin}
                  aria-label={
                    language === 'kk'
                      ? 'Аударымдарды PIN-кодпен растау'
                      : language === 'ru'
                        ? 'Подтверждать переводы PIN-кодом'
                        : 'Confirm transfers with PIN'
                  }
                  onClick={onToggleConfirmTransfersWithPin}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    confirmTransfersWithPin ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      confirmTransfersWithPin ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* 6. Скрывать баланс при входе */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-slate-500/10 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                    <EyeOff className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Кіру кезінде теңгерімді жасыру'
                        : language === 'ru'
                          ? 'Скрывать баланс при входе'
                          : 'Hide balance on start'}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {language === 'kk'
                        ? 'Құлыпты ашқан соң сома •••••• түрінде көрсетіледі'
                        : language === 'ru'
                          ? 'Маскировать баланс точками после разблокировки'
                          : 'Mask wallet balance with dots after unlocking'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={hideBalanceOnStart}
                  aria-label={
                    language === 'kk'
                      ? 'Кіру кезінде теңгерімді жасыру'
                      : language === 'ru'
                        ? 'Скрывать баланс при входе'
                        : 'Hide balance on start'
                  }
                  onClick={onToggleHideBalanceOnStart}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    hideBalanceOnStart ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      hideBalanceOnStart ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* 7. Двухфакторная защита (2FA) */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#059669]/10 text-[#059669] flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Екі факторлы қорғаныс (2FA)'
                        : language === 'ru'
                          ? 'Двухфакторная защита (2FA)'
                          : 'Two-factor authentication (2FA)'}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {language === 'kk'
                        ? 'Жаңа құрылғыдан кіруді қосымша растау'
                        : language === 'ru'
                          ? 'Дополнительная защита при входе с новых устройств'
                          : 'Extra sign-in protection from unrecognized devices'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={twoFactorAuth}
                  aria-label="2FA"
                  onClick={onToggleTwoFactorAuth}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    twoFactorAuth ? 'bg-[#16A34A]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      twoFactorAuth ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* 8. Временная блокировка карты */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      cardFrozen
                        ? 'bg-[#DC2626]/10 text-[#DC2626]'
                        : 'bg-[#F59E0B]/10 text-[#D97706]'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Картаны уақытша бұғаттау'
                        : language === 'ru'
                          ? 'Временная блокировка карты'
                          : 'Temporary card freeze'}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {cardFrozen
                        ? language === 'kk'
                          ? 'Карта бұғатталған — шығыстар тоқтатылды'
                          : language === 'ru'
                            ? 'Карта заморожена — списания приостановлены'
                            : 'Card is frozen — outgoing debits are blocked'
                        : language === 'kk'
                          ? 'Мой Банк бөлімімен синхрондалған'
                          : language === 'ru'
                            ? 'Синхронизировано с разделом Мой Банк'
                            : 'Synced with My Bank card controls'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={cardFrozen}
                  aria-label={
                    language === 'kk'
                      ? 'Картаны уақытша бұғаттау'
                      : language === 'ru'
                        ? 'Временная блокировка карты'
                        : 'Temporary card freeze'
                  }
                  onClick={onToggleCardFrozen}
                  className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${
                    cardFrozen ? 'bg-[#DC2626]' : 'bg-[#D1D5DB] dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      cardFrozen ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* 9. Суточный лимит на операции */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center shrink-0">
                    <Sliders className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Тәуліктік лимит'
                        : language === 'ru'
                          ? 'Суточный лимит'
                          : 'Daily Spending Limit'}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400 tabular-nums">
                      {formatMoney(dailyLimit, 'KZT', false)}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setLimitDraft(dailyLimit);
                    setLimitModalOpen(true);
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold shrink-0"
                >
                  {language === 'kk' ? 'Баптау' : language === 'ru' ? 'Настроить' : 'Adjust'}
                </button>
              </div>

              {/* 10. Активные устройства / История входов */}
              <div className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-xl bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center shrink-0">
                    <History className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                      {language === 'kk'
                        ? 'Белсенді құрылғылар'
                        : language === 'ru'
                          ? 'Активные устройства'
                          : 'Active Devices'}
                      <span className="ml-1.5 font-mono text-xs text-[#2563EB]">
                        ({sessions.length})
                      </span>
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {language === 'kk'
                        ? 'Кіру тарихы және сессияларды басқару'
                        : language === 'ru'
                          ? 'История входов и завершение сеансов'
                          : 'Login history & session management'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDevicesModalOpen(true)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] dark:hover:bg-slate-700 text-xs font-bold shrink-0"
                >
                  {language === 'kk' ? 'Ашу' : language === 'ru' ? 'Открыть' : 'View'}
                </button>
              </div>
            </section>
          </div>

          {/* КНОПКИ В САМОМ НИЗУ: «Заблокировать», «Выйти» и «Удалить учетную запись» */}
          <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 shadow-xs">
            {onLockApp && (
              <button
                type="button"
                onClick={onLockApp}
                className="min-h-[48px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] text-white font-bold text-sm flex items-center justify-center gap-2"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {language === 'kk' ? 'Экранды құлыптау' : language === 'ru' ? 'Заблокировать' : 'Lock App'}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="min-h-[48px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] dark:hover:border-slate-500 text-[#1A1A1A] dark:text-slate-100 font-bold text-sm flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>{tr(P_COPY.logoutBtn, language)}</span>
            </button>

            <button
              type="button"
              onClick={() => setDeleteConfirmOpen(true)}
              className="min-h-[48px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-sm flex items-center justify-center gap-2"
            >
              <Trash2 className="w-4 h-4" />
              <span>{tr(P_COPY.deleteAccountBtn, language)}</span>
            </button>
          </section>
        </div>
      )}

      {/* TAB 2: МЕНІҢ ТАПСЫРЫСТАРЫМ */}
      {activeTab === 'orders' && (
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 sm:p-5 shadow-xs">
          {orders.length === 0 ? (
            <p className="py-10 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {tr(P_COPY.emptyOrders, language)}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
              {orders.map((order) => (
                <div key={order.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
                      <span className="font-bold text-[#1A1A1A] dark:text-slate-100">{order.referenceCode}</span> · {tr(order.categoryTitle, language)} · {order.createdAt}
                    </div>
                    <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 mt-0.5">
                      {tr(order.subServiceTitle, language)}
                    </p>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">{order.provider}</p>
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-1 shrink-0">
                    <span className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                      {formatMoney(order.amount, order.currency, true)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#16A34A]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {language === 'ru' ? 'Оформлено' : language === 'kk' ? 'Рәсімделді' : 'Completed'}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 3: МЕНІҢ ЖАРНАМАЛАРЫМ */}
      {activeTab === 'ads' && (
        <section className="space-y-3">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={onOpenClassifieds}
              className="min-h-[42px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{tr(P_COPY.goPostAd, language).replace(/^\+\s*/, '')}</span>
            </button>
          </div>

          {userAds.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {tr(P_COPY.emptyAds, language)}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {userAds.map((ad) => {
                const cat = CLASSIFIED_CATEGORIES.find((c) => c.id === ad.category);
                return (
                  <article
                    key={ad.id}
                    className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs flex flex-col justify-between"
                  >
                    <div className="flex gap-3 p-3.5">
                      <img
                        src={ad.image}
                        alt={tr(ad.title, language)}
                        className="w-20 h-20 rounded-xl object-cover shrink-0 bg-[#F5F5F7]"
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="text-[11px] font-bold text-[#2563EB]">
                          {cat ? tr(cat.label, language) : ad.category} · {ad.city}
                        </p>
                        <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 line-clamp-2">
                          {tr(ad.title, language)}
                        </h3>
                        <p className="font-mono text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                          {formatMoney(convertFromKzt(ad.priceOrSalaryKzt, currency), currency, false)}
                        </p>
                      </div>
                    </div>
                    <div className="px-3.5 pb-3 pt-2 border-t border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-mono text-[#6B7280]">
                        <Phone className="w-3.5 h-3.5" />
                        <span>{ad.phone}</span>
                        <button
                          type="button"
                          onClick={() => {
                            setContactAd(ad);
                            setCopiedAdPhone(false);
                          }}
                          className="text-[#2563EB] font-sans font-bold hover:underline cursor-pointer"
                        >
                          {language === 'ru' ? 'Позвонить' : language === 'kk' ? 'Қоңырау' : 'Call'}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteAd(ad.id)}
                        aria-label="Delete ad"
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-[#2563EB] flex items-center justify-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* MODAL 1: ADD ACCOUNT */}
      {addAccountOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handleCreateExtraAccount}
            className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(P_COPY.addAccount, language)}
              </h3>
              <button
                type="button"
                onClick={() => setAddAccountOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {tr(P_COPY.fields.fullName, language)} *
              </label>
              <input
                type="text"
                value={newAccName}
                onChange={(e) => setNewAccName(e.target.value)}
                placeholder="Данияр Сейітов"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {tr(P_COPY.fields.phone, language)} *
              </label>
              <PhoneInputKZ
                value={newAccPhone}
                onChange={setNewAccPhone}
                language={language}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {tr(P_COPY.fields.city, language)}
              </label>
              <select
                value={newAccCity}
                onChange={(e) => setNewAccCity(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold"
              >
                {KZ_CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(P_COPY.addAccount, language)}
            </button>
          </form>
        </div>
      )}

      {/* MODAL 2: TRUSTED CONTACTS */}
      {trustedModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(P_COPY.trustedContacts, language)}
              </h3>
              <button
                type="button"
                onClick={() => setTrustedModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {trustedContacts.length === 0 ? (
              <p className="text-xs text-[#6B7280] dark:text-slate-400 py-3 text-center">
                {language === 'ru'
                  ? 'Список доверенных контактов пока пуст. Добавьте экстренный или близкий контакт ниже.'
                  : 'No trusted contacts added yet.'}
              </p>
            ) : (
              <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800">
                {trustedContacts.map((c) => (
                  <div key={c.id} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                        {c.name} <span className="text-xs font-normal text-[#6B7280]">· {c.relation}</span>
                      </p>
                      <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">{formatKzPhone(c.phone)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTrustedContact(c.id)}
                      aria-label="Remove contact"
                      className="min-h-[36px] min-w-[36px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 text-[#2563EB] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleAddTrustedContact} className="pt-3 border-t border-[#E5E7EB] dark:border-slate-800 space-y-2.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={contactName}
                  onChange={(e) => setContactName(e.target.value)}
                  placeholder={language === 'ru' ? 'Имя контакта' : 'Contact Name'}
                  className="min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
                <input
                  type="text"
                  value={contactRelation}
                  onChange={(e) => setContactRelation(e.target.value)}
                  placeholder={language === 'ru' ? 'Кем приходится (Семья, Друг)' : 'Relation'}
                  className="min-h-[42px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>
              <div className="flex gap-2 items-center">
                <PhoneInputKZ
                  value={contactPhone}
                  onChange={setContactPhone}
                  onSelectContactName={(cName) => {
                    if (!contactName.trim()) setContactName(cName);
                  }}
                  language={language}
                  className="flex-1"
                  required
                />
                <button
                  type="submit"
                  className="min-h-[46px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center gap-1.5 shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>{language === 'ru' ? 'Добавить' : 'Add'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: CHANGE 4-DIGIT PIN */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <form
            onSubmit={handlePinSubmit}
            className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(P_COPY.pinTitle, language)}
              </h3>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {pinMessage && (
              <div
                className={`p-3 rounded-xl text-xs font-semibold border ${
                  pinMessage.ok
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {pinMessage.text}
              </div>
            )}

            {user.pinCode && (
              <div>
                <label className="block text-xs font-bold text-[#6B7280] mb-1">
                  {language === 'ru' ? 'Текущий 4-значный PIN' : 'Current 4-digit PIN'}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={currentPin}
                  onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-center text-lg tracking-[0.4em]"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'ru' ? 'Новый 4-значный PIN' : 'New 4-digit PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={newPin}
                onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-center text-lg tracking-[0.4em]"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] mb-1">
                {language === 'ru' ? 'Повторите PIN-код' : 'Confirm 4-digit PIN'}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                value={confirmPin}
                onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="••••"
                className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-center text-lg tracking-[0.4em]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(P_COPY.saveProfile, language)}
            </button>
          </form>
        </div>
      )}

      {/* MODAL 4: CHANGE PHONE NUMBER VIA SMS CODE */}
      {phoneModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(P_COPY.changePhoneTitle, language)}
              </h3>
              <button
                type="button"
                onClick={() => setPhoneModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {phoneMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                {phoneMessage.text}
              </div>
            )}

            {phoneStep === 'enter' ? (
              <form onSubmit={handleSendSmsCode} className="space-y-3">
                <p className="text-xs text-[#6B7280] dark:text-slate-400">
                  {tr(P_COPY.changePhoneDesc, language)}
                </p>
                <PhoneInputKZ
                  value={nextPhone}
                  onChange={setNextPhone}
                  language={language}
                  required
                />
                <button
                  type="submit"
                  className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
                >
                  {language === 'ru' ? 'Получить SMS-код' : language === 'kk' ? 'SMS-код алу' : 'Send SMS Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifySmsCode} className="space-y-3">
                <div className="p-3 rounded-xl bg-[#0EA5E9]/10 border border-[#0EA5E9]/30 text-xs space-y-1">
                  <p className="font-bold text-[#0EA5E9]">
                    SMS PAYGO.WORLD → {nextPhone}
                  </p>
                  <p className="font-mono font-extrabold text-sm text-[#1A1A1A] dark:text-slate-100">
                    {language === 'ru' ? 'Ваш код подтверждения:' : 'Verification code:'} {generatedSmsCode}
                  </p>
                </div>

                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={smsCodeInput}
                  onChange={(e) => setSmsCodeInput(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="0000"
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono text-center text-lg tracking-[0.4em]"
                  required
                />

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPhoneStep('enter')}
                    className="min-h-[44px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 font-bold text-xs"
                  >
                    {tr(P_COPY.cancel, language)}
                  </button>
                  <button
                    type="submit"
                    className="min-h-[44px] rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs"
                  >
                    {language === 'ru' ? 'Подтвердить' : 'Confirm'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 5: DELETE ACCOUNT CONFIRMATION */}
      {deleteConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-2xl bg-[#DC2626]/10 text-[#DC2626] flex items-center justify-center shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </span>
              <div>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(P_COPY.deleteConfirmTitle, language)}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 mt-1 leading-relaxed">
                  {tr(P_COPY.deleteConfirmDesc, language)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(false)}
                className="min-h-[46px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 font-bold text-xs"
              >
                {tr(P_COPY.cancel, language)}
              </button>
              <button
                type="button"
                onClick={() => {
                  setDeleteConfirmOpen(false);
                  onDeleteAccount(user.memberId);
                }}
                className="min-h-[46px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs"
              >
                {tr(P_COPY.deleteConfirmAction, language)}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* MODAL 6: AD CONTACT CARD */}
      {contactAd && (
        <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-sm bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                  {contactAd.sellerName}
                </h3>
                <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                  {tr(contactAd.title, language)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setContactAd(null)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl flex items-center justify-center text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between gap-2">
              <span className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {contactAd.phone}
              </span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(contactAd.phone);
                    setCopiedAdPhone(true);
                    setTimeout(() => setCopiedAdPhone(false), 1800);
                  } catch {
                    setCopiedAdPhone(false);
                  }
                }}
                className="min-h-[38px] px-3 rounded-xl bg-[#2563EB] text-white text-xs font-bold flex items-center gap-1.5"
              >
                {copiedAdPhone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAdPhone ? 'OK' : language === 'ru' ? 'Копировать' : 'Copy'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 7: DAILY SPENDING LIMIT */}
      {limitModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#7C3AED]/10 text-[#7C3AED] flex items-center justify-center">
                  <Sliders className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {language === 'kk'
                    ? 'Тәуліктік лимитті баптау'
                    : language === 'ru'
                      ? 'Настройка суточного лимита'
                      : 'Adjust Daily Limit'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLimitModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 text-center space-y-1">
              <p className="text-xs font-semibold text-[#6B7280] dark:text-slate-400">
                {language === 'kk'
                  ? 'Ағымдағы тәуліктік шек'
                  : language === 'ru'
                    ? 'Максимум списаний за операцию / сутки'
                    : 'Maximum outgoing limit'}
              </p>
              <p className="text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                {formatMoney(limitDraft, 'KZT', false)}
              </p>
            </div>

            <input
              type="range"
              min={50000}
              max={2000000}
              step={50000}
              value={limitDraft}
              onChange={(e) => setLimitDraft(Number(e.target.value))}
              className="w-full accent-[#2563EB]"
            />

            <div className="grid grid-cols-3 gap-2">
              {[100000, 250000, 500000, 1000000, 1500000, 2000000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setLimitDraft(preset)}
                  className={`min-h-[40px] rounded-xl text-xs font-bold tabular-nums border transition-colors ${
                    limitDraft === preset
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white dark:bg-slate-800 border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-200 hover:border-[#2563EB]'
                  }`}
                >
                  {formatMoney(preset, 'KZT', false)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                onChangeDailyLimit?.(limitDraft);
                setLimitModalOpen(false);
                showToast(
                  language === 'kk'
                    ? 'Тәуліктік лимит сақталды'
                    : language === 'ru'
                      ? 'Суточный лимит обновлён'
                      : 'Daily limit updated'
                );
              }}
              className="w-full min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(P_COPY.saveProfile, language)}
            </button>
          </div>
        </div>
      )}

      {/* MODAL 8: ACTIVE DEVICES & LOGIN HISTORY */}
      {devicesModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4" role="dialog" aria-modal="true">
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 pb-8 sm:pb-5 space-y-4 shadow-2xl max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-9 h-9 rounded-xl bg-[#0284C7]/10 text-[#0284C7] flex items-center justify-center">
                  <ShieldAlert className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {language === 'kk'
                    ? 'Белсенді құрылғылар мен кіру тарихы'
                    : language === 'ru'
                      ? 'Активные устройства и история'
                      : 'Active Devices & History'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDevicesModalOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              {sessions.map((sess) => (
                <div
                  key={sess.id}
                  className="p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-800 bg-[#F9FAFB] dark:bg-slate-800/60 flex items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <Smartphone className="w-4 h-4 text-[#2563EB] mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                        {sess.device}
                      </p>
                      <p className="text-xs text-[#6B7280] dark:text-slate-400">
                        {sess.location} · {sess.time}
                      </p>
                    </div>
                  </div>
                  {sess.current ? (
                    <span className="px-2.5 py-1 rounded-lg bg-[#16A34A]/15 text-[#16A34A] text-[11px] font-bold shrink-0">
                      {language === 'kk' ? 'Ағымдағы' : language === 'ru' ? 'Текущее' : 'Current'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onTerminateSession?.(sess.id)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 text-[#DC2626] hover:bg-red-100 text-xs font-bold shrink-0"
                    >
                      {language === 'kk' ? 'Аяқтау' : language === 'ru' ? 'Завершить' : 'Revoke'}
                    </button>
                  )}
                </div>
              ))}
            </div>

            {sessions.some((s) => !s.current) && (
              <button
                type="button"
                onClick={() => {
                  onTerminateAllOtherSessions?.();
                  showToast(
                    language === 'kk'
                      ? 'Басқа сеанстар аяқталды'
                      : language === 'ru'
                        ? 'Все другие сеансы завершены'
                        : 'All other sessions signed out'
                  );
                }}
                className="w-full min-h-[44px] rounded-xl bg-[#DC2626] hover:bg-[#B91C1C] text-white font-bold text-xs"
              >
                {language === 'kk'
                  ? 'Басқа барлық сеанстарды аяқтау'
                  : language === 'ru'
                    ? 'Завершить все другие сеансы'
                    : 'Sign out of all other sessions'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
