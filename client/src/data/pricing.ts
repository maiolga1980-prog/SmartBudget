// Centralized pricing configuration - single source of truth
export const PRICING = {
  MONTHLY_PRICE: 11.9,
  YEARLY_PRICE: 119,
  ORIGINAL_YEARLY_PRICE: 279,
  DISCOUNT_PERCENT: 57, // Calculated from (279-119)/279 * 100
  YEARLY_SAVINGS: 160 // 279 - 119
} as const;

// Currency mapping by language
export const CURRENCY_BY_LANG = {
  he: { code: 'ILS', symbol: '₪' },
  en: { code: 'USD', symbol: '$' },
  ru: { code: 'USD', symbol: '$' }
} as const;

export type SupportedLanguage = keyof typeof CURRENCY_BY_LANG;