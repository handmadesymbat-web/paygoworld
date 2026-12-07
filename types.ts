export type Language = 'kk' | 'ru' | 'en';
export type Currency = 'KZT' | 'USD' | 'EUR';
export type ThemeMode = 'light' | 'dark' | 'system';
export type NavTab = 'home' | 'qr' | 'messages' | 'services' | 'profile';

export type ActiveModule =
  | 'home'
  | 'qr'
  | 'bank'
  | 'payments'
  | 'transfers'
  | 'shop'
  | 'pharmacy'
  | 'food'
  | 'travel'
  | 'classifieds'
  | 'gov'
  | 'guide'
  | 'promo'
  | 'jobs'
  | 'maps'
  | 'business'
  | 'messages'
  | 'services'
  | 'profile';

export interface BusinessProduct {
  id: string;
  title: string;
  category: ShopCategoryId;
  priceKzt: number;
  description?: string;
  image?: string;
  installment0012: boolean;
  inStock: boolean;
  createdAt: string;
}

export interface BusinessSaleRecord {
  id: string;
  receiptCode: string;
  title: string;
  customerName: string;
  amountKzt: number;
  paymentType: 'qr' | 'shop_0012';
  dateIso: string; // YYYY-MM-DD
  createdAtDisplay: string;
  whatsappUrl: string;
}

export interface LocalizedText {
  kk: string;
  ru: string;
  en: string;
}

export type WalletBalances = Record<Currency, number>;

export type CategoryGroup = 'finance' | 'lifestyle' | 'daily' | 'business';

export interface BookingField {
  id: string;
  label: LocalizedText;
  type: 'text' | 'number' | 'date' | 'select' | 'tel';
  placeholder?: LocalizedText;
  required?: boolean;
  options?: { value: string; label: LocalizedText }[];
  defaultValue?: string;
}

export interface SubService {
  id: string;
  title: LocalizedText;
  provider: string;
  durationOrEta: LocalizedText;
  basePriceKzt: number;
  description: LocalizedText;
}

export interface SuperAppCategory {
  id: string;
  number: number;
  iconName: string;
  group: CategoryGroup;
  title: LocalizedText;
  subtitle: LocalizedText;
  subServices: SubService[];
  bookingFields: BookingField[];
}

export interface OrderBooking {
  id: string;
  referenceCode: string;
  categoryId: string;
  categoryTitle: LocalizedText;
  subServiceTitle: LocalizedText;
  provider: string;
  customerName: string;
  customerPhone: string;
  amount: number;
  currency: Currency;
  paymentMethod: 'wallet' | 'card' | 'whatsapp';
  details: Record<string, string>;
  whatsappUrl: string;
  whatsappMessage: string;
  createdAt: string;
  direction?: 'in' | 'out';
}

export type ShopCategoryId =
  | 'electronics'
  | 'appliances'
  | 'furniture'
  | 'home_garden'
  | 'clothing'
  | 'shoes'
  | 'beauty_health'
  | 'kids'
  | 'sport'
  | 'auto'
  | 'repair'
  | 'groceries'
  | 'pets'
  | 'books_stationery'
  | 'jewelry';

export interface MarketplaceProduct {
  id: string;
  category: ShopCategoryId;
  title: LocalizedText;
  brand: string;
  subtitle: LocalizedText;
  priceKzt: number;
  image?: string;
  rating: number;
  reviewsCount: number;
  installmentMonths: number;
  deliveryEta: LocalizedText;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface LoginSession {
  id: string;
  device: string;
  location: string;
  time: string;
  current: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  phone: string;
  memberId: string;
  iin?: string;
  city?: string;
  avatarUrl?: string;
  avatarPreset?: string;
  statusLabel?: LocalizedText;
  biometricVerified?: boolean;
  biometricPhotoUrl?: string;
  biometricVerifiedAt?: string;
  biometricLoginEnabled?: boolean;
  pushEnabled?: boolean;
  pinCode?: string;
  trustedContacts?: TrustedContact[];
}

export type MobileOperatorId = 'altel' | 'tele2' | 'beeline' | 'activ' | 'kcell';

export type MedicineCategoryId =
  | 'pain'
  | 'cold'
  | 'vitamins'
  | 'mother_baby'
  | 'first_aid';

export type MedicineVisualType =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'spray'
  | 'vitamin'
  | 'cream'
  | 'thermometer'
  | 'antiseptic';

export interface MedicineProduct {
  id: string;
  category: MedicineCategoryId;
  title: LocalizedText;
  manufacturer: string;
  formAndPack: LocalizedText;
  priceKzt: number;
  image: string;
  visualType: MedicineVisualType;
}

export type FoodCategoryId = 'all' | 'national' | 'combo' | 'fastfood' | 'drinks';

export interface FoodMenuItem {
  id: string;
  category: Exclude<FoodCategoryId, 'all'>;
  title: LocalizedText;
  restaurant: string;
  subtitle: LocalizedText;
  priceKzt: number;
  prepEta: LocalizedText;
  image: string;
}

export type ClassifiedCategoryId =
  | 'all'
  | 'jobs'
  | 'services'
  | 'auto'
  | 'realestate'
  | 'electronics';

export interface ClassifiedListing {
  id: string;
  category: Exclude<ClassifiedCategoryId, 'all'>;
  title: LocalizedText;
  priceOrSalaryKzt: number;
  pricePeriod?: LocalizedText;
  city: string;
  sellerName: string;
  phone: string;
  image: string;
  description?: LocalizedText;
  isUserPosted?: boolean;
  createdAt: string;
}
