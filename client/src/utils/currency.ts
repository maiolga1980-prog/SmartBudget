import { CURRENCY_BY_LANG, PRICING_BY_LANG, type SupportedLanguage } from '@/data/pricing';

// Re-export for convenience
export type { SupportedLanguage };

/**
 * Get language-specific pricing
 */
export function getPricingForLanguage(language: SupportedLanguage = 'he') {
  return PRICING_BY_LANG[language];
}

/**
 * Format currency amount according to language locale using pre-converted amounts
 */
export function formatCurrency(amount: number, language: SupportedLanguage = 'he'): string {
  const currencyInfo = CURRENCY_BY_LANG[language];
  
  // Locale mapping for Intl.NumberFormat
  const localeMap = {
    he: 'he-IL',
    en: 'en-US', 
    ru: 'ru-RU'
  };
  
  const currency = currencyInfo.code;
  
  return new Intl.NumberFormat(localeMap[language], {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === 'ILS' ? 0 : 2
  }).format(amount);
}

/**
 * Get currency symbol for language
 */
export function getCurrencySymbol(language: SupportedLanguage = 'he'): string {
  return CURRENCY_BY_LANG[language].symbol;
}