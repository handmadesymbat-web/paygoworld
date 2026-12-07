import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  Armchair,
  ArrowLeft,
  Baby,
  Bike,
  BookOpen,
  Camera,
  CarFront,
  CheckCircle2,
  ChevronRight,
  Footprints,
  Gem,
  Hammer,
  Heart,
  LayoutGrid,
  MapPin,
  Mic,
  Minus,
  PackageCheck,
  PawPrint,
  Plus,
  Refrigerator,
  Search,
  Shirt,
  ShoppingBasket,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Star,
  Store,
  Trash2,
  Trees,
  Truck,
  X,
} from 'lucide-react';
import {
  BusinessProduct,
  Currency,
  Language,
  MarketplaceProduct,
  OrderBooking,
  ShopCategoryId,
  UserProfile,
} from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { SHOP_CATEGORIES, SHOP_PRODUCTS, ShopCategoryMeta } from '../data/shopData';
import { convertFromKzt, formatMoney } from '../utils/currency';
import { formatKzPhone } from '../utils/phone';
import { buildWhatsAppOrderPayload } from '../utils/whatsapp';
import { PhoneInputKZ } from './PhoneInputKZ';
import { VisualSearchModal, VoiceSearchModal } from './SearchToolsModals';
import { AddProductModal } from './AddProductModal';
import {
  KaspiShopOrdersView,
  OrdersStatusTab,
  SellerListingRecord,
  ShopFulfillmentMethod,
  ShopOrderItemSnapshot,
  ShopOrderRecord,
} from './KaspiShopOrdersView';

interface ShopCartItem {
  product: MarketplaceProduct;
  quantity: number;
}

type ShopMainTab = 'catalog' | 'favorites' | 'cart' | 'orders';

const PICKUP_POINTS = [
  { id: 'mega-almaty', label: 'Алматы · PAYGO Postamat (ТРЦ MEGA Alma-Ata)' },
  { id: 'dostyk-almaty', label: 'Алматы · ПВЗ Dostyk Plaza, 1 этаж' },
  { id: 'khan-astana', label: 'Астана · PAYGO Postamat (ТРЦ Хан Шатыр)' },
  { id: 'mega-silk-astana', label: 'Астана · ПВЗ MEGA Silk Way' },
  { id: 'shymkent-plaza', label: 'Шымкент · PAYGO Postamat (Shymkent Plaza)' },
];

function loadShopStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

const SHOP_COPY = {
  title: { kk: 'Магазин', ru: 'Магазин', en: 'Marketplace' },
  navTabs: {
    catalog: { kk: 'Каталог', ru: 'Каталог', en: 'Catalog' },
    favorites: { kk: 'Таңдаулы', ru: 'Избранное', en: 'Favorites' },
    cart: { kk: 'Себет', ru: 'Корзина', en: 'Cart' },
    orders: { kk: 'Тапсырыстар', ru: 'Мои заказы', en: 'My Orders' },
  },
  searchPlaceholder: {
    kk: 'Тауарларды іздеу...',
    ru: 'Поиск товаров',
    en: 'Search products',
  },
  clearSearch: { kk: 'Тазарту', ru: 'Очистить', en: 'Clear' },
  photoSearch: { kk: 'Фото бойынша іздеу', ru: 'Поиск по фото', en: 'Search by photo' },
  voiceSearch: { kk: 'Дауыспен іздеу', ru: 'Голосовой поиск', en: 'Voice search' },
  categoriesHeading: {
    kk: 'Тауар санаттары (15 бөлім)',
    ru: 'Категории товаров',
    en: 'Product categories',
  },
  popularHeading: {
    kk: 'Танымал тауарлар',
    ru: 'Популярные товары',
    en: 'Popular picks',
  },
  searchResultsHeading: {
    kk: 'Іздеу нәтижелері',
    ru: 'Результаты поиска',
    en: 'Search results',
  },
  matchingCategories: {
    kk: 'Сәйкес санаттар',
    ru: 'Подходящие категории',
    en: 'Matching categories',
  },
  nothingFound: {
    kk: 'Сұранысыңыз бойынша тауарлар табылмады. Басқа сөзді енгізіп көріңіз.',
    ru: 'По вашему запросу ничего не найдено. Попробуйте изменить запрос.',
    en: 'No products matched your search. Try a different keyword.',
  },
  installmentBadge: {
    kk: 'Бөліп төлеу 0-0-12',
    ru: 'Рассрочка 0-0-12',
    en: 'Installment 0-0-12',
  },
  addToCart: { kk: 'Себетке', ru: 'В корзину', en: 'Add to cart' },
  moveToCart: { kk: 'Себетке салу', ru: 'Перенести в корзину', en: 'Move to cart' },
  goToCart: { kk: 'Себетке өту', ru: 'В корзине · Открыть', en: 'In Cart · Open' },
  cartTitle: { kk: 'Себет', ru: 'Корзина', en: 'Shopping Cart' },
  emptyCartTitle: {
    kk: 'Себетіңіз бос',
    ru: 'Ваша корзина пуста',
    en: 'Your cart is empty',
  },
  emptyCartHint: {
    kk: 'Санаттардан ұнаған тауарларды таңдап, «Себетке» батырмасын басыңыз.',
    ru: 'Выберите нужные товары в каталоге и нажмите «В корзину».',
    en: 'Browse categories and tap Add to cart on any item.',
  },
  emptyFavTitle: {
    kk: 'Таңдаулы тауарлар жоқ',
    ru: 'В избранном пока пусто',
    en: 'No favorites yet',
  },
  emptyFavHint: {
    kk: 'Кейін сатып алу үшін тауар карточкасындағы жүрекшені басыңыз.',
    ru: 'Нажимайте сердечко на карточках товаров, чтобы сохранить их здесь.',
    en: 'Tap the heart icon on any product to save it here.',
  },
  goToCatalog: { kk: 'Каталогқа өту', ru: 'Перейти в каталог', en: 'Browse catalog' },
  checkoutTitle: { kk: 'Тапсырысты рәсімдеу', ru: 'Оформление заказа', en: 'Checkout' },
  fulfillmentLabel: { kk: 'Алу тәсілі', ru: 'Способ получения', en: 'Fulfillment method' },
  deliveryMethod: { kk: 'Жеткізу', ru: 'Доставка', en: 'Delivery' },
  pickupMethod: { kk: 'Өзі алып кету', ru: 'Самовывоз', en: 'Self-Pickup' },
  pickupPointLabel: {
    kk: 'Беру пунктін таңдаңыз',
    ru: 'Пункт выдачи / Постамат',
    en: 'Select pickup point',
  },
  totalLabel: { kk: 'Барлығы:', ru: 'Итого:', en: 'Total:' },
  monthlyLabel: { kk: 'айына', ru: 'в мес', en: '/ mo' },
  fullPayLabel: { kk: 'Толық төлем', ru: 'Полная оплата', en: 'Full payment' },
  deliveryPlaceholder: {
    kk: 'Алматы қ., Достық даңғылы 105, пәтер 12',
    ru: 'г. Алматы, пр. Достык 105, кв. 12',
    en: 'Almaty, Dostyk Ave 105, Apt 12',
  },
  submitOrder: {
    kk: 'Тапсырыс беру',
    ru: 'Оформить заказ',
    en: 'Place order',
  },
  reviewsWord: { kk: 'пікір', ru: 'отз.', en: 'rev.' },
  backToAllCats: {
    kk: 'Барлық санаттарға',
    ru: 'Все категории',
    en: 'All categories',
  },
  itemsCountSuffix: { kk: 'тауар', ru: 'шт.', en: 'items' },
  toggleFavLabel: {
    kk: 'Таңдаулыға қосу',
    ru: 'Добавить в избранное',
    en: 'Toggle favorite',
  },
  addProductBtn: {
    kk: 'Тауар қосу',
    ru: 'Добавить товар',
    en: 'Add Product',
  },
  newListingsHeading: {
    kk: 'Жаңа қосылған тауарлар',
    ru: 'Добавленные товары в каталоге',
    en: 'Newly Added Products',
  },
};

function CategoryGlyph({
  id,
  className = 'w-6 h-6',
}: {
  id: ShopCategoryId;
  className?: string;
}) {
  switch (id) {
    case 'electronics':
      return <Smartphone className={className} />;
    case 'appliances':
      return <Refrigerator className={className} />;
    case 'furniture':
      return <Armchair className={className} />;
    case 'home_garden':
      return <Trees className={className} />;
    case 'clothing':
      return <Shirt className={className} />;
    case 'shoes':
      return <Footprints className={className} />;
    case 'beauty_health':
      return <Sparkles className={className} />;
    case 'kids':
      return <Baby className={className} />;
    case 'sport':
      return <Bike className={className} />;
    case 'auto':
      return <CarFront className={className} />;
    case 'repair':
      return <Hammer className={className} />;
    case 'groceries':
      return <ShoppingBasket className={className} />;
    case 'pets':
      return <PawPrint className={className} />;
    case 'books_stationery':
      return <BookOpen className={className} />;
    case 'jewelry':
      return <Gem className={className} />;
  }
}

function getCategoryMeta(id: ShopCategoryId): ShopCategoryMeta {
  return SHOP_CATEGORIES.find((c) => c.id === id) || SHOP_CATEGORIES[0];
}

export function KaspiShopView({
  language,
  currency,
  user,
  businessProducts = [],
  onAddBusinessProduct,
  onBack,
  onDone: _onDone,
  onRecordOrder,
}: {
  language: Language;
  currency: Currency;
  user: UserProfile | null;
  businessProducts?: BusinessProduct[];
  onAddBusinessProduct?: (product: BusinessProduct) => void;
  onBack: () => void;
  onDone: () => void;
  onRecordOrder: (order: OrderBooking) => void;
}) {
  const [activeTab, setActiveTab] = useState<ShopMainTab>('catalog');
  const [ordersSubTab, setOrdersSubTab] = useState<OrdersStatusTab>('delivery');

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ShopCategoryId | null>(null);
  const [detailProduct, setDetailProduct] = useState<MarketplaceProduct | null>(null);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [addProductOpen, setAddProductOpen] = useState(false);
  const [addedNotice, setAddedNotice] = useState('');

  // Persistent Favorites, Cart, Buyer Orders, Seller Listings
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() =>
    loadShopStorage<string[]>('paygo_shop_favorites', [])
  );
  const [cart, setCart] = useState<ShopCartItem[]>(() =>
    loadShopStorage<ShopCartItem[]>('paygo_shop_cart', [])
  );
  const [shopOrders, setShopOrders] = useState<ShopOrderRecord[]>(() =>
    loadShopStorage<ShopOrderRecord[]>('paygo_shop_orders', [])
  );
  const [sellerListings, setSellerListings] = useState<SellerListingRecord[]>(() =>
    loadShopStorage<SellerListingRecord[]>('paygo_shop_seller_listings', [])
  );
  const [justPlacedCode, setJustPlacedCode] = useState<string | null>(null);

  // Search tools inside Shop
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  // Checkout state
  const [fulfillment, setFulfillment] = useState<ShopFulfillmentMethod>('delivery');
  const [pickupPoint, setPickupPoint] = useState(PICKUP_POINTS[0].label);
  const [paymentPlan, setPaymentPlan] = useState<'0-0-12' | 'full'>('0-0-12');
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(
    user?.phone ? formatKzPhone(user.phone) : ''
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [comment, setComment] = useState('');
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem('paygo_shop_favorites', JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_shop_cart', JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_shop_orders', JSON.stringify(shopOrders));
    } catch {
      // ignore storage errors
    }
  }, [shopOrders]);

  useEffect(() => {
    try {
      localStorage.setItem('paygo_shop_seller_listings', JSON.stringify(sellerListings));
    } catch {
      // ignore storage errors
    }
  }, [sellerListings]);

  // Combine built-in catalog products with PAYGO Pay business products & Seller listings
  const userAddedProducts = useMemo<MarketplaceProduct[]>(() => {
    const bizItems: MarketplaceProduct[] = businessProducts
      .filter((bp) => bp.inStock)
      .map((bp) => ({
        id: bp.id,
        category: bp.category,
        title: { kk: bp.title, ru: bp.title, en: bp.title },
        brand: user?.name ? `PAYGO · ${user.name}` : 'PAYGO Partner',
        subtitle: {
          kk: bp.description || 'PAYGO Pay серіктес тауары',
          ru: bp.description || 'Товар каталога PAYGO',
          en: bp.description || 'PAYGO catalog item',
        },
        priceKzt: bp.priceKzt,
        image: bp.image,
        rating: 5.0,
        reviewsCount: 1,
        installmentMonths: bp.installment0012 ? 12 : 1,
        deliveryEta: { kk: 'Бүгін · 2 сағ', ru: 'Сегодня · 2 ч', en: 'Today · 2h' },
      }));

    const userProducts: MarketplaceProduct[] = sellerListings.map((item) => ({
      id: item.id,
      category: item.category,
      title: { kk: item.title, ru: item.title, en: item.title },
      brand: item.brand,
      subtitle: {
        kk: item.description || `${item.city} · Сатушы тауары`,
        ru: item.description || `${item.city} · Товар продавца`,
        en: item.description || `${item.city} · Seller listing`,
      },
      priceKzt: item.priceKzt,
      rating: 5.0,
      reviewsCount: 1,
      installmentMonths: 12,
      deliveryEta: { kk: item.city, ru: item.city, en: item.city },
    }));
    return [...bizItems, ...userProducts];
  }, [businessProducts, sellerListings, user?.name]);

  const allCatalogProducts = useMemo<MarketplaceProduct[]>(
    () => [...userAddedProducts, ...SHOP_PRODUCTS],
    [userAddedProducts]
  );

  const favoriteProducts = useMemo(
    () => allCatalogProducts.filter((p) => favoriteIds.includes(p.id)),
    [allCatalogProducts, favoriteIds]
  );

  const normalized = searchQuery.trim().toLowerCase();

  const matchingCategories = useMemo(() => {
    if (!normalized) return SHOP_CATEGORIES;
    return SHOP_CATEGORIES.filter(
      (cat) =>
        cat.title.kk.toLowerCase().includes(normalized) ||
        cat.title.ru.toLowerCase().includes(normalized) ||
        cat.title.en.toLowerCase().includes(normalized) ||
        cat.subcategories.kk.toLowerCase().includes(normalized) ||
        cat.subcategories.ru.toLowerCase().includes(normalized) ||
        cat.subcategories.en.toLowerCase().includes(normalized) ||
        cat.keywords.toLowerCase().includes(normalized)
    );
  }, [normalized]);

  const matchingProducts = useMemo(() => {
    let base = allCatalogProducts;
    if (selectedCategory) {
      base = base.filter((p) => p.category === selectedCategory);
    }
    if (!normalized) return base;

    return base.filter((p) => {
      const cat = getCategoryMeta(p.category);
      return (
        p.title.kk.toLowerCase().includes(normalized) ||
        p.title.ru.toLowerCase().includes(normalized) ||
        p.title.en.toLowerCase().includes(normalized) ||
        p.brand.toLowerCase().includes(normalized) ||
        p.subtitle.kk.toLowerCase().includes(normalized) ||
        p.subtitle.ru.toLowerCase().includes(normalized) ||
        p.subtitle.en.toLowerCase().includes(normalized) ||
        cat.title.kk.toLowerCase().includes(normalized) ||
        cat.title.ru.toLowerCase().includes(normalized) ||
        cat.title.en.toLowerCase().includes(normalized) ||
        cat.keywords.toLowerCase().includes(normalized)
      );
    });
  }, [allCatalogProducts, normalized, selectedCategory]);

  const popularShowcase = useMemo(
    () =>
      [
        allCatalogProducts.find((p) => p.id === 'mkt-phone'),
        allCatalogProducts.find((p) => p.id === 'mkt-fridge'),
        allCatalogProducts.find((p) => p.id === 'mkt-sofa'),
        allCatalogProducts.find((p) => p.id === 'mkt-sneakers'),
        allCatalogProducts.find((p) => p.id === 'mkt-laptop'),
        allCatalogProducts.find((p) => p.id === 'mkt-drill'),
      ].filter((x): x is MarketplaceProduct => Boolean(x)),
    [allCatalogProducts]
  );

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartKzt = cart.reduce((acc, item) => acc + item.product.priceKzt * item.quantity, 0);
  const totalCartConverted = convertFromKzt(totalCartKzt, currency);
  const activeDeliveryCount = shopOrders.filter((o) => o.status === 'delivery').length;

  const isFavorite = (productId: string) => favoriteIds.includes(productId);
  const toggleFavorite = (productId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
    );
  };

  const getItemQty = (productId: string) =>
    cart.find((c) => c.product.id === productId)?.quantity || 0;

  const addToCart = (product: MarketplaceProduct) => {
    setCheckoutError('');
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((i) =>
          i.product.id === productId ? { ...i, quantity: i.quantity + delta } : i
        )
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const handleHeaderBack = () => {
    if (activeTab !== 'catalog') {
      setActiveTab('catalog');
      return;
    }
    if (selectedCategory) {
      setSelectedCategory(null);
      return;
    }
    onBack();
  };

  const handleCheckoutSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const destinationValue =
      fulfillment === 'pickup' ? pickupPoint : deliveryAddress.trim();

    if (!customerName.trim() || !customerPhone.trim() || !destinationValue) {
      setCheckoutError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const referenceCode = `PGW-${Math.floor(100000 + Math.random() * 899999)}`;
    const planLabel =
      paymentPlan === '0-0-12'
        ? tr(SHOP_COPY.installmentBadge, language)
        : tr(SHOP_COPY.fullPayLabel, language);

    const fulfillmentLabel =
      fulfillment === 'pickup'
        ? tr(SHOP_COPY.pickupMethod, language)
        : tr(SHOP_COPY.deliveryMethod, language);

    const itemsSummary = cart
      .map(
        (item) =>
          `${tr(item.product.title, language)} × ${item.quantity} (${formatMoney(
            convertFromKzt(item.product.priceKzt * item.quantity, currency),
            currency,
            false
          )})`
      )
      .join('; ');

    const firstTitle =
      cart.length === 1
        ? cart[0].product.title
        : {
            kk: `${tr(cart[0].product.title, 'kk')} (+${cart.length - 1})`,
            ru: `${tr(cart[0].product.title, 'ru')} (+${cart.length - 1})`,
            en: `${tr(cart[0].product.title, 'en')} (+${cart.length - 1})`,
          };

    const { url, message } = buildWhatsAppOrderPayload({
      referenceCode,
      categoryNumber: 5,
      categoryTitle: tr(KASPI_TEXT.shop.title, language),
      subServiceTitle: itemsSummary,
      provider: 'PAYGO Магазин',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      quantity: totalCartItems,
      totalFormatted: formatMoney(totalCartConverted, currency, true),
      paymentMethodLabel: planLabel,
      details: [
        { label: tr(SHOP_COPY.fulfillmentLabel, language), value: fulfillmentLabel },
        { label: tr(KASPI_TEXT.shop.deliveryAddress, language), value: destinationValue },
        { label: tr(KASPI_TEXT.shop.paymentPlan, language), value: planLabel },
        ...(comment.trim()
          ? [{ label: tr(KASPI_TEXT.common.comment, language), value: comment.trim() }]
          : []),
      ],
    });

    const newShopOrder: ShopOrderRecord = {
      id: `shop-ord-${Date.now()}`,
      referenceCode,
      items: cart.map((c) => ({ product: c.product, quantity: c.quantity })),
      totalKzt: totalCartKzt,
      currency,
      paymentPlan,
      fulfillment,
      destination: destinationValue,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      status: 'delivery',
      statusStepText: 'Preparing',
      createdAtDate: new Date().toLocaleDateString(),
      createdAtTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      whatsappUrl: url,
    };

    const bookingOrder: OrderBooking = {
      id: `ord-${Date.now()}`,
      referenceCode,
      categoryId: 'shop',
      categoryTitle: KASPI_TEXT.shop.title,
      subServiceTitle: firstTitle,
      provider: 'PAYGO Магазин',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      amount: totalCartConverted,
      currency,
      paymentMethod: 'card',
      details: {
        Items: itemsSummary,
        Fulfillment: fulfillmentLabel,
        Address: destinationValue,
        Plan: planLabel,
      },
      whatsappUrl: url,
      whatsappMessage: message,
      createdAt: newShopOrder.createdAtTime,
    };

    setShopOrders((prev) => [newShopOrder, ...prev]);
    onRecordOrder(bookingOrder);
    setCart([]);
    setComment('');
    setJustPlacedCode(referenceCode);
    setOrdersSubTab('delivery');
    setActiveTab('orders');
  };

  const handleConfirmReceipt = (orderId: string) => {
    setShopOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: 'delivered' } : o))
    );
    setOrdersSubTab('delivered');
  };

  const handleSaveReview = (orderId: string, rating: number, text: string) => {
    setShopOrders((prev) =>
      prev.map((o) =>
        o.id === orderId ? { ...o, reviewRating: rating, reviewText: text } : o
      )
    );
  };

  const handleBuyAgain = (items: ShopOrderItemSnapshot[]) => {
    setCart((prev) => {
      const next = [...prev];
      items.forEach(({ product, quantity }) => {
        const idx = next.findIndex((i) => i.product.id === product.id);
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        } else {
          next.push({ product, quantity });
        }
      });
      return next;
    });
    setActiveTab('cart');
  };

  const handleAddSellerListing = (listing: SellerListingRecord) => {
    setSellerListings((prev) => [listing, ...prev]);
  };

  const handleCycleSellerDispatch = (listingId: string) => {
    setSellerListings((prev) =>
      prev.map((item) => {
        if (item.id !== listingId) return item;
        const nextStatus =
          item.dispatchStatus === 'listed'
            ? 'awaiting_shipment'
            : item.dispatchStatus === 'awaiting_shipment'
              ? 'shipped'
              : 'listed';
        return { ...item, dispatchStatus: nextStatus };
      })
    );
  };

  const handleRemoveSellerListing = (listingId: string) => {
    setSellerListings((prev) => prev.filter((item) => item.id !== listingId));
  };

  const renderProductCard = (product: MarketplaceProduct) => {
    const catMeta = getCategoryMeta(product.category);
    const price = convertFromKzt(product.priceKzt, currency);
    const monthly = price / product.installmentMonths;
    const showStub = !product.image || brokenImages[product.id];
    const qtyInCart = getItemQty(product.id);
    const favActive = isFavorite(product.id);

    return (
      <article
        key={product.id}
        className="group bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs hover:shadow-md transition-all"
      >
        <div className="relative">
          {/* Favorite Heart Icon */}
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label={tr(SHOP_COPY.toggleFavLabel, language)}
            aria-pressed={favActive}
            className={`absolute top-2.5 right-2.5 z-10 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-colors ${
              favActive
                ? 'bg-[#2563EB] text-white'
                : 'bg-white/90 dark:bg-slate-900/90 text-[#6B7280] dark:text-slate-300 hover:text-[#2563EB]'
            }`}
          >
            <Heart className={`w-4 h-4 ${favActive ? 'fill-white' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setDetailProduct(product)}
            className="w-full text-left block focus-visible:outline-none"
          >
            <div className="relative aspect-[4/3] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
              {!showStub ? (
                <img
                  src={product.image}
                  alt={tr(product.title, language)}
                  referrerPolicy="no-referrer"
                  onError={() => setBrokenImages((prev) => ({ ...prev, [product.id]: true }))}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${catMeta.gradientClass} flex flex-col items-center justify-center p-4`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl ${catMeta.iconBgClass} ${catMeta.iconTextClass} flex items-center justify-center shadow-xs mb-2`}
                  >
                    <CategoryGlyph id={product.category} className="w-8 h-8" />
                  </div>
                  <span className="text-[11px] font-bold tracking-wide text-[#6B7280] dark:text-slate-400">
                    {product.brand}
                  </span>
                </div>
              )}
            </div>

            <div className="p-4 pb-2 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#6B7280] dark:text-slate-400 truncate">
                {product.brand} · {tr(product.deliveryEta, language)}
              </p>

              <h3 className="text-sm sm:text-[15px] font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug line-clamp-2 min-h-[40px]">
                {tr(product.title, language)}
              </h3>

              {/* Star Rating */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <div className="flex items-center gap-0.5 text-amber-400" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((idx) => (
                    <Star
                      key={idx}
                      className={`w-3.5 h-3.5 ${
                        idx < Math.round(product.rating)
                          ? 'fill-amber-400 text-amber-400'
                          : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-[#1A1A1A] dark:text-slate-200 tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[11px] text-[#6B7280] dark:text-slate-400 tabular-nums">
                  ({product.reviewsCount} {tr(SHOP_COPY.reviewsWord, language)})
                </span>
              </div>
            </div>
          </button>
        </div>

        <div className="px-4 pb-4 pt-2 space-y-3">
          {/* Price + 0-0-12 Installment Badge */}
          <div className="space-y-1">
            <div className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
              {formatMoney(price, currency, false)}
            </div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-800/60 text-[11px] font-bold text-amber-900 dark:text-amber-300 tabular-nums">
              <span>{tr(SHOP_COPY.installmentBadge, language)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {formatMoney(monthly, currency, false)} × {product.installmentMonths}
              </span>
            </div>
          </div>

          {/* Add to Cart / Quantity Stepper */}
          {qtyInCart === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="w-full min-h-[44px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
            >
              <ShoppingCart className="w-4 h-4 shrink-0" />
              <span>{tr(SHOP_COPY.addToCart, language)}</span>
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 min-h-[44px] px-1.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700">
              <button
                type="button"
                onClick={() => updateCartQty(product.id, -1)}
                aria-label="Decrease quantity"
                className="w-9 h-9 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center text-[#1A1A1A] dark:text-slate-100 hover:border-[#2563EB]"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-mono text-sm font-extrabold text-[#2563EB] tabular-nums">
                {qtyInCart} {tr(SHOP_COPY.itemsCountSuffix, language)}
              </span>
              <button
                type="button"
                onClick={() => updateCartQty(product.id, 1)}
                aria-label="Increase quantity"
                className="w-9 h-9 rounded-lg bg-[#2563EB] text-white flex items-center justify-center hover:bg-[#1D4ED8]"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </article>
    );
  };

  const activeCategoryMeta = selectedCategory ? getCategoryMeta(selectedCategory) : null;

  const shopNavItems: {
    id: ShopMainTab;
    label: string;
    icon: typeof LayoutGrid;
    badge?: number;
  }[] = [
    { id: 'catalog', label: tr(SHOP_COPY.navTabs.catalog, language), icon: LayoutGrid },
    {
      id: 'favorites',
      label: tr(SHOP_COPY.navTabs.favorites, language),
      icon: Heart,
      badge: favoriteProducts.length > 0 ? favoriteProducts.length : undefined,
    },
    {
      id: 'cart',
      label: tr(SHOP_COPY.navTabs.cart, language),
      icon: ShoppingCart,
      badge: totalCartItems > 0 ? totalCartItems : undefined,
    },
    {
      id: 'orders',
      label: tr(SHOP_COPY.navTabs.orders, language),
      icon: PackageCheck,
      badge: activeDeliveryCount > 0 ? activeDeliveryCount : undefined,
    },
  ];

  const headerTitle =
    activeTab === 'favorites'
      ? tr(SHOP_COPY.navTabs.favorites, language)
      : activeTab === 'cart'
        ? tr(SHOP_COPY.cartTitle, language)
        : activeTab === 'orders'
          ? tr(SHOP_COPY.navTabs.orders, language)
          : activeCategoryMeta
            ? tr(activeCategoryMeta.title, language)
            : tr(SHOP_COPY.title, language);

  return (
    <div className="space-y-4 pb-24">
      {/* 1. TOP HEADER BAR */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={handleHeaderBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
            {headerTitle}
          </h1>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setAddProductOpen(true)}
            className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 whitespace-nowrap shadow-md shadow-blue-600/25 shrink-0"
          >
            <Plus className="w-4 h-4 stroke-[2.75] shrink-0" />
            <span>{tr(SHOP_COPY.addProductBtn, language)}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            aria-label={tr(SHOP_COPY.cartTitle, language)}
            className={`relative min-h-[44px] px-3.5 rounded-xl border font-bold text-xs sm:text-sm flex items-center gap-2 shrink-0 ${
              activeTab === 'cart'
                ? 'bg-[#2563EB] text-white border-[#2563EB]'
                : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB]'
            }`}
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline whitespace-nowrap">{tr(SHOP_COPY.cartTitle, language)}</span>
            {totalCartItems > 0 && (
              <span
                className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-extrabold flex items-center justify-center tabular-nums ${
                  activeTab === 'cart' ? 'bg-white text-[#2563EB]' : 'bg-[#2563EB] text-white'
                }`}
              >
                {totalCartItems}
              </span>
            )}
          </button>
        </div>
      </div>

      {addedNotice && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{addedNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setAddedNotice('')}
            aria-label="Close"
            className="p-1 rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 2. INTERNAL SHOP NAVIGATION BAR (Каталог | Избранное | Корзина | Мои заказы) */}
      <nav
        aria-label="Shop Sections"
        className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800 shadow-xs"
      >
        {shopNavItems.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative min-h-[44px] px-1.5 py-1.5 rounded-xl flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 transition-colors ${
                active
                  ? 'bg-[#2563EB] text-white shadow-xs'
                  : 'text-[#6B7280] dark:text-slate-400 hover:text-[#1A1A1A] dark:hover:text-slate-100 hover:bg-[#F5F5F7] dark:hover:bg-slate-800'
              }`}
            >
              <div className="relative flex items-center">
                <Icon className="w-4 h-4 shrink-0" />
                {tab.badge !== undefined && (
                  <span
                    className={`sm:hidden -mt-3 -mr-2 ml-0.5 min-w-[16px] h-4 px-1 rounded-full text-[10px] font-extrabold flex items-center justify-center tabular-nums ${
                      active ? 'bg-white text-[#2563EB]' : 'bg-[#2563EB] text-white'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] sm:text-xs font-bold whitespace-nowrap truncate max-w-full">
                {tab.label}
              </span>
              {tab.badge !== undefined && (
                <span
                  className={`hidden sm:inline-flex min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold items-center justify-center tabular-nums ${
                    active ? 'bg-white text-[#2563EB]' : 'bg-[#2563EB] text-white'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ---------------- TAB: ИЗБРАННОЕ ---------------- */}
      {activeTab === 'favorites' ? (
        favoriteProducts.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 sm:p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-[#2563EB] flex items-center justify-center mx-auto">
              <Heart className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(SHOP_COPY.emptyFavTitle, language)}
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-slate-400">
                {tr(SHOP_COPY.emptyFavHint, language)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(SHOP_COPY.goToCatalog, language)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {favoriteProducts.map((product) => {
              const catMeta = getCategoryMeta(product.category);
              const price = convertFromKzt(product.priceKzt, currency);
              const qtyInCart = getItemQty(product.id);
              const showStub = !product.image || brokenImages[product.id];

              return (
                <article
                  key={product.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="relative aspect-[4/3] bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden">
                      {!showStub ? (
                        <img
                          src={product.image}
                          alt={tr(product.title, language)}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                          }
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${catMeta.gradientClass} flex flex-col items-center justify-center p-4`}
                        >
                          <div
                            className={`w-14 h-14 rounded-2xl ${catMeta.iconBgClass} ${catMeta.iconTextClass} flex items-center justify-center mb-1`}
                          >
                            <CategoryGlyph id={product.category} className="w-7 h-7" />
                          </div>
                          <span className="text-[11px] font-bold text-[#6B7280]">
                            {product.brand}
                          </span>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => toggleFavorite(product.id)}
                        aria-label="Remove from favorites"
                        className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-sm"
                      >
                        <Heart className="w-4 h-4 fill-white" />
                      </button>
                    </div>

                    <div className="p-4 space-y-1.5">
                      <p className="text-[11px] font-semibold text-[#6B7280] dark:text-slate-400">
                        {product.brand}
                      </p>
                      <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 line-clamp-2">
                        {tr(product.title, language)}
                      </h3>
                      <div className="font-mono text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                        {formatMoney(price, currency, false)}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (qtyInCart === 0) addToCart(product);
                        setActiveTab('cart');
                      }}
                      className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {qtyInCart > 0
                          ? tr(SHOP_COPY.goToCart, language)
                          : tr(SHOP_COPY.moveToCart, language)}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(product.id)}
                      aria-label="Delete from favorites"
                      className="min-h-[42px] min-w-[42px] rounded-xl border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-[#6B7280] hover:text-[#2563EB] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : activeTab === 'cart' ? (
        /* ---------------- TAB: КОРЗИНА & ОФОРМЛЕНИЕ ЗАКАЗА ---------------- */
        cart.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 sm:p-10 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-[#F5F5F7] dark:bg-slate-800 text-[#2563EB] flex items-center justify-center mx-auto">
              <ShoppingCart className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-sm mx-auto">
              <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(SHOP_COPY.emptyCartTitle, language)}
              </h2>
              <p className="text-sm text-[#6B7280] dark:text-slate-400">
                {tr(SHOP_COPY.emptyCartHint, language)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('catalog')}
              className="min-h-[44px] px-6 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
            >
              {tr(SHOP_COPY.goToCatalog, language)}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 divide-y divide-[#E5E7EB] dark:divide-slate-800 overflow-hidden shadow-xs">
              {cart.map(({ product, quantity }) => {
                const catMeta = getCategoryMeta(product.category);
                const itemTotal = convertFromKzt(product.priceKzt * quantity, currency);
                const showStub = !product.image || brokenImages[product.id];
                return (
                  <div key={product.id} className="p-4 flex items-center gap-3.5">
                    <div className="w-16 h-16 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 overflow-hidden shrink-0">
                      {!showStub ? (
                        <img
                          src={product.image}
                          alt={tr(product.title, language)}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${catMeta.gradientClass} flex items-center justify-center ${catMeta.iconTextClass}`}
                        >
                          <CategoryGlyph id={product.category} className="w-6 h-6" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <p className="text-[11px] font-semibold text-[#6B7280] dark:text-slate-400 truncate">
                        {product.brand}
                      </p>
                      <h3 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 line-clamp-2">
                        {tr(product.title, language)}
                      </h3>
                      <p className="font-mono text-sm font-extrabold text-[#2563EB] tabular-nums">
                        {formatMoney(itemTotal, currency, false)}
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => removeFromCart(product.id)}
                        aria-label="Remove item"
                        className="p-1.5 rounded-lg text-[#6B7280] hover:text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/30"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <div className="flex items-center gap-1.5 bg-[#F5F5F7] dark:bg-slate-800 rounded-xl p-1">
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, -1)}
                          aria-label="Decrease"
                          className="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono text-xs font-extrabold tabular-nums">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(product.id, 1)}
                          aria-label="Increase"
                          className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Checkout Form with Доставка / Самовывоз */}
            <form
              onSubmit={handleCheckoutSubmit}
              className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-5 space-y-4 shadow-xs"
            >
              <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                {tr(SHOP_COPY.checkoutTitle, language)}
              </h2>

              <div className="p-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between">
                <span className="text-sm font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(SHOP_COPY.totalLabel, language)} ({totalCartItems}{' '}
                  {tr(SHOP_COPY.itemsCountSuffix, language)})
                </span>
                <div className="text-right">
                  <div className="font-mono text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                    {formatMoney(totalCartConverted, currency, false)}
                  </div>
                  {paymentPlan === '0-0-12' && (
                    <div className="text-[11px] font-bold text-[#2563EB] tabular-nums">
                      {formatMoney(totalCartConverted / 12, currency, false)} × 12{' '}
                      {tr(SHOP_COPY.monthlyLabel, language)}
                    </div>
                  )}
                </div>
              </div>

              {/* Fulfillment Selector: Доставка / Самовывоз */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {tr(SHOP_COPY.fulfillmentLabel, language)}
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFulfillment('delivery');
                      setCheckoutError('');
                    }}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      fulfillment === 'delivery'
                        ? 'border-2 border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                        : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
                    }`}
                  >
                    <Truck className="w-4 h-4 shrink-0" />
                    <span>{tr(SHOP_COPY.deliveryMethod, language)}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFulfillment('pickup');
                      setCheckoutError('');
                    }}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 ${
                      fulfillment === 'pickup'
                        ? 'border-2 border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                        : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
                    }`}
                  >
                    <Store className="w-4 h-4 shrink-0" />
                    <span>{tr(SHOP_COPY.pickupMethod, language)}</span>
                  </button>
                </div>
              </div>

              {/* Payment Plan Toggle */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setPaymentPlan('0-0-12')}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold ${
                    paymentPlan === '0-0-12'
                      ? 'border-2 border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                      : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
                  }`}
                >
                  {tr(SHOP_COPY.installmentBadge, language)}
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentPlan('full')}
                  className={`min-h-[44px] px-3 rounded-xl border text-xs font-bold ${
                    paymentPlan === 'full'
                      ? 'border-2 border-[#2563EB] bg-[#2563EB]/5 text-[#2563EB]'
                      : 'border-[#E5E7EB] dark:border-slate-700 text-[#1A1A1A] dark:text-slate-100'
                  }`}
                >
                  {tr(SHOP_COPY.fullPayLabel, language)}
                </button>
              </div>

              {checkoutError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
                  {checkoutError}
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(KASPI_TEXT.common.yourName, language)} *
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    setCheckoutError('');
                  }}
                  className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                  required
                />
              </div>

              <div>
                <PhoneInputKZ
                  language={language}
                  label={`${tr(KASPI_TEXT.common.yourPhone, language)} *`}
                  value={customerPhone}
                  onChange={(val) => {
                    setCustomerPhone(val);
                    setCheckoutError('');
                  }}
                  required
                />
              </div>

              {fulfillment === 'delivery' ? (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                    {tr(KASPI_TEXT.shop.deliveryAddress, language)} *
                  </label>
                  <input
                    type="text"
                    value={deliveryAddress}
                    onChange={(e) => {
                      setDeliveryAddress(e.target.value);
                      setCheckoutError('');
                    }}
                    placeholder={tr(SHOP_COPY.deliveryPlaceholder, language)}
                    className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                    required
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                    {tr(SHOP_COPY.pickupPointLabel, language)} *
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-[#2563EB] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={pickupPoint}
                      onChange={(e) => setPickupPoint(e.target.value)}
                      className="w-full min-h-[46px] pl-10 pr-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-medium"
                    >
                      {PICKUP_POINTS.map((pt) => (
                        <option key={pt.id} value={pt.label}>
                          {pt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                  {tr(KASPI_TEXT.common.comment, language)}
                </label>
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{tr(SHOP_COPY.submitOrder, language)}</span>
              </button>
            </form>
          </div>
        )
      ) : activeTab === 'orders' ? (
        /* ---------------- TAB: МОИ ЗАКАЗЫ (Доставка | Выдан | Куплено | Продано) ---------------- */
        <KaspiShopOrdersView
          language={language}
          currency={currency}
          user={user}
          orders={shopOrders}
          sellerListings={sellerListings}
          activeStatusTab={ordersSubTab}
          onChangeStatusTab={setOrdersSubTab}
          justPlacedCode={justPlacedCode}
          onDismissBanner={() => setJustPlacedCode(null)}
          onConfirmReceipt={handleConfirmReceipt}
          onSaveReview={handleSaveReview}
          onBuyAgain={handleBuyAgain}
          onAddSellerListing={handleAddSellerListing}
          onCycleSellerDispatch={handleCycleSellerDispatch}
          onRemoveSellerListing={handleRemoveSellerListing}
          onGoToCatalog={() => setActiveTab('catalog')}
        />
      ) : (
        /* ---------------- TAB: КАТАЛОГ ---------------- */
        <>
          {/* Large Search Bar with Left Loupe, Clear, Photo & Voice icons */}
          <div className="relative flex items-center w-full bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-700 focus-within:border-[#2563EB] shadow-xs px-3.5 min-h-[52px]">
            <Search className="w-5 h-5 text-[#6B7280] dark:text-slate-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tr(SHOP_COPY.searchPlaceholder, language)}
              aria-label={tr(SHOP_COPY.searchPlaceholder, language)}
              className="flex-1 min-w-0 bg-transparent px-3 py-3 text-sm sm:text-[15px] font-medium text-[#1A1A1A] dark:text-slate-100 placeholder:text-[#9CA3AF] focus:outline-none"
            />
            <div className="flex items-center gap-1 shrink-0">
              {searchQuery.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={tr(SHOP_COPY.clearSearch, language)}
                  className="w-9 h-9 rounded-xl text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-white hover:bg-[#F5F5F7] dark:hover:bg-slate-800 flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setPhotoModalOpen(true)}
                aria-label={tr(SHOP_COPY.photoSearch, language)}
                title={tr(SHOP_COPY.photoSearch, language)}
                className="w-9 h-9 rounded-xl text-[#6B7280] hover:text-[#2563EB] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <Camera className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setVoiceModalOpen(true)}
                aria-label={tr(SHOP_COPY.voiceSearch, language)}
                title={tr(SHOP_COPY.voiceSearch, language)}
                className="w-9 h-9 rounded-xl text-[#6B7280] hover:text-[#2563EB] hover:bg-[#F5F5F7] dark:hover:bg-slate-800 flex items-center justify-center"
              >
                <Mic className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Horizontal Quick Category Switcher when inside a category */}
          {selectedCategory && (
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB] text-xs font-bold text-[#1A1A1A] dark:text-slate-100 whitespace-nowrap shrink-0"
              >
                {tr(SHOP_COPY.backToAllCats, language)}
              </button>
              {SHOP_CATEGORIES.map((cat) => {
                const isActive = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border ${
                      isActive
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-white dark:bg-slate-900 text-[#1A1A1A] dark:text-slate-100 border-[#E5E7EB] dark:border-slate-700 hover:border-[#2563EB]'
                    }`}
                  >
                    {tr(cat.title, language)}
                  </button>
                );
              })}
            </div>
          )}

          {/* LIVE SEARCH MODE */}
          {normalized ? (
            <div className="space-y-6">
              {matchingCategories.length > 0 && !selectedCategory && (
                <section className="space-y-3">
                  <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {tr(SHOP_COPY.matchingCategories, language)} ({matchingCategories.length})
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                    {matchingCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`text-left p-3.5 rounded-2xl bg-gradient-to-br ${cat.gradientClass} border border-[#E5E7EB]/80 dark:border-slate-800 hover:border-[#2563EB] shadow-xs hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-2.5`}
                      >
                        <div
                          className={`w-10 h-10 rounded-xl ${cat.iconBgClass} ${cat.iconTextClass} flex items-center justify-center`}
                        >
                          <CategoryGlyph id={cat.id} className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-tight">
                            {tr(cat.title, language)}
                          </div>
                          <div className="text-[11px] text-[#6B7280] dark:text-slate-400 line-clamp-2 mt-0.5">
                            {tr(cat.subcategories, language)}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(SHOP_COPY.searchResultsHeading, language)} ({matchingProducts.length})
                </h2>

                {matchingProducts.length === 0 ? (
                  <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-8 text-center text-sm text-[#6B7280] dark:text-slate-400">
                    {tr(SHOP_COPY.nothingFound, language)}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {matchingProducts.map(renderProductCard)}
                  </div>
                )}
              </section>
            </div>
          ) : selectedCategory ? (
            /* SELECTED CATEGORY PRODUCT SHOWCASE */
            <div className="space-y-4">
              {activeCategoryMeta && (
                <div
                  className={`p-4 rounded-2xl bg-gradient-to-r ${activeCategoryMeta.gradientClass} border border-[#E5E7EB]/80 dark:border-slate-800 flex items-center gap-3.5`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl ${activeCategoryMeta.iconBgClass} ${activeCategoryMeta.iconTextClass} flex items-center justify-center shrink-0`}
                  >
                    <CategoryGlyph id={activeCategoryMeta.id} className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {tr(activeCategoryMeta.title, language)}
                    </h2>
                    <p className="text-xs text-[#6B7280] dark:text-slate-400">
                      {tr(activeCategoryMeta.subcategories, language)} · {matchingProducts.length}{' '}
                      {tr(SHOP_COPY.itemsCountSuffix, language)}
                    </p>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {matchingProducts.map(renderProductCard)}
              </div>
            </div>
          ) : (
            /* DEFAULT SHOP HOME: NEWLY ADDED PRODUCTS + 15-CATEGORY GRID + POPULAR PICKS */
            <div className="space-y-7">
              {userAddedProducts.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                      {tr(SHOP_COPY.newListingsHeading, language)}
                    </h2>
                    <span className="text-xs font-bold text-[#2563EB] tabular-nums">
                      {userAddedProducts.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {userAddedProducts.map(renderProductCard)}
                  </div>
                </section>
              )}

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                    {tr(SHOP_COPY.categoriesHeading, language)}
                  </h2>
                  <span className="text-xs font-semibold text-[#6B7280] dark:text-slate-400 tabular-nums">
                    {SHOP_CATEGORIES.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {SHOP_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`group text-left p-3.5 rounded-2xl bg-gradient-to-br ${cat.gradientClass} border border-[#E5E7EB]/85 dark:border-slate-800 hover:border-[#2563EB] shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-3 min-h-[124px]`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div
                          className={`w-11 h-11 rounded-2xl ${cat.iconBgClass} ${cat.iconTextClass} flex items-center justify-center shrink-0`}
                        >
                          <CategoryGlyph id={cat.id} className="w-5 h-5" />
                        </div>
                        <ChevronRight className="w-4 h-4 text-[#9CA3AF] group-hover:text-[#2563EB] shrink-0 mt-1" />
                      </div>
                      <div className="space-y-0.5">
                        <h3 className="text-xs sm:text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 leading-snug">
                          {tr(cat.title, language)}
                        </h3>
                        <p className="text-[11px] text-[#6B7280] dark:text-slate-400 line-clamp-2 leading-tight">
                          {tr(cat.subcategories, language)}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(SHOP_COPY.popularHeading, language)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {popularShowcase.map(renderProductCard)}
                </div>
              </section>
            </div>
          )}
        </>
      )}

      {/* STICKY BOTTOM CART BAR WHEN ITEMS IN CART AND NOT IN CART TAB */}
      {totalCartItems > 0 && activeTab !== 'cart' && (
        <div className="fixed bottom-20 md:bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-md">
          <button
            type="button"
            onClick={() => setActiveTab('cart')}
            className="w-full min-h-[52px] px-4 rounded-2xl bg-[#1A1A1A] dark:bg-[#2563EB] text-white shadow-xl flex items-center justify-between gap-3 hover:opacity-95"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#2563EB] dark:bg-white/20 flex items-center justify-center font-mono text-xs font-extrabold tabular-nums">
                {totalCartItems}
              </div>
              <span className="text-sm font-bold whitespace-nowrap">
                {tr(SHOP_COPY.cartTitle, language)}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-sm font-extrabold tabular-nums">
                {formatMoney(totalCartConverted, currency, false)}
              </span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </div>
          </button>
        </div>
      )}

      {/* PRODUCT DETAIL MODAL */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={tr(detailProduct.title, language)}
        >
          <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
            <div className="relative aspect-[16/10] bg-[#F5F5F7] dark:bg-slate-800">
              {detailProduct.image && !brokenImages[detailProduct.id] ? (
                <img
                  src={detailProduct.image}
                  alt={tr(detailProduct.title, language)}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div
                  className={`w-full h-full bg-gradient-to-br ${getCategoryMeta(detailProduct.category).gradientClass} flex flex-col items-center justify-center`}
                >
                  <div
                    className={`w-16 h-16 rounded-2xl ${getCategoryMeta(detailProduct.category).iconBgClass} ${getCategoryMeta(detailProduct.category).iconTextClass} flex items-center justify-center mb-2`}
                  >
                    <CategoryGlyph id={detailProduct.category} className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-bold text-[#6B7280]">{detailProduct.brand}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() => toggleFavorite(detailProduct.id)}
                aria-label={tr(SHOP_COPY.toggleFavLabel, language)}
                className={`absolute top-3 left-3 w-10 h-10 rounded-full flex items-center justify-center shadow-md ${
                  isFavorite(detailProduct.id)
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white/90 dark:bg-slate-900/90 text-[#6B7280] hover:text-[#2563EB]'
                }`}
              >
                <Heart className={`w-5 h-5 ${isFavorite(detailProduct.id) ? 'fill-white' : ''}`} />
              </button>

              <button
                type="button"
                onClick={() => setDetailProduct(null)}
                aria-label="Close"
                className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 dark:bg-slate-900/90 text-[#1A1A1A] dark:text-slate-100 flex items-center justify-center shadow-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#6B7280] dark:text-slate-400">
                  {detailProduct.brand} · {tr(detailProduct.deliveryEta, language)}
                </p>
                <h2 className="text-lg font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {tr(detailProduct.title, language)}
                </h2>
                <p className="text-sm text-[#6B7280] dark:text-slate-400">
                  {tr(detailProduct.subtitle, language)}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB] dark:border-slate-800">
                <div>
                  <div className="font-mono text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 tabular-nums">
                    {formatMoney(convertFromKzt(detailProduct.priceKzt, currency), currency, false)}
                  </div>
                  <div className="text-xs font-bold text-[#2563EB] tabular-nums">
                    {tr(SHOP_COPY.installmentBadge, language)} ·{' '}
                    {formatMoney(
                      convertFromKzt(detailProduct.priceKzt, currency) /
                        detailProduct.installmentMonths,
                      currency,
                      false
                    )}{' '}
                    × {detailProduct.installmentMonths}
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm font-bold text-[#1A1A1A] dark:text-slate-100">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span>{detailProduct.rating.toFixed(1)}</span>
                  <span className="text-xs text-[#6B7280]">({detailProduct.reviewsCount})</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    addToCart(detailProduct);
                    setDetailProduct(null);
                  }}
                  className="min-h-[46px] px-4 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 hover:bg-[#E5E7EB] text-[#1A1A1A] dark:text-slate-100 font-bold text-sm flex items-center justify-center gap-2"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>{tr(SHOP_COPY.addToCart, language)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (getItemQty(detailProduct.id) === 0) addToCart(detailProduct);
                    setDetailProduct(null);
                    setActiveTab('cart');
                  }}
                  className="min-h-[46px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm"
                >
                  {tr(SHOP_COPY.checkoutTitle, language)}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SHOP VOICE & PHOTO SEARCH MODALS */}
      {voiceModalOpen && (
        <VoiceSearchModal
          language={language}
          onClose={() => setVoiceModalOpen(false)}
          onApplyQuery={(q) => setSearchQuery(q)}
        />
      )}

      {photoModalOpen && (
        <VisualSearchModal
          language={language}
          currency={currency}
          onClose={() => setPhotoModalOpen(false)}
          onNavigateModule={() => setPhotoModalOpen(false)}
        />
      )}

      {addProductOpen && (
        <AddProductModal
          language={language}
          initialCategory={selectedCategory || 'electronics'}
          onClose={() => setAddProductOpen(false)}
          onPublish={(product) => {
            if (onAddBusinessProduct) {
              onAddBusinessProduct(product);
            } else {
              handleAddSellerListing({
                id: product.id,
                title: product.title,
                category: product.category,
                brand: user?.name || 'PAYGO Seller',
                priceKzt: product.priceKzt,
                description: product.description || '',
                city: user?.city || 'Алматы',
                sellerPhone: user?.phone ? formatKzPhone(user.phone) : '',
                dispatchStatus: 'listed',
                createdAtDate: product.createdAt,
              });
            }
            setActiveTab('catalog');
            setSelectedCategory(null);
            setSearchQuery('');
            setAddedNotice(
              language === 'ru'
                ? `Товар «${product.title}» опубликован и добавлен в каталог!`
                : language === 'kk'
                  ? `«${product.title}» тауары жарияланып, каталогқа қосылды!`
                  : `"${product.title}" published to the catalog!`
            );
          }}
        />
      )}
    </div>
  );
}
