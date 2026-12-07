import { ChangeEvent, FormEvent, useState } from 'react';
import { ImagePlus, Trash2, Upload, X } from 'lucide-react';
import { BusinessProduct, Language, ShopCategoryId } from '../types';
import { KASPI_TEXT, tr } from '../data/kaspiData';
import { SHOP_CATEGORIES } from '../data/shopData';
import { readImageFileCompressed } from '../utils/image';

const ADD_PROD_COPY = {
  modalTitle: {
    kk: 'Жаңа тауар қосу',
    ru: 'Добавить товар',
    en: 'Add New Product',
  },
  photoLabel: {
    kk: 'Тауар фотосы',
    ru: 'Фото товара',
    en: 'Product Photo',
  },
  uploadPhoto: {
    kk: 'Фото жүктеу (галереядан)',
    ru: 'Загрузить фото',
    en: 'Upload Photo',
  },
  changePhoto: {
    kk: 'Фотоны ауыстыру',
    ru: 'Заменить фото',
    en: 'Change Photo',
  },
  titleLabel: {
    kk: 'Тауар атауы',
    ru: 'Название',
    en: 'Product Name',
  },
  titlePlaceholder: {
    kk: 'Мысалы: AirPods Pro 2 / Кофемашина',
    ru: 'Например: AirPods Pro 2 / Кофемашина',
    en: 'e.g. AirPods Pro 2 / Espresso Machine',
  },
  categoryLabel: {
    kk: 'Санат',
    ru: 'Категория',
    en: 'Category',
  },
  priceLabel: {
    kk: 'Бағасы (₸)',
    ru: 'Цена в ₸',
    en: 'Price in ₸',
  },
  descLabel: {
    kk: 'Сипаттамасы',
    ru: 'Описание',
    en: 'Description',
  },
  descPlaceholder: {
    kk: 'Сипаттамасы, жағдайы, сипаттамалары...',
    ru: 'Состояние, характеристики, комплектация...',
    en: 'Condition, specs, included items...',
  },
  installmentLabel: {
    kk: '0-0-12 бөліп төлеу қолжетімді',
    ru: 'Доступна рассрочка 0-0-12',
    en: 'Eligible for 0-0-12 Installment',
  },
  publishBtn: {
    kk: 'Жариялау',
    ru: 'Опубликовать',
    en: 'Publish',
  },
};

export function AddProductModal({
  language,
  initialCategory = 'electronics',
  onClose,
  onPublish,
}: {
  language: Language;
  initialCategory?: ShopCategoryId;
  onClose: () => void;
  onPublish: (product: BusinessProduct) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<ShopCategoryId>(initialCategory);
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [installment0012, setInstallment0012] = useState(true);
  const [error, setError] = useState('');

  const handlePhotoChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readImageFileCompressed(file);
      setImage(dataUrl);
    } catch {
      // ignore read failure
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const parsedPrice = Number(price);
    if (!title.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError(tr(KASPI_TEXT.common.requiredError, language));
      return;
    }

    const newProduct: BusinessProduct = {
      id: `biz-prod-${Date.now()}`,
      title: title.trim(),
      category,
      priceKzt: Math.round(parsedPrice),
      description: description.trim() || undefined,
      image: image || undefined,
      installment0012,
      inStock: true,
      createdAt: new Date().toLocaleDateString(),
    };

    onPublish(newProduct);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={tr(ADD_PROD_COPY.modalTitle, language)}
    >
      <div className="w-full sm:max-w-lg bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
            {tr(ADD_PROD_COPY.modalTitle, language)}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-[#6B7280] hover:bg-[#F5F5F7] dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 max-h-[82vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Photo upload */}
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
              {tr(ADD_PROD_COPY.photoLabel, language)}
            </label>
            {image ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#E5E7EB] dark:border-slate-700 bg-[#F5F5F7] dark:bg-slate-800 aspect-[16/9]">
                <img
                  src={image}
                  alt={title || 'Product preview'}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2.5 right-2.5 flex items-center gap-2">
                  <label className="min-h-[36px] px-3 rounded-xl bg-white/95 dark:bg-slate-900/95 text-[#1A1A1A] dark:text-slate-100 text-xs font-bold flex items-center gap-1.5 shadow-md cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span>{tr(ADD_PROD_COPY.changePhoto, language)}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoChange}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    aria-label="Remove photo"
                    className="w-9 h-9 rounded-xl bg-white/95 dark:bg-slate-900/95 text-red-600 flex items-center justify-center shadow-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center justify-center gap-2 min-h-[104px] px-4 py-4 rounded-2xl border-2 border-dashed border-[#D1D5DB] dark:border-slate-700 hover:border-[#2563EB] bg-[#F8FAFC] dark:bg-slate-800/50 text-xs font-bold text-[#6B7280] dark:text-slate-300 cursor-pointer transition-colors">
                <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                  <ImagePlus className="w-5 h-5" />
                </div>
                <span>{tr(ADD_PROD_COPY.uploadPhoto, language)}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            )}
          </div>

          {/* Product Name */}
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
              {tr(ADD_PROD_COPY.titleLabel, language)} *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setError('');
              }}
              placeholder={tr(ADD_PROD_COPY.titlePlaceholder, language)}
              className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#2563EB]"
              required
            />
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {tr(ADD_PROD_COPY.categoryLabel, language)} *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ShopCategoryId)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm font-semibold focus:outline-none focus:border-[#2563EB]"
              >
                {SHOP_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {tr(c.title, language)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
                {tr(ADD_PROD_COPY.priceLabel, language)} *
              </label>
              <input
                type="number"
                min="1"
                step="any"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setError('');
                }}
                placeholder="45000"
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 font-mono font-bold text-sm tabular-nums focus:outline-none focus:border-[#2563EB]"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5">
              {tr(ADD_PROD_COPY.descLabel, language)}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={tr(ADD_PROD_COPY.descPlaceholder, language)}
              className="w-full p-3.5 rounded-xl border border-[#E5E7EB] dark:border-slate-700 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#2563EB]"
            />
          </div>

          {/* 0-0-12 toggle */}
          <label className="min-h-[44px] px-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-between gap-2 cursor-pointer">
            <span className="text-xs font-bold text-[#1A1A1A] dark:text-slate-100">
              {tr(ADD_PROD_COPY.installmentLabel, language)}
            </span>
            <input
              type="checkbox"
              checked={installment0012}
              onChange={(e) => setInstallment0012(e.target.checked)}
              className="w-4 h-4 accent-[#2563EB]"
            />
          </label>

          <button
            type="submit"
            className="w-full min-h-[48px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-extrabold text-sm shadow-md shadow-blue-600/20"
          >
            {tr(ADD_PROD_COPY.publishBtn, language)}
          </button>
        </form>
      </div>
    </div>
  );
}
