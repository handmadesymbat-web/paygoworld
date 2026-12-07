import { LocalizedText } from '../types';

export type GovCategoryId =
  | 'certificates'
  | 'auto'
  | 'housing'
  | 'family'
  | 'health'
  | 'benefits'
  | 'business'
  | 'payments'
  | 'other';

export interface GovExtraField {
  id: string;
  label: LocalizedText;
  placeholder: LocalizedText;
  type?: 'text' | 'number' | 'date' | 'select';
  required?: boolean;
  options?: { value: string; label: LocalizedText }[];
}

export interface GovServiceItem {
  id: string;
  categoryId: GovCategoryId;
  title: LocalizedText;
  subtitle: LocalizedText;
  provider: string;
  sla: LocalizedText;
  feeKzt?: number;
  requiresAmountInput?: boolean;
  extraFields?: GovExtraField[];
}

export interface GovCategory {
  id: GovCategoryId;
  title: LocalizedText;
  subtitle: LocalizedText;
  iconKey: GovCategoryId;
  gradientClass: string;
  iconBgClass: string;
}

export type GovDocTypeId =
  | 'national_id'
  | 'passport'
  | 'driver_license'
  | 'tech_passport'
  | 'birth_cert'
  | 'marriage_cert';

export interface GovDocumentTemplate {
  id: GovDocTypeId;
  title: LocalizedText;
  subtitle: LocalizedText;
  issuer: LocalizedText;
  defaultNumber: string;
  defaultValidUntil: string;
  accentGradient: string;
  extraFieldLabel?: LocalizedText;
  defaultExtraValue?: string;
}

export const GOV_CATEGORIES: GovCategory[] = [
  {
    id: 'certificates',
    title: { kk: 'Анықтамалар', ru: 'Справки', en: 'Certificates' },
    subtitle: { kk: 'Жылжымайтын мүлік, әлеуметтік, медициналық', ru: 'Недвижимость, социальные, медицинские', en: 'Property, social, medical' },
    iconKey: 'certificates',
    gradientClass: 'from-sky-50 to-blue-50 dark:from-sky-950/40 dark:to-blue-950/30',
    iconBgClass: 'bg-sky-500/15 text-sky-600 dark:text-sky-400',
  },
  {
    id: 'auto',
    title: { kk: 'Авто', ru: 'Авто', en: 'Auto' },
    subtitle: { kk: 'Техпаспорт, қайта рәсімдеу, жүргізуші куәлігі', ru: 'Техпаспорт, переоформление, права, штрафы', en: 'Registration, transfer, license, fines' },
    iconKey: 'auto',
    gradientClass: 'from-amber-50 to-orange-50 dark:from-amber-950/40 dark:to-orange-950/30',
    iconBgClass: 'bg-amber-500/15 text-amber-600 dark:text-amber-400',
  },
  {
    id: 'housing',
    title: { kk: 'Тұрғын үй', ru: 'Жилье', en: 'Housing' },
    subtitle: { kk: 'Тіркеу, тіркеуден шығару, жалдау', ru: 'Прописка, снятие, справки, аренда', en: 'Registration, deregistration, rent' },
    iconKey: 'housing',
    gradientClass: 'from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/30',
    iconBgClass: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  },
  {
    id: 'family',
    title: { kk: 'Отбасы', ru: 'Семья', en: 'Family' },
    subtitle: { kk: 'Неке тіркеу және бала туу туралы куәлік', ru: 'Регистрация брака и свидетельство о рождении', en: 'Marriage & birth registration' },
    iconKey: 'family',
    gradientClass: 'from-rose-50 to-pink-50 dark:from-rose-950/40 dark:to-pink-950/30',
    iconBgClass: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
  },
  {
    id: 'health',
    title: { kk: 'Денсаулық', ru: 'Здоровье', en: 'Health' },
    subtitle: { kk: 'Емханаға тіркелу және медицина', ru: 'Прикрепление к медорганизации и статус', en: 'Clinic attachment & healthcare' },
    iconKey: 'health',
    gradientClass: 'from-red-50 to-rose-50 dark:from-red-950/40 dark:to-rose-950/30',
    iconBgClass: 'bg-[#2563EB]/15 text-[#2563EB]',
  },
  {
    id: 'benefits',
    title: { kk: 'Жәрдемақылар', ru: 'Пособия', en: 'Benefits' },
    subtitle: { kk: 'Жүктілік, бала туу, көп балалы отбасылар', ru: 'Декретные, по рождению, при потере работы', en: 'Maternity, childbirth & social payouts' },
    iconKey: 'benefits',
    gradientClass: 'from-violet-50 to-purple-50 dark:from-violet-950/40 dark:to-purple-950/30',
    iconBgClass: 'bg-violet-500/15 text-violet-600 dark:text-violet-400',
  },
  {
    id: 'business',
    title: { kk: 'Бизнес және салық', ru: 'Бизнес и налоги', en: 'Business & Taxes' },
    subtitle: { kk: 'Өзін-өзі жұмыспен қамтыған, ЖК, 250/270 нысаны', ru: 'Самозанятый, ИП, формы 250 и 270', en: 'Self-employed, IE, declarations' },
    iconKey: 'business',
    gradientClass: 'from-indigo-50 to-blue-50 dark:from-indigo-950/40 dark:to-blue-950/30',
    iconBgClass: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400',
  },
  {
    id: 'payments',
    title: { kk: 'Төлемдер', ru: 'Платежи', en: 'Payments' },
    subtitle: { kk: 'Салықтар, ХҚКО, МӘМС, айыппұлдар', ru: 'Налоги, ЦОН, ОСМС, штрафы, ОПВ', en: 'Taxes, PSC, CSHI, fines' },
    iconKey: 'payments',
    gradientClass: 'from-cyan-50 to-sky-50 dark:from-cyan-950/40 dark:to-sky-950/30',
    iconBgClass: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400',
  },
  {
    id: 'other',
    title: { kk: 'Басқа', ru: 'Другие', en: 'Other' },
    subtitle: { kk: 'Қоғамдық ұйымдар, Заң және Тәртіп', ru: 'Общественные организации, Закон и Порядок', en: 'Public orgs & Law & Order' },
    iconKey: 'other',
    gradientClass: 'from-slate-50 to-zinc-100 dark:from-slate-800/70 dark:to-slate-900',
    iconBgClass: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
  },
];

export const GOV_SERVICES: GovServiceItem[] = [
  // 1. Справки
  {
    id: 'cert-real-estate',
    categoryId: 'certificates',
    title: { kk: 'Жылжымайтын мүлік бойынша анықтамалар', ru: 'Справки по недвижимости', en: 'Real Estate Certificates' },
    subtitle: { kk: 'Тіркелген құқықтар (ауыртпалықтар) және мүліктің болуы туралы', ru: 'О зарегистрированных правах и наличии недвижимости (Ф-2 / Ф-6)', en: 'Registered property ownership & encumbrance extract' },
    provider: 'НАО «Правительство для граждан»',
    sla: { kk: '15 минут ішінде', ru: 'До 15 минут', en: 'Up to 15 min' },
    extraFields: [
      {
        id: 'certType',
        label: { kk: 'Анықтама түрі', ru: 'Вид справки', en: 'Certificate Type' },
        placeholder: { kk: 'Ф-2 / Ф-6', ru: 'Ф-2 (обременения) или Ф-6 (наличие)', en: 'Ownership / Encumbrance' },
        type: 'select',
        required: true,
        options: [
          { value: 'Ф-2: Зарегистрированные права и обременения', label: { kk: 'Ф-2: Тіркелген құқықтар', ru: 'Ф-2: Зарегистрированные права', en: 'F-2: Registered Rights' } },
          { value: 'Ф-6: Отсутствие (наличие) недвижимости', label: { kk: 'Ф-6: Мүліктің болуы/болмауы', ru: 'Ф-6: Наличие/отсутствие недвижимости', en: 'F-6: Property Ownership' } },
        ],
      },
      {
        id: 'propertyAddress',
        label: { kk: 'Мекенжайы немесе кадастрлық нөмірі', ru: 'Адрес объекта или РКА (если применимо)', en: 'Property Address or RCA' },
        placeholder: { kk: 'Алматы қ., Абай д., 10', ru: 'г. Алматы, пр. Абая 10, кв. 25', en: 'Almaty, Abay ave 10' },
      },
    ],
  },
  {
    id: 'cert-social',
    categoryId: 'certificates',
    title: { kk: 'Әлеуметтік анықтамалар', ru: 'Социальные справки', en: 'Social Certificates' },
    subtitle: { kk: 'Зейнетақы аударымдары, ӘМС, жұмыссыздық және төлемдер туралы', ru: 'О пенсионных отчислениях, пособиях и социальном статусе', en: 'Pension contributions, benefits & social status' },
    provider: 'МТСЗН РК / ЕНПФ',
    sla: { kk: 'Онлайн лезде', ru: 'Моментально онлайн', en: 'Instant online' },
    extraFields: [
      {
        id: 'socialType',
        label: { kk: 'Анықтама түрі', ru: 'Тип справки', en: 'Certificate Type' },
        placeholder: { kk: 'ЕНПФ / Жәрдемақы', ru: 'Выписка ЕНПФ / Справка о пособиях', en: 'ENPF / Benefits extract' },
        type: 'select',
        required: true,
        options: [
          { value: 'Выписка о пенсионных отчислениях (ЕНПФ)', label: { kk: 'БЖЗҚ зейнетақы үзіндісі', ru: 'Выписка ЕНПФ о пенсионных отчислениях', en: 'Pension Fund Statement' } },
          { value: 'Справка о получении социальных выплат', label: { kk: 'Әлеуметтік төлемдер туралы анықтама', ru: 'Справка о социальных выплатах', en: 'Social Payouts Statement' } },
          { value: 'Справка о подтверждении инвалидности / статуса', label: { kk: 'Әлеуметтік мәртебе туралы анықтама', ru: 'Справка о социальном статусе', en: 'Social Status Certificate' } },
        ],
      },
    ],
  },
  {
    id: 'cert-medical',
    categoryId: 'certificates',
    title: { kk: 'Медициналық анықтамалар', ru: 'Медицинские справки', en: 'Medical Certificates' },
    subtitle: { kk: '075/у нысаны, наркология және психиатрия диспансерлерінен', ru: 'Форма 075/у, справки с нарко- и психдиспансера', en: 'Form 075/u, narcological & psychiatric clearances' },
    provider: 'Минздрав РК / eGov Health',
    sla: { kk: '10 минут ішінде', ru: 'До 10 минут', en: 'Up to 10 min' },
    extraFields: [
      {
        id: 'medType',
        label: { kk: 'Медициналық анықтама', ru: 'Выберите справку', en: 'Select Certificate' },
        placeholder: { kk: '075/у', ru: 'Форма 075/у', en: 'Form 075/u' },
        type: 'select',
        required: true,
        options: [
          { value: 'Справка с психоневрологического диспансера', label: { kk: 'Психоневрологиялық диспансер', ru: 'Психоневрологический диспансер', en: 'Psychiatric Dispensary' } },
          { value: 'Справка с наркологического диспансера', label: { kk: 'Наркологиялық диспансер', ru: 'Наркологический диспансер', en: 'Narcological Dispensary' } },
          { value: 'Медсправка форма 075/у (электронный паспорт)', label: { kk: '075/у медициналық анықтамасы', ru: 'Медсправка форма 075/у', en: 'Medical Form 075/u' } },
        ],
      },
    ],
  },

  // 2. Авто
  {
    id: 'auto-tech-replace',
    categoryId: 'auto',
    title: { kk: 'Техпаспортты ауыстыру', ru: 'Замена техпаспорта', en: 'Replace Vehicle Registration' },
    subtitle: { kk: 'Жоғалғанда, бүлінгенде немесе деректер өзгергенде СРТС ауыстыру', ru: 'Перевыпуск СРТС при утере, порче или смене данных владельца', en: 'Re-issue vehicle certificate upon loss or changes' },
    provider: 'МВД РК / СпецЦОН',
    sla: { kk: '1 жұмыс күні', ru: '1 рабочий день', en: '1 business day' },
    feeKzt: 4615,
    extraFields: [
      {
        id: 'plateNumber',
        label: { kk: 'Мемлекеттік нөмір (ГРНЗ)', ru: 'Госномер авто (ГРНЗ)', en: 'License Plate' },
        placeholder: { kk: '001AAA02', ru: '001AAA02', en: '001AAA02' },
        required: true,
      },
      {
        id: 'reason',
        label: { kk: 'Ауыстыру себебі', ru: 'Причина замены', en: 'Reason' },
        placeholder: { kk: 'Жоғалту / Ауыстыру', ru: 'Утеря / Износ / Смена фамилии', en: 'Loss / Damage / Name change' },
      },
    ],
  },
  {
    id: 'auto-reregister',
    categoryId: 'auto',
    title: { kk: 'Автомобильді қайта рәсімдеу', ru: 'Переоформление автомобиля', en: 'Car Ownership Transfer' },
    subtitle: { kk: 'Көлікті сатып алу-сату шартын онлайн рәсімдеу', ru: 'Онлайн-оформление купли-продажи авто без похода в СпецЦОН', en: 'Online car sale & registration transfer' },
    provider: 'МВД РК / Kaspi & eGov Auto',
    sla: { kk: '30 минут ішінде', ru: 'До 30 минут', en: 'Up to 30 min' },
    feeKzt: 4615,
    extraFields: [
      {
        id: 'plateNumber',
        label: { kk: 'Автокөліктің мемлекеттік нөмірі', ru: 'Госномер автомобиля', en: 'Car Plate Number' },
        placeholder: { kk: '777KAZ02', ru: '777KAZ02', en: '777KAZ02' },
        required: true,
      },
      {
        id: 'counterpartyIin',
        label: { kk: 'Сатып алушының / Сатушының ЖСН', ru: 'ИИН второй стороны (покупателя/продавца)', en: 'Counterparty IIN' },
        placeholder: { kk: '12 санды ЖСН', ru: '12 цифр ИИН', en: '12-digit IIN' },
        required: true,
      },
    ],
  },
  {
    id: 'auto-driver-license',
    categoryId: 'auto',
    title: { kk: 'Жүргізуші куәлігін ауыстыру', ru: 'Замена водительских прав', en: 'Driver License Renewal' },
    subtitle: { kk: 'Мерзімі өтуіне немесе жоғалуына байланысты онлайн өтінім', ru: 'Онлайн-заявка на замену прав по сроку действия или утере', en: 'Online application for license replacement' },
    provider: 'МВД РК / СпецЦОН',
    sla: { kk: '60 минут ішінде', ru: 'Готовность от 60 минут', en: 'Ready from 60 min' },
    feeKzt: 4615,
    extraFields: [
      {
        id: 'licenseNumber',
        label: { kk: 'Ағымдағы куәлік нөмірі', ru: 'Номер текущих прав', en: 'Current License Number' },
        placeholder: { kk: 'AB 123456', ru: 'AB 123456', en: 'AB 123456' },
      },
      {
        id: 'pscBranch',
        label: { kk: 'Алу орны (Арнайы ХҚКО)', ru: 'СпецЦОН для получения', en: 'Pickup Special PSC' },
        placeholder: { kk: 'Алматы, Арнайы ХҚКО №1', ru: 'г. Алматы, СпецЦОН №1', en: 'Almaty Special PSC #1' },
        required: true,
      },
    ],
  },
  {
    id: 'auto-fines',
    categoryId: 'auto',
    title: { kk: 'Айыппұлдар', ru: 'Штрафы', en: 'Traffic Fines' },
    subtitle: { kk: 'Жол қозғалысы ережесін бұзғаны үшін айыппұлдарды тексеру және төлеу', ru: 'Проверка по ИИН / номеру авто и оплата со скидкой 50%', en: 'Check and pay traffic fines by IIN or plate' },
    provider: 'Комитет правовой статистики',
    sla: { kk: 'Лезде тексеру', ru: 'Мгновенная проверка', en: 'Instant check' },
    requiresAmountInput: true,
    extraFields: [
      {
        id: 'plateNumber',
        label: { kk: 'Мемлекеттік нөмір немесе қаулы №', ru: 'Госномер авто или № предписания', en: 'Plate or Citation #' },
        placeholder: { kk: '001AAA02 / №24001234', ru: '001AAA02 или № предписания', en: '001AAA02 or #24001234' },
      },
    ],
  },

  // 3. Жилье
  {
    id: 'housing-check-reg',
    categoryId: 'housing',
    title: { kk: 'Тіркеуді тексеру', ru: 'Проверка прописки', en: 'Check Address Registration' },
    subtitle: { kk: 'Тұрғылықты жері бойынша тіркеуді (прописканы) тексеру және растау', ru: 'Проверка текущей постоянной или временной регистрации по ИИН', en: 'Check permanent or temporary residence registration' },
    provider: 'МВД РК / Миграционная служба',
    sla: { kk: 'Онлайн лезде', ru: 'Моментально онлайн', en: 'Instant online' },
    extraFields: [
      {
        id: 'addressText',
        label: { kk: 'Тексерілетін мекенжай', ru: 'Адрес объекта (при необходимости)', en: 'Address (optional)' },
        placeholder: { kk: 'Қала, көше, үй', ru: 'Город, улица, дом, кв.', en: 'City, street, apt' },
      },
    ],
  },
  {
    id: 'housing-deregister',
    categoryId: 'housing',
    title: { kk: 'Тіркеуден шығару', ru: 'Снятие с прописки', en: 'Address Deregistration' },
    subtitle: { kk: 'Мүлік иесінің өтініші бойынша тіркеуден шығару', ru: 'Снятие зарегистрированного лица с адреса собственником жилья', en: 'Deregister person from property address' },
    provider: 'МВД РК / eGov',
    sla: { kk: '15 минут ішінде', ru: 'До 15 минут', en: 'Up to 15 min' },
    extraFields: [
      {
        id: 'propertyRca',
        label: { kk: 'Мекенжай немесе РКА коды', ru: 'Адрес недвижимости / РКА', en: 'Property Address / RCA' },
        placeholder: { kk: 'Алматы қ., ...', ru: 'г. Астана, ул. ...', en: 'Astana, st. ...' },
        required: true,
      },
      {
        id: 'targetIin',
        label: { kk: 'Шығарылатын тұлғаның ЖСН', ru: 'ИИН снимаемого с регистрации лица', en: 'Person IIN to Deregister' },
        placeholder: { kk: '12 санды ЖСН', ru: '12 цифр ИИН', en: '12-digit IIN' },
      },
    ],
  },
  {
    id: 'housing-real-estate-cert',
    categoryId: 'housing',
    title: { kk: 'Жылжымайтын мүлік бойынша анықтамалар', ru: 'Справки по недвижимости', en: 'Real Estate Certificates' },
    subtitle: { kk: 'Меншік құқығы және жылжымайтын мүліктің болмауы туралы үзінді', ru: 'Сведения о собственнике, обременениях и зарегистрированных правах', en: 'Property ownership and encumbrances extract' },
    provider: 'НАО «Правительство для граждан»',
    sla: { kk: '15 минут ішінде', ru: 'До 15 минут', en: 'Up to 15 min' },
    extraFields: [
      {
        id: 'housingAddress',
        label: { kk: 'Мүлік мекенжайы', ru: 'Адрес объекта недвижимости', en: 'Property Address' },
        placeholder: { kk: 'Қала, көше, үй', ru: 'Город, улица, дом, квартира', en: 'City, street, apt' },
      },
    ],
  },
  {
    id: 'housing-rent-pay',
    categoryId: 'housing',
    title: { kk: 'Тұрғын үй жалдау ақысын төлеу', ru: 'Оплата за аренду жилья', en: 'Housing Rent Payment' },
    subtitle: { kk: 'Мемлекеттік тұрғын үй қоры мен Отбасы банк жалдау төлемдері', ru: 'Оплата арендного жилья из госжилфонда и субсидируемой аренды', en: 'State housing & subsidized rent payments' },
    provider: 'Отбасы банк / Акимат',
    sla: { kk: 'Төлем лезде есептеледі', ru: 'Мгновенное зачисление', en: 'Instant settlement' },
    requiresAmountInput: true,
    extraFields: [
      {
        id: 'contractNumber',
        label: { kk: 'Жалдау шартының нөмірі', ru: 'Номер договора аренды / ЛС', en: 'Rent Contract / Account #' },
        placeholder: { kk: 'Шарт №', ru: 'Например, AR-482910', en: 'e.g. AR-482910' },
        required: true,
      },
    ],
  },

  // 4. Семья
  {
    id: 'family-marriage',
    categoryId: 'family',
    title: { kk: 'Неке тіркеуге өтінім', ru: 'Заявка на регистрацию брака', en: 'Marriage Registration Application' },
    subtitle: { kk: 'АХАЖ бөліміне неке қиюға электрондық өтініш беру', ru: 'Подача электронного заявления на регистрацию брака в РАГС', en: 'Online marriage application at Civil Registry' },
    provider: 'Минюст РК / РАГС',
    sla: { kk: '15 күннен бастап', ru: 'Назначение даты от 15 дней', en: 'Date from 15 days' },
    feeKzt: 3692,
    extraFields: [
      {
        id: 'partnerIin',
        label: { kk: 'Жұбайының ЖСН', ru: 'ИИН жениха / невесты', en: 'Partner IIN' },
        placeholder: { kk: '12 санды ЖСН', ru: '12 цифр ИИН второго заявителя', en: 'Partner 12-digit IIN' },
        required: true,
      },
      {
        id: 'preferredCity',
        label: { kk: 'АХАЖ бөлімі / Қала', ru: 'Город / отдел РАГС', en: 'City / Registry Office' },
        placeholder: { kk: 'Алматы қ., Бостандық АХАЖ', ru: 'г. Алматы, Бостандыкский РАГС', en: 'Almaty Registry Office' },
        required: true,
      },
    ],
  },
  {
    id: 'family-birth-cert',
    categoryId: 'family',
    title: { kk: 'Баланың туу туралы куәлігін рәсімдеу', ru: 'Оформление свидетельства о рождении ребенка', en: 'Child Birth Certificate' },
    subtitle: { kk: 'Жаңа туған сәбиді тіркеу, ЖСН беру және куәлікке тапсырыс беру', ru: 'Регистрация рождения ребенка, присвоение ИИН и выпуск свидетельства', en: 'Birth registration, child IIN & certificate' },
    provider: 'Минюст РК / Проактив eGov',
    sla: { kk: '2 жұмыс күні', ru: 'До 2 рабочих дней', en: 'Up to 2 business days' },
    extraFields: [
      {
        id: 'childName',
        label: { kk: 'Баланың тегі, аты, әкесінің аты', ru: 'ФИО ребенка', en: 'Child Full Name' },
        placeholder: { kk: 'Алихан Нұрланұлы', ru: 'Например, Сериков Алихан Нурланович', en: 'Child full name' },
        required: true,
      },
      {
        id: 'birthDate',
        label: { kk: 'Туған күні', ru: 'Дата рождения ребенка', en: 'Child Date of Birth' },
        placeholder: { kk: 'YYYY-MM-DD', ru: 'YYYY-MM-DD', en: 'YYYY-MM-DD' },
        type: 'date',
        required: true,
      },
    ],
  },

  // 5. Здоровье
  {
    id: 'health-medicine',
    categoryId: 'health',
    title: { kk: 'Денсаулық және медицина', ru: 'Здоровье и медицина', en: 'Health & Medicine' },
    subtitle: { kk: 'Денсаулық паспорты, екпе картасы және дәрігерге жазылу', ru: 'Электронный паспорт здоровья, карта вакцинации и прием врача', en: 'Health passport, vaccination & doctor visit' },
    provider: 'Минздрав РК / Damumed',
    sla: { kk: 'Онлайн лезде', ru: 'Доступно онлайн', en: 'Available online' },
    extraFields: [
      {
        id: 'healthRequestType',
        label: { kk: 'Қызмет бағыты', ru: 'Выберите раздел', en: 'Service Section' },
        placeholder: { kk: 'Паспорт / Екпе', ru: 'Паспорт здоровья / Запись к врачу', en: 'Health passport / Appointment' },
        type: 'select',
        options: [
          { value: 'Выписка из электронного паспорта здоровья', label: { kk: 'Электрондық денсаулық паспорты', ru: 'Электронный паспорт здоровья', en: 'Electronic Health Passport' } },
          { value: 'Запись на прием к участковому врачу', label: { kk: 'Дәрігерге жазылу', ru: 'Запись к участковому врачу', en: 'Doctor Appointment' } },
          { value: 'Сертификат о вакцинации', label: { kk: 'Екпе сертификаты', ru: 'Сертификат о вакцинации', en: 'Vaccination Certificate' } },
        ],
      },
    ],
  },
  {
    id: 'health-attach-clinic',
    categoryId: 'health',
    title: { kk: 'Медициналық ұйымға тіркелу', ru: 'Прикрепление к медорганизации', en: 'Clinic Attachment' },
    subtitle: { kk: 'Тұрғылықты жері немесе еркін таңдау бойынша емханаға тіркелу', ru: 'Прикрепление к поликлинике по месту проживания или свободному выбору', en: 'Register at a local or chosen polyclinic' },
    provider: 'ФСМС / Минздрав РК',
    sla: { kk: '1 жұмыс күні', ru: '1 рабочий день', en: '1 business day' },
    extraFields: [
      {
        id: 'clinicName',
        label: { kk: 'Емхана атауы мен қала', ru: 'Город и название поликлиники', en: 'City & Polyclinic Name' },
        placeholder: { kk: 'Алматы, №4 қалалық емхана', ru: 'г. Алматы, Городская поликлиника №4', en: 'Almaty, Polyclinic #4' },
        required: true,
      },
    ],
  },
  {
    id: 'health-check-attach',
    categoryId: 'health',
    title: { kk: 'Медициналық ұйымға тіркелуді тексеру', ru: 'Проверка прикрепления к медорганизации', en: 'Check Clinic Attachment' },
    subtitle: { kk: 'Сіз тіркелген емхана мен учаскелік дәрігерді тексеру', ru: 'Узнайте текущую поликлинику и участок обслуживания по ИИН', en: 'Verify your current polyclinic by IIN' },
    provider: 'Минздрав РК / РПН',
    sla: { kk: 'Онлайн лезде', ru: 'Моментально онлайн', en: 'Instant online' },
  },

  // 6. Пособия
  {
    id: 'benefit-maternity',
    categoryId: 'benefits',
    title: { kk: 'Жүктілік және босану бойынша төлем', ru: 'Выплата по беременности и родам', en: 'Maternity & Childbirth Payout' },
    subtitle: { kk: 'Мемлекеттік әлеуметтік сақтандыру қорынан біржолғы төлем', ru: 'Единовременная социальная выплата из ГФСС по больничному листу', en: 'Social insurance maternity benefit' },
    provider: 'ГФСС / МТСЗН РК',
    sla: { kk: '4–8 жұмыс күні', ru: '4–8 рабочих дней', en: '4–8 business days' },
    extraFields: [
      {
        id: 'ibanAccount',
        label: { kk: 'Төлемге арналған IBAN / Әлеуметтік шот', ru: 'IBAN (специальный социальный счет)', en: 'IBAN Social Account' },
        placeholder: { kk: 'KZ...', ru: 'KZ00 0000 0000 0000 0000', en: 'KZ...' },
      },
    ],
  },
  {
    id: 'benefit-childbirth',
    categoryId: 'benefits',
    title: { kk: 'Бала тууға арналған жәрдемақы', ru: 'Пособие на рождение ребенка', en: 'Childbirth Benefit' },
    subtitle: { kk: 'Бала тууына байланысты біржолғы және 1,5 жасқа дейінгі күтім жәрдемақысы', ru: 'Единовременное пособие при рождении и по уходу за ребенком до 1.5 лет', en: 'One-time childbirth & 1.5-year childcare grant' },
    provider: 'Государственная корпорация / МТСЗН',
    sla: { kk: '4–7 жұмыс күні', ru: '4–7 рабочих дней', en: '4–7 business days' },
    extraFields: [
      {
        id: 'ibanAccount',
        label: { kk: 'IBAN шот нөмірі', ru: 'IBAN социального счета', en: 'Social Account IBAN' },
        placeholder: { kk: 'KZ...', ru: 'KZ...', en: 'KZ...' },
      },
    ],
  },
  {
    id: 'benefit-job-loss',
    categoryId: 'benefits',
    title: { kk: 'Жұмысынан айырылу кезіндегі төлемдер', ru: 'Выплаты при потере работы', en: 'Unemployment Payouts' },
    subtitle: { kk: 'МӘСҚ-дан жұмыссыздық бойынша әлеуметтік төлем тағайындау', ru: 'Назначение социальной выплаты на случай потери работы до 6 месяцев', en: 'State social insurance unemployment support' },
    provider: 'Enbek.kz / ГФСС',
    sla: { kk: '4 жұмыс күні', ru: 'До 4 рабочих дней', en: 'Up to 4 business days' },
  },
  {
    id: 'benefit-large-family',
    categoryId: 'benefits',
    title: { kk: 'Көп балалы отбасыларға жәрдемақы', ru: 'Пособия для многодетных семей', en: 'Large Family Benefits' },
    subtitle: { kk: '4 және одан да көп кәмелетке толмаған баласы бар отбасыларға ай сайынғы төлем', ru: 'Ежемесячное государственное пособие семьям с 4 и более детьми', en: 'Monthly grant for families with 4+ children' },
    provider: 'МТСЗН РК',
    sla: { kk: '5 жұмыс күні', ru: 'До 5 рабочих дней', en: 'Up to 5 business days' },
  },
  {
    id: 'benefit-social-account',
    categoryId: 'benefits',
    title: { kk: 'Әлеуметтік шот', ru: 'Социальный счет', en: 'Social Account' },
    subtitle: { kk: 'Жәрдемақылар мен әлеуметтік төлемдер алу үшін қорғалған шот ашу', ru: 'Открытие и получение реквизитов защищенного счета для пособий', en: 'Open protected IBAN account for state benefits' },
    provider: 'PAYGOWORLD Bank / ГЦВП',
    sla: { kk: '1 минут ішінде', ru: 'Открытие за 1 минуту', en: 'Opened in 1 min' },
  },

  // 7. Бизнес и налоги
  {
    id: 'biz-self-employed',
    categoryId: 'business',
    title: { kk: 'Өзін-өзі жұмыспен қамтыған', ru: 'Самозанятый', en: 'Self-Employed Registration' },
    subtitle: { kk: 'БЖТ / арнайы мобильді режим бойынша өзін-өзі жұмыспен қамтыған мәртебесін ашу', ru: 'Постановка на учет в качестве самозанятого и работа по чекам', en: 'Register as self-employed & issue receipts' },
    provider: 'КГД МФ РК / e-Salyq',
    sla: { kk: '5 минут ішінде', ru: 'Регистрация за 5 минут', en: '5 min registration' },
    extraFields: [
      {
        id: 'activityKind',
        label: { kk: 'Қызмет түрі', ru: 'Вид деятельности', en: 'Activity Type' },
        placeholder: { kk: 'Мысалы: Жеткізу / Консультация / Дизайн', ru: 'Например: Доставка / Ремонт / Фриланс / Услуги', en: 'e.g. Delivery / Consulting / Design' },
        required: true,
      },
    ],
  },
  {
    id: 'biz-ie-register',
    categoryId: 'business',
    title: { kk: 'ЖК тіркеу', ru: 'Регистрация ИП', en: 'Register Sole Proprietor (IE)' },
    subtitle: { kk: 'Жеке кәсіпкерлікті тегін және ХҚКО-ға бармай-ақ ашу', ru: 'Открытие ИП онлайн за 3 минуты с выбором налогового режима', en: 'Open Individual Entrepreneur online in 3 min' },
    provider: 'КГД МФ РК / Е-лицензирование',
    sla: { kk: '15 минут ішінде', ru: 'До 15 минут', en: 'Up to 15 min' },
    extraFields: [
      {
        id: 'ieName',
        label: { kk: 'ЖК атауы', ru: 'Наименование ИП', en: 'Business Name' },
        placeholder: { kk: 'ИП АЛИХАН', ru: 'Например, ИП NUR-SERVICE', en: 'e.g. IE NUR-SERVICE' },
        required: true,
      },
      {
        id: 'taxRegime',
        label: { kk: 'Салық режимі', ru: 'Налоговый режим', en: 'Tax Regime' },
        placeholder: { kk: 'Оңайлатылған', ru: 'Упрощенная декларация (910)', en: 'Simplified (910)' },
        type: 'select',
        options: [
          { value: 'Упрощенная декларация (ф. 910)', label: { kk: 'Оңайлатылған декларация (910)', ru: 'Упрощенная декларация (910)', en: 'Simplified (910)' } },
          { value: 'Спецрежим с использованием мобильного приложения (e-Salyq)', label: { kk: 'Арнайы мобильді қосымша (1%)', ru: 'Мобильное приложение (1%)', en: 'Mobile App Regime (1%)' } },
          { value: 'Розничный налог / Патент', label: { kk: 'Бөлшек салық / Патент', ru: 'Розничный налог / Патент', en: 'Retail Tax / Patent' } },
        ],
      },
    ],
  },
  {
    id: 'biz-ie-edit',
    categoryId: 'business',
    title: { kk: 'ЖК деректемелері мен салық режимін өзгерту', ru: 'Изменение реквизитов и налогового режима ИП', en: 'Update IE Details & Tax Regime' },
    subtitle: { kk: 'Мекенжайды, ЭҚЖЖ (ОКЭД) немесе салық салу режимін ауыстыру', ru: 'Смена ОКЭД, адреса деятельности или переход на другой режим', en: 'Change OKED, address or tax regime' },
    provider: 'КГД МФ РК',
    sla: { kk: '1 жұмыс күні', ru: 'До 1 рабочего дня', en: 'Up to 1 business day' },
    extraFields: [
      {
        id: 'changeSummary',
        label: { kk: 'Өзгеріс мазмұны', ru: 'Что требуется изменить', en: 'Requested Change' },
        placeholder: { kk: 'ЭҚЖЖ / Салық режимі / Мекенжай', ru: 'Смена ОКЭД / Переход на упрощенку / Новый адрес', en: 'OKED / Tax regime / Address' },
        required: true,
      },
    ],
  },
  {
    id: 'biz-form-250',
    categoryId: 'business',
    title: { kk: '250-нысан бойынша декларация', ru: 'Декларация по форме 250', en: 'Tax Declaration Form 250' },
    subtitle: { kk: 'Активтер мен міндеттемелер туралы кіріс декларациясын тапсыру', ru: 'Входная декларация об активах и обязательствах физического лица', en: 'Assets & liabilities entry declaration' },
    provider: 'КГД МФ РК / Всеобщее декларирование',
    sla: { kk: 'Онлайн лезде', ru: 'Прием моментально', en: 'Accepted instantly' },
    extraFields: [
      {
        id: 'reportYear',
        label: { kk: 'Есепті кезең (жыл)', ru: 'Отчетный год', en: 'Reporting Year' },
        placeholder: { kk: '2026', ru: '2026', en: '2026' },
      },
    ],
  },
  {
    id: 'biz-form-270',
    categoryId: 'business',
    title: { kk: '270-нысан бойынша декларация', ru: 'Декларация по форме 270', en: 'Tax Declaration Form 270' },
    subtitle: { kk: 'Кірістер мен мүлік туралы жыл сайынғы декларация', ru: 'Ежегодная декларация о доходах и имуществе физического лица', en: 'Annual income & property declaration' },
    provider: 'КГД МФ РК / Всеобщее декларирование',
    sla: { kk: 'Онлайн лезде', ru: 'Прием моментально', en: 'Accepted instantly' },
    extraFields: [
      {
        id: 'reportYear',
        label: { kk: 'Есепті жыл', ru: 'Отчетный год', en: 'Reporting Year' },
        placeholder: { kk: '2025 / 2026', ru: '2025 / 2026', en: '2025 / 2026' },
      },
    ],
  },
  {
    id: 'biz-ie-payments',
    categoryId: 'business',
    title: { kk: 'ЖК үшін төлемдер', ru: 'Платежи для ИП', en: 'IE Tax & Social Payments' },
    subtitle: { kk: 'ИПН, Әлеуметтік салық, МЗЖ (ОПВ), ӘА (СО) және МӘМС төлемдері', ru: 'Оплата ИПН, соцналога, ОПВ, СО и ВОСМС за ИП по ИИН/БИН', en: 'Pay IE income tax, pension & social contributions' },
    provider: 'КГД МФ РК / НАО ГК',
    sla: { kk: 'Төлем лезде есептеледі', ru: 'Мгновенный расчет и оплата', en: 'Instant calculation & payment' },
    requiresAmountInput: true,
    extraFields: [
      {
        id: 'paymentKind',
        label: { kk: 'Төлем түрі', ru: 'Назначение платежа', en: 'Payment Type' },
        placeholder: { kk: '910 / МЗЖ / МӘМС', ru: 'ИПН (ф.910) / ОПВ / СО / ВОСМС', en: 'Income Tax / Pension / Social' },
        type: 'select',
        options: [
          { value: 'ОПВ + СО + ВОСМС за ИП', label: { kk: 'МЗЖ + ӘА + МӘМС кешені', ru: 'Комплекс ОПВ + СО + ВОСМС за ИП', en: 'Bundle: Pension + Social + Medical' } },
          { value: 'ИПН / СН по форме 910', label: { kk: '910 нысаны бойынша ЖТС / ӘС', ru: 'ИПН / Соцналог по форме 910', en: 'Income / Social Tax (910)' } },
        ],
      },
    ],
  },
  {
    id: 'biz-self-deductions',
    categoryId: 'business',
    title: { kk: 'Өзін-өзі жұмыспен қамтығандарға аударымдар', ru: 'Отчисления для самозанятых', en: 'Self-Employed Contributions' },
    subtitle: { kk: 'БЖТ, МЗЖ, ӘА және МӘМС жарналарын оңай төлеу', ru: 'Уплата ОПВ, СО и ВОСМС для самозанятых без комиссии', en: 'Zero-fee pension, social & CSHI payments' },
    provider: 'КГД МФ РК / e-Salyq',
    sla: { kk: 'Лезде есептеледі', ru: 'Зачисление моментально', en: 'Instant credit' },
    requiresAmountInput: true,
  },

  // 8. Платежи
  {
    id: 'pay-taxes',
    categoryId: 'payments',
    title: { kk: 'Салықтар', ru: 'Налоги', en: 'Taxes' },
    subtitle: { kk: 'Көлік, мүлік және жер салығын ЖСН бойынша тексеру және төлеу', ru: 'Налог на транспорт, имущество и землю по ИИН без комиссии', en: 'Vehicle, property & land taxes by IIN' },
    provider: 'Комитет государственных доходов',
    sla: { kk: 'Лезде тексеру', ru: 'Мгновенная оплата', en: 'Instant payment' },
    requiresAmountInput: true,
  },
  {
    id: 'pay-psc-egov',
    categoryId: 'payments',
    title: { kk: 'ХҚКО және eGov қызметтері', ru: 'Услуги ЦОН и eGov', en: 'PSC & eGov Fees' },
    subtitle: { kk: 'Мемлекеттік баж, апостиль және ХҚКО қызметтеріне ақы төлеу', ru: 'Оплата госпошлины за документы, справки и услуги ЦОН', en: 'State duties for IDs, certificates & PSC' },
    provider: 'ЦОН / Казначейство РК',
    sla: { kk: 'Чек лезде беріледі', ru: 'Чек сразу после оплаты', en: 'Instant receipt' },
    requiresAmountInput: true,
  },
  {
    id: 'pay-bailiff',
    categoryId: 'payments',
    title: { kk: 'Атқарушылық іс жүргізуді төлеу', ru: 'Оплата исполнительного производства', en: 'Enforcement Proceedings Payment' },
    subtitle: { kk: 'Жеке сот орындаушыларының берешегін өтеу және тыйымды алу', ru: 'Погашение задолженности по АИС ОИП и снятие арестов/запретов', en: 'Settle bailiff debts & lift restrictions' },
    provider: 'АИС ОИП / Минюст РК',
    sla: { kk: 'Арест 30 мин ішінде алынады', ru: 'Снятие ограничений от 30 мин', en: 'Restrictions lifted from 30m' },
    requiresAmountInput: true,
    extraFields: [
      {
        id: 'proceedingNumber',
        label: { kk: 'Атқарушылық іс нөмірі', ru: 'Номер производства (необязательно)', en: 'Case Number (optional)' },
        placeholder: { kk: '№ ИП...', ru: '№ ИП или ЧСИ', en: 'Case #' },
      },
    ],
  },
  {
    id: 'pay-osms-status',
    categoryId: 'payments',
    title: { kk: 'МӘМС мәртебесін тексеру', ru: 'Проверка статуса ОСМС', en: 'Check CSHI Medical Status' },
    subtitle: { kk: 'Міндетті әлеуметтік медициналық сақтандыру мәртебесін ЖСН арқылы тексеру', ru: 'Узнать статус «Застрахован / Не застрахован» по ИИН', en: 'Verify medical insurance coverage by IIN' },
    provider: 'Фонд социального медстрахования',
    sla: { kk: 'Онлайн лезде', ru: 'Моментально онлайн', en: 'Instant online' },
  },
  {
    id: 'pay-osms-contrib',
    categoryId: 'payments',
    title: { kk: 'Әлеуметтік медициналық сақтандыру жарналары (МӘМС)', ru: 'Взносы на социальное медстрахование (ОСМС)', en: 'CSHI Contributions' },
    subtitle: { kk: 'Дербес төлеуші ретінде МӘМС ай сайынғы жарнасын төлеу (4 250 ₸)', ru: 'Оплата ОСМС как самостоятельный плательщик (4 250 ₸/мес)', en: 'Pay monthly medical insurance (4,250 KZT)' },
    provider: 'ФСМС / НАО «Правительство для граждан»',
    sla: { kk: 'Мәртебе 24 сағ. жаңарады', ru: 'Обновление статуса до 24 ч', en: 'Status updates within 24h' },
    feeKzt: 4250,
    requiresAmountInput: true,
  },
  {
    id: 'pay-pension-voluntary',
    categoryId: 'payments',
    title: { kk: 'Ерікті зейнетақы жарналары', ru: 'Добровольные пенсионные взносы', en: 'Voluntary Pension Contributions' },
    subtitle: { kk: 'БЖЗҚ-дағы жеке зейнетақы шотына ДПВ аудару', ru: 'Пополнение индивидуального пенсионного счета в ЕНПФ (ДПВ)', en: 'Top up voluntary pension account at ENPF' },
    provider: 'ЕНПФ',
    sla: { kk: '1–2 жұмыс күні', ru: '1–2 рабочих дня', en: '1–2 business days' },
    requiresAmountInput: true,
  },
  {
    id: 'pay-fines-general',
    categoryId: 'payments',
    title: { kk: 'Айыппұлдар', ru: 'Штрафы', en: 'Fines & Penalties' },
    subtitle: { kk: 'ЖҚЕ және әкімшілік айыппұлдарды ЖСН бойынша іздеу және төлеу', ru: 'Поиск и оплата административных и дорожных штрафов по ИИН', en: 'Search & pay administrative and traffic fines' },
    provider: 'Казначейство РК / КПСиСУ',
    sla: { kk: 'Онлайн лезде', ru: 'Мгновенное погашение', en: 'Instant clearance' },
    requiresAmountInput: true,
  },

  // 9. Другие
  {
    id: 'other-public-orgs',
    categoryId: 'other',
    title: { kk: 'Қоғамдық ұйымдар', ru: 'Общественные организации', en: 'Public Organizations' },
    subtitle: { kk: 'ҮЕҰ, кәсіподақтар және қоғамдық бірлестіктер тізілімі мен жарналары', ru: 'Обращения, регистрация участия и взносы в общественные объединения', en: 'NGOs, unions & community services' },
    provider: 'eGov Public Sector',
    sla: { kk: '3 жұмыс күні', ru: 'До 3 рабочих дней', en: 'Up to 3 business days' },
    extraFields: [
      {
        id: 'orgName',
        label: { kk: 'Ұйым атауы', ru: 'Название организации / объединения', en: 'Organization Name' },
        placeholder: { kk: 'Қоғамдық бірлестік атауы', ru: 'Введите название НПО или объединения', en: 'Enter organization name' },
        required: true,
      },
    ],
  },
  {
    id: 'other-law-order',
    categoryId: 'other',
    title: { kk: 'Заң және Тәртіп', ru: 'Закон и Порядок', en: 'Law & Order' },
    subtitle: { kk: 'Құқықтық өтініштер, eOtinish және учаскелік полициямен байланыс', ru: 'Подача официального обращения (eOtinish), правовая помощь и безопасность', en: 'Submit official legal inquiry & public safety reports' },
    provider: 'eOtinish / МВД и Прокуратура РК',
    sla: { kk: 'Өтініш тіркелді — лезде', ru: 'Мгновенная регистрация обращения', en: 'Instant ticket registration' },
    extraFields: [
      {
        id: 'appealSubject',
        label: { kk: 'Өтініш тақырыбы', ru: 'Тема обращения', en: 'Inquiry Subject' },
        placeholder: { kk: 'Азаматтық өтініш / Құқықтық кеңес', ru: 'Например: Проверка статуса / Жалоба / Заявление', en: 'e.g. Legal inquiry / Report' },
        required: true,
      },
    ],
  },
];

export const POPULAR_GOV_SERVICE_IDS: string[] = [
  'biz-self-employed',
  'auto-reregister',
  'housing-check-reg',
  'auto-driver-license',
  'cert-real-estate',
];

export const GOV_DOCUMENTS: GovDocumentTemplate[] = [
  {
    id: 'national_id',
    title: { kk: 'Жеке куәлік', ru: 'Удостоверение личности', en: 'National ID Card' },
    subtitle: { kk: 'Қазақстан Республикасы азаматының жеке куәлігі', ru: 'Цифровое удостоверение гражданина РК', en: 'Republic of Kazakhstan Digital ID' },
    issuer: { kk: 'ҚР ІІМ / МВД РК', ru: 'МВД РК', en: 'Ministry of Internal Affairs' },
    defaultNumber: '048291503',
    defaultValidUntil: '14.08.2032',
    accentGradient: 'from-[#0F3D5E] via-[#1B5E8A] to-[#0B2A42]',
  },
  {
    id: 'passport',
    title: { kk: 'Паспорт', ru: 'Паспорт', en: 'Passport' },
    subtitle: { kk: 'Халықаралық сапарларға арналған ҚР азаматының паспорты', ru: 'Паспорт гражданина Республики Казахстан', en: 'Biometric Travel Passport' },
    issuer: { kk: 'ҚР ІІМ / МВД РК', ru: 'МВД РК', en: 'Ministry of Internal Affairs' },
    defaultNumber: 'N12849201',
    defaultValidUntil: '22.05.2034',
    accentGradient: 'from-[#164E63] via-[#0E7490] to-[#083344]',
  },
  {
    id: 'driver_license',
    title: { kk: 'Жүргізуші куәлігі', ru: 'Водительские права', en: 'Driver’s License' },
    subtitle: { kk: 'Санаттар: B, B1 — Жарамды', ru: 'Категории: B, B1 — Действующие', en: 'Categories: B, B1 — Valid' },
    issuer: { kk: 'ҚР ІІМ Арнайы ХҚКО', ru: 'МВД РК / СпецЦОН', en: 'Special PSC / MIA' },
    defaultNumber: 'KZ 9284105',
    defaultValidUntil: '10.11.2031',
    accentGradient: 'from-[#991B1B] via-[#DC2626] to-[#7F1D1D]',
    extraFieldLabel: { kk: 'Санаттар', ru: 'Категории', en: 'Categories' },
    defaultExtraValue: 'B, B1',
  },
  {
    id: 'tech_passport',
    title: { kk: 'Техпаспорт', ru: 'Техпаспорт', en: 'Vehicle Registration (SRTS)' },
    subtitle: { kk: 'Көлік құралын тіркеу куәлігі (КҚТК)', ru: 'Свидетельство о регистрации ТС (СРТС)', en: 'Vehicle Registration Certificate' },
    issuer: { kk: 'ҚР ІІМ Жол полициясы', ru: 'МВД РК / АвтоЦОН', en: 'Traffic Police Registry' },
    defaultNumber: 'AA 00482910',
    defaultValidUntil: 'Бессрочно',
    accentGradient: 'from-[#1E293B] via-[#334155] to-[#0F172A]',
    extraFieldLabel: { kk: 'Мем. нөмір / Маркасы', ru: 'Госномер / Марка авто', en: 'Plate / Vehicle' },
    defaultExtraValue: '001AAA02 · Toyota Camry',
  },
  {
    id: 'birth_cert',
    title: { kk: 'Туу туралы куәлік', ru: 'Свидетельство о рождении', en: 'Birth Certificate' },
    subtitle: { kk: 'АХАЖ цифрлық актілік жазбасы', ru: 'Цифровая актовая запись о рождении (РАГС)', en: 'Digital Civil Birth Record' },
    issuer: { kk: 'ҚР Әділет министрлігі / АХАЖ', ru: 'Минюст РК / РАГС', en: 'Ministry of Justice' },
    defaultNumber: 'II-АЛ № 0928471',
    defaultValidUntil: 'Бессрочно',
    accentGradient: 'from-[#065F46] via-[#059669] to-[#064E3B]',
  },
  {
    id: 'marriage_cert',
    title: { kk: 'Неке туралы куәлік', ru: 'Свидетельство о браке', en: 'Marriage Certificate' },
    subtitle: { kk: 'Неке қию туралы цифрлық куәлік', ru: 'Цифровое свидетельство о заключении брака', en: 'Digital Marriage Certificate' },
    issuer: { kk: 'ҚР Әділет министрлігі / АХАЖ', ru: 'Минюст РК / РАГС', en: 'Ministry of Justice' },
    defaultNumber: 'I-АТ № 4829105',
    defaultValidUntil: 'Бессрочно',
    accentGradient: 'from-[#831843] via-[#BE185D] to-[#500724]',
  },
];
