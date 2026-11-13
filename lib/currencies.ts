export interface CurrencyConfig {
  code: string;
  name: string;
  symbol: string;
  locale: string;
  decimals: number;
}

export const POPULAR_CURRENCIES: string[] = [
  'INR',
  'USD',
  'EUR',
  'GBP',
  'AED',
  'SGD',
  'AUD',
  'CAD',
  'JPY',
  'CHF',
  'CNY',
  'SAR',
];

export const ALL_CURRENCIES: CurrencyConfig[] = [
  // Primary default
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', locale: 'en-IN', decimals: 2 },
  // Major world currencies
  { code: 'USD', name: 'US Dollar', symbol: '$', locale: 'en-US', decimals: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', locale: 'en-IE', decimals: 2 },
  { code: 'GBP', name: 'British Pound', symbol: '£', locale: 'en-GB', decimals: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', locale: 'ja-JP', decimals: 0 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', locale: 'en-AE', decimals: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', locale: 'en-SG', decimals: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', locale: 'en-AU', decimals: 2 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', locale: 'en-CA', decimals: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', locale: 'de-CH', decimals: 2 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', locale: 'zh-CN', decimals: 2 },
  { code: 'KRW', name: 'South Korean Won', symbol: '₩', locale: 'ko-KR', decimals: 0 },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', locale: 'pt-BR', decimals: 2 },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'Mex$', locale: 'es-MX', decimals: 2 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', locale: 'en-ZA', decimals: 2 },
  { code: 'NZD', name: 'New Zealand Dollar', symbol: 'NZ$', locale: 'en-NZ', decimals: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', locale: 'zh-HK', decimals: 2 },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr', locale: 'sv-SE', decimals: 2 },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr', locale: 'nb-NO', decimals: 2 },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr', locale: 'da-DK', decimals: 2 },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł', locale: 'pl-PL', decimals: 2 },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺', locale: 'tr-TR', decimals: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', locale: 'ar-SA', decimals: 2 },
  { code: 'QAR', name: 'Qatari Riyal', symbol: '﷼', locale: 'ar-QA', decimals: 2 },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KD', locale: 'ar-KW', decimals: 3 },
  { code: 'BHD', name: 'Bahraini Dinar', symbol: 'BD', locale: 'ar-BH', decimals: 3 },
  { code: 'OMR', name: 'Omani Rial', symbol: 'RO', locale: 'ar-OM', decimals: 3 },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', locale: 'th-TH', decimals: 2 },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', locale: 'ms-MY', decimals: 2 },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', locale: 'id-ID', decimals: 0 },
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', locale: 'en-PH', decimals: 2 },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', locale: 'vi-VN', decimals: 0 },
  { code: 'ILS', name: 'Israeli New Shekel', symbol: '₪', locale: 'he-IL', decimals: 2 },
  { code: 'EGP', name: 'Egyptian Pound', symbol: 'E£', locale: 'ar-EG', decimals: 2 },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳', locale: 'bn-BD', decimals: 2 },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs', locale: 'ur-PK', decimals: 2 },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs', locale: 'si-LK', decimals: 2 },
  { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', locale: 'en-NG', decimals: 2 },
  { code: 'KES', name: 'Kenyan Shilling', symbol: 'KSh', locale: 'sw-KE', decimals: 2 },
  { code: 'GHS', name: 'Ghanaian Cedi', symbol: 'GH₵', locale: 'en-GH', decimals: 2 },
  { code: 'CLP', name: 'Chilean Peso', symbol: 'CLP$', locale: 'es-CL', decimals: 0 },
  { code: 'COP', name: 'Colombian Peso', symbol: 'COL$', locale: 'es-CO', decimals: 0 },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč', locale: 'cs-CZ', decimals: 2 },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft', locale: 'hu-HU', decimals: 0 },
  { code: 'TWD', name: 'New Taiwan Dollar', symbol: 'NT$', locale: 'zh-TW', decimals: 2 },
  { code: 'ARS', name: 'Argentine Peso', symbol: '$', locale: 'es-AR', decimals: 2 },
  { code: 'PEN', name: 'Peruvian Sol', symbol: 'S/', locale: 'es-PE', decimals: 2 },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei', locale: 'ro-RO', decimals: 2 },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв', locale: 'bg-BG', decimals: 2 },
  { code: 'HRK', name: 'Croatian Kuna', symbol: 'kn', locale: 'hr-HR', decimals: 2 },
  { code: 'RSD', name: 'Serbian Dinar', symbol: 'дин', locale: 'sr-RS', decimals: 2 },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴', locale: 'uk-UA', decimals: 2 },
  { code: 'KZT', name: 'Kazakhstani Tenge', symbol: '₸', locale: 'kk-KZ', decimals: 2 },
  { code: 'MAD', name: 'Moroccan Dirham', symbol: 'DH', locale: 'ar-MA', decimals: 2 },
  { code: 'JOD', name: 'Jordanian Dinar', symbol: 'JD', locale: 'ar-JO', decimals: 3 },
];

export const CURRENCIES_MAP: Record<string, CurrencyConfig> = ALL_CURRENCIES.reduce(
  (acc, curr) => {
    acc[curr.code] = curr;
    return acc;
  },
  {} as Record<string, CurrencyConfig>
);

export const DEFAULT_CURRENCY = 'INR';

let activeCurrencyCode = DEFAULT_CURRENCY;

export function getActiveCurrency(): string {
  return activeCurrencyCode;
}

export function setActiveCurrency(code: string): void {
  if (CURRENCIES_MAP[code]) {
    activeCurrencyCode = code;
  }
}

export function getCurrency(code?: string): CurrencyConfig {
  const target = code || activeCurrencyCode;
  return CURRENCIES_MAP[target] || CURRENCIES_MAP[DEFAULT_CURRENCY];
}

/**
 * Formats a monetary number in the target currency with appropriate locale grouping.
 * For INR, uses 'en-IN' locale to produce Lakh/Crore grouping (e.g. ₹1,25,000.00).
 * Handles zero-decimal currencies (JPY, KRW, etc.) and 3-decimal currencies (KWD, BHD).
 */
export function formatMoney(
  value: number,
  currencyCode?: string,
  decimals?: number,
  options?: { absolute?: boolean }
): string {
  const config = getCurrency(currencyCode || activeCurrencyCode);
  const targetDecimals = decimals !== undefined ? decimals : config.decimals;
  const numToFormat = options?.absolute ? Math.abs(value) : value;

  try {
    return new Intl.NumberFormat(config.locale, {
      style: 'currency',
      currency: config.code,
      currencyDisplay: 'symbol',
      minimumFractionDigits: targetDecimals,
      maximumFractionDigits: targetDecimals,
    }).format(numToFormat);
  } catch {
    const formatted = Math.abs(numToFormat).toLocaleString(config.locale, {
      minimumFractionDigits: targetDecimals,
      maximumFractionDigits: targetDecimals,
    });
    const prefix = numToFormat < 0 ? '-' : '';
    return `${prefix}${config.symbol}${formatted}`;
  }
}

/**
 * Filter currencies by search query matching code, name, or symbol
 */
export function searchCurrencies(query: string): CurrencyConfig[] {
  const clean = query.trim().toLowerCase();
  if (!clean) return ALL_CURRENCIES;
  return ALL_CURRENCIES.filter(
    c =>
      c.code.toLowerCase().includes(clean) ||
      c.name.toLowerCase().includes(clean) ||
      c.symbol.toLowerCase().includes(clean)
  );
}
