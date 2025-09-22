import { CURRENCY_BY_LANG, PRICING_BY_LANG, type SupportedLanguage } from '@/data/pricing';

// Re-export for convenience
export type { SupportedLanguage };

/**
 * Get language-specific pricing
 */
export function getPricingForLanguage(language: SupportedLanguage = 'he') {
  const validLanguage = Object.keys(PRICING_BY_LANG).includes(language) ? language : 'he';
  return PRICING_BY_LANG[validLanguage as SupportedLanguage];
}

/**
 * Format currency amount according to language locale using pre-converted amounts
 */
export function formatCurrency(amount: number, language: SupportedLanguage = 'he'): string {
  // Ensure language is valid
  const validLanguage = Object.keys(CURRENCY_BY_LANG).includes(language) ? language : 'he';
  const currencyInfo = CURRENCY_BY_LANG[validLanguage as SupportedLanguage];
  
  // Locale mapping for Intl.NumberFormat
  const localeMap = {
    he: 'he-IL',
    en: 'en-US', 
    ru: 'ru-RU'
  };
  
  const currency = currencyInfo?.code || 'ILS';
  const locale = localeMap[validLanguage as SupportedLanguage] || 'he-IL';
  
  return new Intl.NumberFormat(locale, {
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
  const validLanguage = Object.keys(CURRENCY_BY_LANG).includes(language) ? language : 'he';
  const currencyInfo = CURRENCY_BY_LANG[validLanguage as SupportedLanguage];
  return currencyInfo?.symbol || '₪';
}