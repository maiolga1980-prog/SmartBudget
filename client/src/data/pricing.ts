// Centralized pricing configuration - single source of truth
export const PRICING = {
  MONTHLY_PRICE: 13.9,
  YEARLY_PRICE: 99,
  ORIGINAL_YEARLY_PRICE: 166.8,
  DISCOUNT_PERCENT: 41,
  YEARLY_SAVINGS: 67.8
} as const;

// Language-specific pricing (converted from base USD pricing)
export const PRICING_BY_LANG = {
  he: {
    MONTHLY_PRICE: 13.9, // $13.9 USD
    YEARLY_PRICE: 99, // $99 USD
    ORIGINAL_YEARLY_PRICE: 166.8,
    DISCOUNT_PERCENT: 41,
    YEARLY_SAVINGS: 67.8
  },
  en: {
    MONTHLY_PRICE: 13.9,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 166.8,
    DISCOUNT_PERCENT: 41,
    YEARLY_SAVINGS: 67.8
  },
  ru: {
    MONTHLY_PRICE: 13.9,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 166.8,
    DISCOUNT_PERCENT: 41,
    YEARLY_SAVINGS: 67.8
  }
} as const;

// Currency mapping by language
export const CURRENCY_BY_LANG = {
  he: { code: 'USD', symbol: '$' },
  en: { code: 'USD', symbol: '$' },
  ru: { code: 'USD', symbol: '$' }
} as const;

export type SupportedLanguage = keyof typeof CURRENCY_BY_LANG;