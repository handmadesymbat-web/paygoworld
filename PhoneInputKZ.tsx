import { useEffect, useMemo, useRef, useState } from 'react';
import { BookUser, Check, ChevronDown, Search, UserCheck, X } from 'lucide-react';
import { Language, TrustedContact } from '../types';
import {
  detectCountryFromPhone,
  formatInternationalPhone,
  mergeContactsWithTrusted,
  PHONE_COUNTRIES,
  PhoneCountry,
  stripPhoneDigits,
} from '../utils/phone';

interface PhoneInputKZProps {
  value: string;
  onChange: (formattedPhone: string) => void;
  onSelectContactName?: (name: string) => void;
  trustedContacts?: TrustedContact[];
  language: Language;
  label?: string;
  placeholder?: string;
  required?: boolean;
  className?: string;
  id?: string;
}

export function PhoneInputKZ({
  value,
  onChange,
  onSelectContactName,
  trustedContacts,
  language,
  label,
  placeholder,
  required = false,
  className = '',
  id,
}: PhoneInputKZProps) {
  const [selectedCountryId, setSelectedCountryId] = useState<string>(() => {
    if (!value) return 'kz';
    return detectCountryFromPhone(value, 'kz').country.id;
  });
  const [countryMenuOpen, setCountryMenuOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!value) return;
    const detected = detectCountryFromPhone(value, selectedCountryId);
    if (detected.country.id !== selectedCountryId && value.trim().startsWith('+')) {
      setSelectedCountryId(detected.country.id);
    }
  }, [value, selectedCountryId]);

  useEffect(() => {
    if (!countryMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setCountryMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [countryMenuOpen]);

  const activeCountry: PhoneCountry = useMemo(
    () => PHONE_COUNTRIES.find((c) => c.id === selectedCountryId) || PHONE_COUNTRIES[0],
    [selectedCountryId]
  );

  const nationalDigits = useMemo(() => {
    if (!value) return '';
    return detectCountryFromPhone(value, activeCountry.id).nationalDigits;
  }, [value, activeCountry.id]);

  const formattedNational = useMemo(() => {
    if (!nationalDigits) return '';
    return activeCountry.formatNational(nationalDigits);
  }, [nationalDigits, activeCountry]);

  const contacts = useMemo(
    () => mergeContactsWithTrusted(trustedContacts),
    [trustedContacts]
  );

  const filteredContacts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return contacts;
    return contacts.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        stripPhoneDigits(c.phone).includes(stripPhoneDigits(q))
    );
  }, [contacts, search]);

  const handleNationalInputChange = (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) {
      onChange('');
      return;
    }

    // Handle pasted full international number like +998901234567 or +77001234567
    if (trimmed.startsWith('+')) {
      const detected = detectCountryFromPhone(trimmed, activeCountry.id);
      setSelectedCountryId(detected.country.id);
      if (!detected.nationalDigits) {
        onChange('');
        return;
      }
      onChange(
        `${detected.country.dial} ${detected.country.formatNational(detected.nationalDigits)}`
      );
      return;
    }

    let nextDigits = stripPhoneDigits(rawInput);

    // Handle backspace over formatting punctuation like ")", "-", " "
    if (
      rawInput.length < formattedNational.length &&
      nextDigits === nationalDigits &&
      nationalDigits.length > 0
    ) {
      nextDigits = nationalDigits.slice(0, -1);
    }

    // Handle pasted 11-digit KZ/RU number starting with 8 or 7
    if (
      activeCountry.dial === '+7' &&
      nextDigits.length === 11 &&
      (nextDigits.startsWith('7') || nextDigits.startsWith('8'))
    ) {
      nextDigits = nextDigits.slice(1);
    }

    nextDigits = nextDigits.slice(0, activeCountry.nationalLength);

    if (!nextDigits) {
      onChange('');
      return;
    }

    onChange(`${activeCountry.dial} ${activeCountry.formatNational(nextDigits)}`);
  };

  const handleSelectCountry = (country: PhoneCountry) => {
    setSelectedCountryId(country.id);
    setCountryMenuOpen(false);
    if (nationalDigits) {
      const trimmedDigits = nationalDigits.slice(0, country.nationalLength);
      onChange(`${country.dial} ${country.formatNational(trimmedDigits)}`);
    }
  };

  return (
    <>
      <div ref={wrapperRef} className={`relative ${className}`}>
        {label && (
          <label
            htmlFor={id}
            className="block text-xs font-bold text-[#6B7280] dark:text-slate-400 mb-1.5"
          >
            {label}
          </label>
        )}
        <div className="flex items-center min-h-[52px] rounded-xl border-2 border-[#E5E7EB] dark:border-slate-700 bg-white dark:bg-slate-800/90 focus-within:border-[#2563EB] focus-within:ring-2 focus-within:ring-[#2563EB]/15 transition-all">
          {/* Country Code Selector (Flag + Dial Code) */}
          <button
            type="button"
            onClick={() => setCountryMenuOpen((o) => !o)}
            aria-expanded={countryMenuOpen}
            aria-label={
              language === 'kk'
                ? 'Ел кодын таңдау'
                : language === 'ru'
                  ? 'Выбрать код страны'
                  : 'Select country code'
            }
            className="min-h-[48px] px-2.5 sm:px-3 border-r border-[#E5E7EB] dark:border-slate-700 hover:bg-[#F5F5F7] dark:hover:bg-slate-700/60 rounded-l-[10px] flex items-center gap-1.5 shrink-0 transition-colors"
          >
            <span className="text-lg leading-none" aria-hidden="true">
              {activeCountry.flag}
            </span>
            <span className="font-mono font-extrabold text-sm sm:text-base text-[#1A1A1A] dark:text-slate-100 tabular-nums">
              {activeCountry.dial}
            </span>
            <ChevronDown className="w-3.5 h-3.5 text-[#6B7280] dark:text-slate-400" />
          </button>

          {/* Formatted National Digits Input */}
          <input
            id={id}
            type="tel"
            inputMode="tel"
            value={formattedNational}
            onChange={(e) => handleNationalInputChange(e.target.value)}
            placeholder={placeholder || activeCountry.placeholder}
            required={required}
            className="flex-1 min-w-0 min-h-[48px] px-3 bg-transparent text-base sm:text-lg font-mono font-bold tracking-tight text-[#1A1A1A] dark:text-slate-100 placeholder-[#9CA3AF] focus:outline-none tabular-nums"
          />

          {/* Phonebook Contact Picker Icon Button */}
          <button
            type="button"
            onClick={() => {
              setCountryMenuOpen(false);
              setSearch('');
              setPickerOpen(true);
            }}
            title={
              language === 'kk'
                ? 'Байланыстардан таңдау'
                : language === 'ru'
                  ? 'Выбрать из контактов'
                  : 'Pick from contacts'
            }
            aria-label={
              language === 'kk'
                ? 'Байланыстардан таңдау'
                : language === 'ru'
                  ? 'Выбрать из контактов'
                  : 'Pick from contacts'
            }
            className="mr-1.5 w-10 h-10 rounded-lg bg-[#EFF6FF] dark:bg-blue-950/60 text-[#2563EB] hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60 flex items-center justify-center shrink-0 transition-colors"
          >
            <BookUser className="w-5 h-5" />
          </button>
        </div>

        {/* Country Picker Dropdown */}
        {countryMenuOpen && (
          <div
            role="listbox"
            aria-label="Countries"
            className="absolute left-0 right-0 sm:right-auto sm:w-72 mt-1.5 z-[65] bg-white dark:bg-slate-900 rounded-2xl border border-[#E5E7EB] dark:border-slate-700 shadow-2xl overflow-hidden max-h-72 overflow-y-auto divide-y divide-[#F3F4F6] dark:divide-slate-800"
          >
            {PHONE_COUNTRIES.map((country) => {
              const selected = country.id === activeCountry.id;
              return (
                <button
                  key={country.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onClick={() => handleSelectCountry(country)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-left transition-colors min-h-[46px] ${
                    selected
                      ? 'bg-[#EFF6FF] dark:bg-blue-950/50 text-[#1D4ED8] dark:text-blue-300'
                      : 'hover:bg-[#F5F5F7] dark:hover:bg-slate-800 text-[#1A1A1A] dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-lg leading-none shrink-0">{country.flag}</span>
                    <span className="text-xs sm:text-sm font-bold truncate">
                      {country.name[language]}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono text-xs sm:text-sm font-extrabold tabular-nums">
                      {country.dial}
                    </span>
                    {selected && <Check className="w-4 h-4 text-[#2563EB]" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Contact Picker Modal */}
      {pickerOpen && (
        <div
          className="fixed inset-0 z-[70] bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Contacts"
        >
          <div className="w-full sm:max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-2xl border border-[#E5E7EB] dark:border-slate-800 shadow-2xl overflow-hidden max-h-[82vh] flex flex-col">
            <div className="px-5 py-4 border-b border-[#E5E7EB] dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                  <BookUser className="w-4 h-4" />
                </span>
                <h3 className="text-base font-extrabold text-[#1A1A1A] dark:text-slate-100">
                  {language === 'kk'
                    ? 'Байланыстар'
                    : language === 'ru'
                      ? 'Выбор контакта'
                      : 'Select Contact'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 flex items-center justify-center text-[#6B7280] hover:text-[#1A1A1A] dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-[#E5E7EB] dark:border-slate-800 shrink-0">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6B7280] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={
                    language === 'kk'
                      ? 'Аты немесе нөмірі бойынша іздеу...'
                      : language === 'ru'
                        ? 'Поиск по имени или номеру...'
                        : 'Search name or phone...'
                  }
                  className="w-full min-h-[42px] pl-10 pr-3.5 rounded-xl bg-[#F5F5F7] dark:bg-slate-800 border border-[#E5E7EB] dark:border-slate-700 text-sm focus:outline-none focus:border-[#2563EB]"
                />
              </div>
            </div>

            <div className="divide-y divide-[#E5E7EB] dark:divide-slate-800 overflow-y-auto">
              {filteredContacts.length === 0 ? (
                <p className="py-8 text-center text-xs text-[#6B7280] dark:text-slate-400">
                  {language === 'ru' ? 'Контакты не найдены' : 'No contacts found'}
                </p>
              ) : (
                filteredContacts.map((contact) => {
                  const formatted = formatInternationalPhone(contact.phone) || contact.phone;
                  const isSelected =
                    stripPhoneDigits(formatted) === stripPhoneDigits(value);
                  return (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => {
                        const detected = detectCountryFromPhone(formatted, 'kz');
                        setSelectedCountryId(detected.country.id);
                        onChange(formatted);
                        if (onSelectContactName) {
                          onSelectContactName(contact.name);
                        }
                        setPickerOpen(false);
                      }}
                      className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#EFF6FF] dark:hover:bg-slate-800 transition-colors min-h-[60px]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-gradient-to-br from-[#3B82F6] to-[#1D4ED8] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                          {contact.name[0]?.toUpperCase() || <UserCheck className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-[#1A1A1A] dark:text-slate-100 truncate">
                            {contact.name}
                          </p>
                          <p className="text-xs font-mono text-[#6B7280] dark:text-slate-400">
                            {formatted} · {contact.tag}
                          </p>
                        </div>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-[#2563EB] shrink-0" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
