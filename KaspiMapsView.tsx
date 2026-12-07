import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Coffee,
  Cross,
  Fuel,
  Landmark,
  LocateFixed,
  MapPin,
  Minus,
  Navigation,
  Plus,
  QrCode,
  Search,
  X,
} from 'lucide-react';
import { ActiveModule, Language } from '../types';
import {
  MAP_LOCATIONS,
  MapCategoryId,
  MapLocationPoint,
} from '../data/ecosystemExtrasData';
import { KASPI_TEXT, tr } from '../data/kaspiData';

const MAPS_COPY = {
  title: { kk: 'PAYGO Maps', ru: 'PAYGO Maps', en: 'PAYGO Maps' },
  subtitle: {
    kk: 'Қала картасы: банкоматтар, PAYGO QR серіктестері, кофехана, АЗС және дәріхана',
    ru: 'Карта города: поиск адресов, банкоматы, партнёры PAYGO QR, кафе, АЗС и аптеки',
    en: 'City map: address search, ATMs, PAYGO QR partners, cafes, fuel & pharmacies',
  },
  searchPlaceholder: {
    kk: 'Мекенжай немесе орын атауын енгізіңіз (мысалы: Достық, Абай)...',
    ru: 'Поиск адреса или места (например: Толе би, Достык, Mega)...',
    en: 'Search street address or place (e.g. Dostyk, Abay, Mega)...',
  },
  cats: {
    all: { kk: 'Барлығы', ru: 'Все', en: 'All' },
    atm: { kk: 'Банкоматтар', ru: 'Банкоматы', en: 'ATMs' },
    qr_partner: { kk: 'PAYGO QR серіктестер', ru: 'Партнеры PAYGO QR', en: 'PAYGO QR Partners' },
    cafe: { kk: 'Кафе', ru: 'Кафе', en: 'Cafes' },
    fuel: { kk: 'АЗС', ru: 'АЗС', en: 'Fuel' },
    pharmacy: { kk: 'Дәріханалар', ru: 'Аптеки', en: 'Pharmacies' },
  },
  routeBtn: { kk: 'Маршрут', ru: 'Маршрут', en: 'Route' },
  clearRoute: { kk: 'Маршрутты өшіру', ru: 'Сбросить маршрут', en: 'Clear Route' },
  payQrBtn: { kk: 'QR арқылы төлеу', ru: 'Оплатить по QR', en: 'Pay via QR' },
  youAreHere: { kk: 'Сіздің орныңыз', ru: 'Вы здесь', en: 'You are here' },
  empty: {
    kk: 'Таңдалған сүзгілер бойынша нүктелер табылмады.',
    ru: 'По выбранному адресу или фильтру объекты не найдены.',
    en: 'No places matched your address search or filter.',
  },
};

const CITY_STREETS: Record<
  'Алматы' | 'Астана' | 'Шымкент',
  { hStreets: { y: number; label: string }[]; vStreets: { x: number; label: string }[]; userPos: { x: number; y: number } }
> = {
  Алматы: {
    hStreets: [
      { y: 140, label: 'ул. Гоголя' },
      { y: 230, label: 'ул. Толе би' },
      { y: 310, label: 'пр. Абая' },
      { y: 455, label: 'пр. Аль-Фараби' },
    ],
    vStreets: [
      { x: 245, label: 'ул. Розыбакиева' },
      { x: 485, label: 'пр. Сейфуллина' },
      { x: 640, label: 'ул. Панфилова' },
      { x: 745, label: 'пр. Достык' },
    ],
    userPos: { x: 450, y: 270 },
  },
  Астана: {
    hStreets: [
      { y: 195, label: 'ул. Достык' },
      { y: 280, label: 'б-р Нуржол' },
      { y: 390, label: 'ул. Сыганак' },
      { y: 475, label: 'ул. Бухар Жырау' },
    ],
    vStreets: [
      { x: 240, label: 'пр. Туран' },
      { x: 420, label: 'пр. Кабанбай батыра' },
      { x: 675, label: 'пр. Мангилик Ел' },
    ],
    userPos: { x: 480, y: 295 },
  },
  Шымкент: {
    hStreets: [
      { y: 205, label: 'пр. Тауке хана' },
      { y: 295, label: 'пл. Аль-Фараби' },
      { y: 395, label: 'пр. Республики' },
    ],
    vStreets: [
      { x: 340, label: 'ул. Желтоксан' },
      { x: 520, label: 'пр. Кунаева' },
      { x: 685, label: 'пр. Байдибек би' },
    ],
    userPos: { x: 500, y: 275 },
  },
};

function getPinColors(cat: Exclude<MapCategoryId, 'all'>) {
  switch (cat) {
    case 'atm':
      return { bg: 'bg-[#1A1A1A]', fill: '#1A1A1A', badge: 'bg-[#1A1A1A] text-white' };
    case 'qr_partner':
      return { bg: 'bg-[#2563EB]', fill: '#2563EB', badge: 'bg-[#2563EB] text-white' };
    case 'cafe':
      return { bg: 'bg-[#EA580C]', fill: '#EA580C', badge: 'bg-[#EA580C] text-white' };
    case 'fuel':
      return { bg: 'bg-[#2563EB]', fill: '#2563EB', badge: 'bg-[#2563EB] text-white' };
    case 'pharmacy':
      return { bg: 'bg-[#16A34A]', fill: '#16A34A', badge: 'bg-[#16A34A] text-white' };
  }
}

function CategoryGlyph({ cat }: { cat: Exclude<MapCategoryId, 'all'> }) {
  switch (cat) {
    case 'atm':
      return <Landmark className="w-3.5 h-3.5" />;
    case 'qr_partner':
      return <QrCode className="w-3.5 h-3.5" />;
    case 'cafe':
      return <Coffee className="w-3.5 h-3.5" />;
    case 'fuel':
      return <Fuel className="w-3.5 h-3.5" />;
    case 'pharmacy':
      return <Cross className="w-3.5 h-3.5" />;
  }
}

interface KaspiMapsViewProps {
  language: Language;
  onBack: () => void;
  onOpenModule: (mod: ActiveModule) => void;
}

export function KaspiMapsView({
  language,
  onBack,
  onOpenModule,
}: KaspiMapsViewProps) {
  const [city, setCity] = useState<'Алматы' | 'Астана' | 'Шымкент'>('Алматы');
  const [category, setCategory] = useState<MapCategoryId>('all');
  const [addressQuery, setAddressQuery] = useState('');
  const [zoom, setZoom] = useState(1);
  const [selectedId, setSelectedId] = useState<string>('map-alm-qr-1');
  const [routeTargetId, setRouteTargetId] = useState<string | null>(null);

  const cityPoints = useMemo(() => {
    const q = addressQuery.trim().toLowerCase();
    return MAP_LOCATIONS.filter((pt) => {
      if (pt.city !== city) return false;
      if (category !== 'all' && pt.category !== category) return false;
      if (!q) return true;
      return (
        pt.name.toLowerCase().includes(q) ||
        pt.address.toLowerCase().includes(q)
      );
    });
  }, [city, category, addressQuery]);

  const selectedPoint: MapLocationPoint | null =
    cityPoints.find((p) => p.id === selectedId) || cityPoints[0] || null;

  const routeTarget: MapLocationPoint | null =
    routeTargetId ? cityPoints.find((p) => p.id === routeTargetId) || null : null;

  const cityLayout = CITY_STREETS[city];

  const handleCityChange = (nextCity: 'Алматы' | 'Астана' | 'Шымкент') => {
    setCity(nextCity);
    setRouteTargetId(null);
    const first = MAP_LOCATIONS.find((m) => m.city === nextCity);
    if (first) setSelectedId(first.id);
  };

  return (
    <div className="space-y-4 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[44px] px-3 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-700 hover:border-[#1A1A1A] text-[#1A1A1A] dark:text-slate-100 font-semibold text-sm flex items-center gap-1.5 shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">{tr(KASPI_TEXT.common.back, language)}</span>
          </button>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
              {tr(MAPS_COPY.title, language)}
            </h1>
            <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
              {tr(MAPS_COPY.subtitle, language)}
            </p>
          </div>
        </div>

        {/* City Selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-slate-900 border border-[#E5E7EB] dark:border-slate-800">
          {(['Алматы', 'Астана', 'Шымкент'] as const).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => handleCityChange(c)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold transition-colors ${
                city === c
                  ? 'bg-[#1A1A1A] dark:bg-[#2563EB] text-white'
                  : 'text-[#6B7280] dark:text-slate-300'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Address Search & Category Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 space-y-3 shadow-xs">
        <div className="relative">
          <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={addressQuery}
            onChange={(e) => setAddressQuery(e.target.value)}
            placeholder={tr(MAPS_COPY.searchPlaceholder, language)}
            className="w-full h-11 pl-10 pr-10 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm focus:outline-none focus:border-[#2563EB]"
          />
          {addressQuery && (
            <button
              type="button"
              onClick={() => setAddressQuery('')}
              aria-label="Clear address"
              className="w-8 h-8 rounded-lg absolute right-1.5 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#6B7280]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {(['all', 'atm', 'qr_partner', 'cafe', 'fuel', 'pharmacy'] as const).map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 transition-colors ${
                  active
                    ? 'bg-[#059669] text-white'
                    : 'bg-[#F5F5F7] dark:bg-slate-800 text-[#6B7280] dark:text-slate-300 hover:text-[#1A1A1A] dark:hover:text-white'
                }`}
              >
                {cat !== 'all' && <CategoryGlyph cat={cat} />}
                <span>{tr(MAPS_COPY.cats[cat], language)}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Map Canvas + Location List Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Interactive Vector City Map */}
        <section className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 overflow-hidden shadow-xs flex flex-col">
          <div className="relative h-[360px] sm:h-[420px] bg-[#EEF2F6] dark:bg-[#0F172A] overflow-hidden select-none">
            <svg
              viewBox="0 0 1000 600"
              className="w-full h-full transition-transform duration-200 origin-center"
              style={{ transform: `scale(${zoom})` }}
              aria-label={`${city} interactive map`}
            >
              {/* City blocks / green parks */}
              <rect width="1000" height="600" className="fill-[#EEF2F6] dark:fill-[#0F172A]" />
              <rect x="65" y="55" width="160" height="120" rx="18" className="fill-[#D1FAE5] dark:fill-[#064E3B]/40" />
              <rect x="590" y="340" width="190" height="120" rx="18" className="fill-[#D1FAE5] dark:fill-[#064E3B]/40" />
              <path d="M0,535 Q310,490 620,540 T1000,510 L1000,600 L0,600 Z" className="fill-[#DBEAFE] dark:fill-[#1E3A8A]/40" />

              {/* Minor grid lines */}
              {[100, 185, 270, 355, 425, 505].map((y) => (
                <line key={`gh-${y}`} x1="0" y1={y} x2="1000" y2={y} className="stroke-white/70 dark:stroke-slate-800" strokeWidth="3" />
              ))}
              {[150, 310, 405, 570, 820].map((x) => (
                <line key={`gv-${x}`} x1={x} y1="0" x2={x} y2="600" className="stroke-white/70 dark:stroke-slate-800" strokeWidth="3" />
              ))}

              {/* Major Avenues */}
              {cityLayout.hStreets.map((st) => (
                <g key={st.label}>
                  <line x1="0" y1={st.y} x2="1000" y2={st.y} className="stroke-white dark:stroke-slate-700" strokeWidth="10" />
                  <text x="28" y={st.y - 10} className="fill-[#64748B] dark:fill-slate-400 text-[13px] font-bold">
                    {st.label}
                  </text>
                </g>
              ))}
              {cityLayout.vStreets.map((st) => (
                <g key={st.label}>
                  <line x1={st.x} y1="0" x2={st.x} y2="600" className="stroke-white dark:stroke-slate-700" strokeWidth="10" />
                  <text
                    x={st.x + 8}
                    y="38"
                    className="fill-[#64748B] dark:fill-slate-400 text-[13px] font-bold"
                  >
                    {st.label}
                  </text>
                </g>
              ))}

              {/* Route polyline if active */}
              {routeTarget && (
                <g>
                  <line
                    x1={cityLayout.userPos.x}
                    y1={cityLayout.userPos.y}
                    x2={routeTarget.x}
                    y2={routeTarget.y}
                    stroke="#059669"
                    strokeWidth="5"
                    strokeDasharray="10 8"
                    strokeLinecap="round"
                  />
                  <circle
                    cx={(cityLayout.userPos.x + routeTarget.x) / 2}
                    cy={(cityLayout.userPos.y + routeTarget.y) / 2}
                    r="22"
                    fill="#059669"
                  />
                  <text
                    x={(cityLayout.userPos.x + routeTarget.x) / 2}
                    y={(cityLayout.userPos.y + routeTarget.y) / 2 + 4}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    className="text-[11px] font-bold font-mono"
                  >
                    {routeTarget.etaMin}m
                  </text>
                </g>
              )}

              {/* User Current Location */}
              <g transform={`translate(${cityLayout.userPos.x}, ${cityLayout.userPos.y})`}>
                <circle r="18" fill="#2563EB" opacity="0.2" />
                <circle r="8" fill="#2563EB" stroke="#FFFFFF" strokeWidth="3" />
              </g>

              {/* Map Markers */}
              {cityPoints.map((pt) => {
                const colors = getPinColors(pt.category);
                const isSelected = selectedPoint?.id === pt.id;
                return (
                  <g
                    key={pt.id}
                    transform={`translate(${pt.x}, ${pt.y})`}
                    onClick={() => setSelectedId(pt.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle r="24" fill={colors.fill} opacity="0.22" />
                    )}
                    <circle
                      r={isSelected ? 16 : 12}
                      fill={colors.fill}
                      stroke="#FFFFFF"
                      strokeWidth="3"
                    />
                    <text
                      y="4"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      className="text-[11px] font-extrabold pointer-events-none"
                    >
                      {pt.category === 'atm'
                        ? '₸'
                        : pt.category === 'qr_partner'
                          ? 'Q'
                          : pt.category === 'cafe'
                            ? 'C'
                            : pt.category === 'fuel'
                              ? 'А'
                              : '+'}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Map Top Floating Label */}
            <div className="absolute top-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs border border-[#E5E7EB] dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs font-bold flex items-center gap-2 shadow-xs">
              <LocateFixed className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{city} · {tr(MAPS_COPY.youAreHere, language)}</span>
            </div>

            {/* Map Zoom Controls */}
            <div className="absolute right-3 top-3 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
                aria-label="Zoom in"
                className="w-10 h-10 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center shadow-xs hover:border-[#2563EB]"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
                aria-label="Zoom out"
                className="w-10 h-10 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-[#E5E7EB] dark:border-slate-700 flex items-center justify-center shadow-xs hover:border-[#2563EB]"
              >
                <Minus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Selected Pin Details Bar */}
          {selectedPoint && (
            <div className="p-4 border-t border-[#E5E7EB] dark:border-slate-800 space-y-3 bg-white dark:bg-slate-900">
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-0.5 min-w-0">
                  <div className="flex items-center gap-2 text-xs text-[#6B7280] dark:text-slate-400">
                    <span className="font-bold text-[#059669]">
                      {tr(MAPS_COPY.cats[selectedPoint.category], language)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{selectedPoint.distanceKm} км</span>
                    <span aria-hidden="true">·</span>
                    <span>{tr(selectedPoint.hours, language)}</span>
                  </div>
                  <h2 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                    {selectedPoint.name}
                  </h2>
                  <p className="text-xs text-[#6B7280] dark:text-slate-400 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    {selectedPoint.address}
                  </p>
                </div>
              </div>

              <p className="text-xs font-semibold text-[#1A1A1A] dark:text-slate-200 bg-[#F5F5F7] dark:bg-slate-800 px-3 py-2 rounded-xl">
                {tr(selectedPoint.cashbackOrNote, language)}
              </p>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setRouteTargetId((prev) =>
                      prev === selectedPoint.id ? null : selectedPoint.id
                    )
                  }
                  className={`min-h-[42px] rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 ${
                    routeTarget?.id === selectedPoint.id
                      ? 'bg-[#1A1A1A] text-white'
                      : 'bg-[#059669] hover:bg-[#047857] text-white'
                  }`}
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span className="truncate">
                    {routeTarget?.id === selectedPoint.id
                      ? tr(MAPS_COPY.clearRoute, language)
                      : tr(MAPS_COPY.routeBtn, language)}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenModule('qr')}
                  className="min-h-[42px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-xs flex items-center justify-center gap-1.5"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span className="truncate">{tr(MAPS_COPY.payQrBtn, language)}</span>
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Nearby Places List */}
        <section className="lg:col-span-5 bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-800 p-4 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-[#E5E7EB] dark:border-slate-800">
            <h2 className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100">
              {city} · {cityPoints.length}
            </h2>
            <span className="text-xs text-[#6B7280] dark:text-slate-400">
              {tr(MAPS_COPY.cats[category], language)}
            </span>
          </div>

          {cityPoints.length === 0 ? (
            <p className="py-12 text-center text-sm text-[#6B7280] dark:text-slate-400">
              {tr(MAPS_COPY.empty, language)}
            </p>
          ) : (
            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 overflow-y-auto max-h-[460px]">
              {cityPoints.map((pt) => {
                const colors = getPinColors(pt.category);
                const active = selectedPoint?.id === pt.id;
                return (
                  <button
                    key={pt.id}
                    type="button"
                    onClick={() => setSelectedId(pt.id)}
                    className={`w-full py-3 px-2.5 flex items-start justify-between gap-3 text-left rounded-xl transition-colors ${
                      active
                        ? 'bg-[#F5F5F7] dark:bg-slate-800'
                        : 'hover:bg-[#F5F5F7]/60 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <span className={`w-8 h-8 rounded-xl ${colors.badge} flex items-center justify-center shrink-0 mt-0.5`}>
                        <CategoryGlyph cat={pt.category} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#1A1A1A] dark:text-slate-100 truncate">
                          {pt.name}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-slate-400 truncate">
                          {pt.address} · {tr(pt.hours, language)}
                        </p>
                        <p className="text-[11px] font-semibold text-[#059669] mt-0.5 truncate">
                          {tr(pt.cashbackOrNote, language)}
                        </p>
                      </div>
                    </div>
                    <span className="font-mono text-xs font-bold text-[#6B7280] dark:text-slate-400 shrink-0 tabular-nums">
                      {pt.distanceKm} км
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
