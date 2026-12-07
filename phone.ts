import { Language, TrustedContact } from '../types';

export interface SavedPhoneContact {
  id: string;
  name: string;
  phone: string;
  tag: string;
}

export interface PhoneCountry {
  id: string;
  flag: string;
  dial: string;
  name: Record<Language, string>;
  nationalLength: number;
  placeholder: string;
  formatNational: (digits: string) => string;
}

function formatTenDigitsParen(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 8) return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 8)}-${d.slice(8, 10)}`;
}

function formatNineDigitsTwoThreeTwoTwo(digits: string): string {
  const d = digits.slice(0, 9);
  if (d.length === 0) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 5) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 5)}-${d.slice(5, 7)}-${d.slice(7, 9)}`;
}

function formatNineDigitsThreeTwoTwoTwo(digits: string): string {
  const d = digits.slice(0, 9);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 5) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  if (d.length <= 7) return `(${d.slice(0, 3)}) ${d.slice(3, 5)}-${d.slice(5)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 5)}-${d.slice(5, 7)}-${d.slice(7, 9)}`;
}

function formatTenDigitsUs(digits: string): string {
  const d = digits.slice(0, 10);
  if (d.length === 0) return '';
  if (d.length <= 3) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6, 10)}`;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  {
    id: 'kz',
    flag: '🇰🇿',
    dial: '+7',
    name: { kk: 'Қазақстан', ru: 'Казахстан', en: 'Kazakhstan' },
    nationalLength: 10,
    placeholder: '(700) 123-45-67',
    formatNational: formatTenDigitsParen,
  },
  {
    id: 'ru',
    flag: '🇷🇺',
    dial: '+7',
    name: { kk: 'Ресей', ru: 'Россия', en: 'Russia' },
    nationalLength: 10,
    placeholder: '(900) 123-45-67',
    formatNational: formatTenDigitsParen,
  },
  {
    id: 'uz',
    flag: '🇺🇿',
    dial: '+998',
    name: { kk: 'Өзбекстан', ru: 'Узбекистан', en: 'Uzbekistan' },
    nationalLength: 9,
    placeholder: '(90) 123-45-67',
    formatNational: formatNineDigitsTwoThreeTwoTwo,
  },
  {
    id: 'kg',
    flag: '🇰🇬',
    dial: '+996',
    name: { kk: 'Қырғызстан', ru: 'Кыргызстан', en: 'Kyrgyzstan' },
    nationalLength: 9,
    placeholder: '(555) 12-34-56',
    formatNational: formatNineDigitsThreeTwoTwoTwo,
  },
  {
    id: 'tr',
    flag: '🇹🇷',
    dial: '+90',
    name: { kk: 'Түркия', ru: 'Турция', en: 'Turkey' },
    nationalLength: 10,
    placeholder: '(532) 123-45-67',
    formatNational: formatTenDigitsParen,
  },
  {
    id: 'ae',
    flag: '🇦🇪',
    dial: '+971',
    name: { kk: 'БАӘ', ru: 'ОАЭ', en: 'UAE' },
    nationalLength: 9,
    placeholder: '(50) 123-45-67',
    formatNational: formatNineDigitsTwoThreeTwoTwo,
  },
  {
    id: 'us',
    flag: '🇺🇸',
    dial: '+1',
    name: { kk: 'АҚШ', ru: 'США', en: 'USA' },
    nationalLength: 10,
    placeholder: '(555) 123-4567',
    formatNational: formatTenDigitsUs,
  },
  {
    id: 'de',
    flag: '🇩🇪',
    dial: '+49',
    name: { kk: 'Германия', ru: 'Германия', en: 'Germany' },
    nationalLength: 10,
    placeholder: '(151) 123-45-67',
    formatNational: formatTenDigitsParen,
  },
];

export const KZ_SAVED_CONTACTS: SavedPhoneContact[] = [
  {
    id: 'kz-c1',
    name: 'Ерлан Қайратов',
    phone: '+7 (700) 123-45-67',
    tag: 'PAYGO Gold',
  },
  {
    id: 'kz-c2',
    name: 'Алия Серикова',
    phone: '+7 (701) 412-88-19',
    tag: 'PAYGO Gold',
  },
  {
    id: 'kz-c3',
    name: 'Данияр Бекетов',
    phone: '+7 (707) 530-11-42',
    tag: 'PAYGO Gold',
  },
  {
    id: 'kz-c4',
    name: 'Мадина Омарова',
    phone: '+7 (777) 294-65-10',
    tag: 'Контакты',
  },
  {
    id: 'kz-c5',
    name: 'Арман Тлеубергенов',
    phone: '+7 (705) 815-34-90',
    tag: 'Контакты',
  },
];

export function stripPhoneDigits(input: string): string {
  return input.replace(/\D/g, '');
}

const DIAL_SORTED_COUNTRIES = [...PHONE_COUNTRIES].sort(
  (a, b) => b.dial.length - a.dial.length
);

export function detectCountryFromPhone(
  raw: string,
  preferredCountryId?: string
): { country: PhoneCountry; nationalDigits: string } {
  const trimmed = (raw || '').trim();
  const preferred =
    PHONE_COUNTRIES.find((c) => c.id === preferredCountryId) || PHONE_COUNTRIES[0];
  if (!trimmed) {
    return { country: preferred, nationalDigits: '' };
  }

  const digitsOnly = stripPhoneDigits(trimmed);
  if (!digitsOnly) {
    return { country: preferred, nationalDigits: '' };
  }

  for (const c of DIAL_SORTED_COUNTRIES) {
    const dialDigits = c.dial.slice(1);
    if (trimmed.startsWith(c.dial)) {
      const rest = digitsOnly.slice(dialDigits.length);
      if (c.dial === '+7' && (preferredCountryId === 'kz' || preferredCountryId === 'ru')) {
        return { country: preferred, nationalDigits: rest.slice(0, preferred.nationalLength) };
      }
      if (c.dial === '+7' && rest.startsWith('9')) {
        const ru = PHONE_COUNTRIES.find((x) => x.id === 'ru') || c;
        return { country: ru, nationalDigits: rest.slice(0, ru.nationalLength) };
      }
      return { country: c, nationalDigits: rest.slice(0, c.nationalLength) };
    }
  }

  // Fallback by leading digits when no '+' prefix is present
  for (const c of DIAL_SORTED_COUNTRIES) {
    if (c.dial === '+7' || c.dial === '+1') continue;
    const dialDigits = c.dial.slice(1);
    if (digitsOnly.startsWith(dialDigits) && digitsOnly.length > dialDigits.length + 3) {
      return {
        country: c,
        nationalDigits: digitsOnly.slice(dialDigits.length, dialDigits.length + c.nationalLength),
      };
    }
  }

  let national = digitsOnly;
  if (
    preferred.dial === '+7' &&
    national.length > 10 &&
    (national.startsWith('7') || national.startsWith('8'))
  ) {
    national = national.slice(1);
  }
  return {
    country: preferred,
    nationalDigits: national.slice(0, preferred.nationalLength),
  };
}

export function formatInternationalPhone(raw: string, countryId?: string): string {
  const { country, nationalDigits } = detectCountryFromPhone(raw, countryId);
  if (!nationalDigits) return '';
  return `${country.dial} ${country.formatNational(nationalDigits)}`;
}

/**
 * Formats Kazakhstan & international phone numbers cleanly.
 * Kazakhstan/Russia format: `+7 (700) 123-45-67`.
 */
export function formatKzPhone(raw: string): string {
  return formatInternationalPhone(raw);
}

export function isValidKzPhone(raw: string): boolean {
  const digits = stripPhoneDigits(raw);
  return digits.length >= 10;
}

export function mergeContactsWithTrusted(
  trustedContacts?: TrustedContact[]
): SavedPhoneContact[] {
  const trusted: SavedPhoneContact[] = (trustedContacts || []).map((tc) => ({
    id: `trusted-${tc.id}`,
    name: tc.name,
    phone: formatKzPhone(tc.phone) || tc.phone,
    tag: tc.relation || 'Доверенный',
  }));
  const seenPhones = new Set(trusted.map((c) => stripPhoneDigits(c.phone)));
  const extras = KZ_SAVED_CONTACTS.filter(
    (c) => !seenPhones.has(stripPhoneDigits(c.phone))
  );
  return [...trusted, ...extras];
}
