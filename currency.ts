import { Currency } from '../types';

export const KZT_PER_CURRENCY: Record<Currency, number> = {
  KZT: 1,
  USD: 495,
  EUR: 535,
};

export const CURRENCY_SYMBOL: Record<Currency, string> = {
  KZT: '₸',
  USD: '$',
  EUR: '€',
};

export function convertCurrency(amount: number, from: Currency, to: Currency): number {
  if (from === to) return amount;
  const inKzt = amount * KZT_PER_CURRENCY[from];
  return inKzt / KZT_PER_CURRENCY[to];
}

export function convertFromKzt(amountKzt: number, targetCurrency: Currency): number {
  return convertCurrency(amountKzt, 'KZT', targetCurrency);
}

export function formatMoney(amount: number, currency: Currency, forceTwoDecimals = false): string {
  const symbol = CURRENCY_SYMBOL[currency];
  const decimals = forceTwoDecimals || currency !== 'KZT' ? 2 : 0;
  const formatted = new Intl.NumberFormat('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount);

  if (currency === 'KZT') {
    return `${formatted} ${symbol}`;
  }
  return `${symbol}${formatted}`;
}
