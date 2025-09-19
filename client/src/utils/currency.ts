import { CURRENCY_BY_LANG, type SupportedLanguage } from '@/data/pricing';

// Re-export for convenience
export type { SupportedLanguage };

/**
 * Format currency amount according to language locale
 */
export function formatCurrency(amount: number, language: SupportedLanguage = 'he'): string {
  const currencyInfo = CURRENCY_BY_LANG[language];
  
  // Locale mapping for Intl.NumberFormat
  const localeMap = {
    he: 'he-IL',
    en: 'en-US', 
    ru: 'ru-RU'
  };
  
  // For Hebrew, convert USD to ILS (approximate rate: 1 USD = 3.7 ILS)
  const finalAmount = language === 'he' ? amount * 3.7 : amount;
  const currency = currencyInfo.code;
  
  return new Intl.NumberFormat(localeMap[language], {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: currency === 'ILS' ? 0 : 2
  }).format(finalAmount);
}

/**
 * Get currency symbol for language
 */
export function getCurrencySymbol(language: SupportedLanguage = 'he'): string {
  return CURRENCY_BY_LANG[language].symbol;
}