// Centralized pricing configuration - single source of truth
export const PRICING = {
  MONTHLY_PRICE: 19.9,
  YEARLY_PRICE: 99,
  ORIGINAL_YEARLY_PRICE: 199,
  DISCOUNT_PERCENT: 50, // Calculated from (199-99)/199 * 100
  YEARLY_SAVINGS: 100 // 199 - 99
} as const;

// Language-specific pricing (converted from base USD pricing)
export const PRICING_BY_LANG = {
  he: {
    MONTHLY_PRICE: 70, // ~$19.9 in ILS
    YEARLY_PRICE: 350, // ~$99 in ILS
    ORIGINAL_YEARLY_PRICE: 700, // ~$199 in ILS
    DISCOUNT_PERCENT: 50,
    YEARLY_SAVINGS: 350 // 700 - 350
  },
  en: {
    MONTHLY_PRICE: 19.9,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 199,
    DISCOUNT_PERCENT: 50,
    YEARLY_SAVINGS: 100
  },
  ru: {
    MONTHLY_PRICE: 19.9,
    YEARLY_PRICE: 99,
    ORIGINAL_YEARLY_PRICE: 199,
    DISCOUNT_PERCENT: 50,
    YEARLY_SAVINGS: 100
  }
} as const;

// Currency mapping by language
export const CURRENCY_BY_LANG = {
  he: { code: 'ILS', symbol: '₪' },
  en: { code: 'USD', symbol: '$' },
  ru: { code: 'USD', symbol: '$' }
} as const;

export type SupportedLanguage = keyof typeof CURRENCY_BY_LANG;