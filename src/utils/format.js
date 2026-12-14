import { CURRENCIES } from '../constants/categories';

export function formatCurrency(amount, currency = 'USD', showSign = false) {
  const config = CURRENCIES[currency] ?? CURRENCIES.USD;
  const absFormatted = new Intl.NumberFormat(config.locale, {
    style: 'currency',
    currency: config.code,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Math.abs(amount));

  if (amount < 0) {
    return `-${absFormatted}`;
  }
  if (showSign && amount > 0) {
    return `+${absFormatted}`;
  }
  return absFormatted;
}

export function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}
