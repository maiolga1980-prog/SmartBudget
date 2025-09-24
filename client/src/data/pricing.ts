// Centralized pricing configuration - single source of truth
export const PRICING = {
  MONTHLY_PRICE: 9.99,
  YEARLY_PRICE: 99,
  ORIGINAL_YEARLY_PRICE: 99,
  DISCOUNT_PERCENT: 0,
  YEARLY_SAVINGS: 0
} as const;

// Language-specific pricing (converted from base USD pricing)
export const PRICING_BY_LANG = {
  he: {
    MONTHLY_PRICE: 36, // ~$9.99 in ILS
    YEARLY_PRICE: 350, // ~$99 in ILS
    ORIGINAL_YEARLY_PRICE: 350,
    DISCOUNT_PERCENT: 0,
    YEARLY_SAVINGS: 0
  },
  en: {
    MONTHLY_PRICE: 9.99,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 99,
    DISCOUNT_PERCENT: 0,
    YEARLY_SAVINGS: 0
  },
  ru: {
    MONTHLY_PRICE: 9.99,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 99,
    DISCOUNT_PERCENT: 0,
    YEARLY_SAVINGS: 0
  }
} as const;

// Currency mapping by language
export const CURRENCY_BY_LANG = {
  he: { code: 'USD', symbol: '$' },
  en: { code: 'USD', symbol: '$' },
  ru: { code: 'USD', symbol: '$' }
} as const;

export type SupportedLanguage = keyof typeof CURRENCY_BY_LANG;