// Server-side pricing configuration - authoritative source
export const SERVER_PRICING = {
  MONTHLY_PRICE: 13.9,
  YEARLY_PRICE: 99,
  ORIGINAL_YEARLY_PRICE: 166.8,
  DISCOUNT_PERCENT: 41,
  YEARLY_SAVINGS: 67.8
} as const;

// Language-specific pricing for server-side operations
export const SERVER_PRICING_BY_LANG = {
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

// Server-side coupon configuration
// Define discriminated union type for proper TypeScript support
type CouponBase = {
  description: string;
  eligiblePlans: string[];
};

type FreeCoupon = CouponBase & {
  type: 'free_month' | 'free_year';
};

type PercentageCoupon = CouponBase & {
  type: 'percentage';
  discount: number;
};

type FixedCoupon = CouponBase & {
  type: 'fixed';
  discount: number;
};

type Coupon = FreeCoupon | PercentageCoupon | FixedCoupon;

export const VALID_COUPONS: Record<string, Coupon> = {
  'FREEMONTH': {
    type: 'free_month',
    description: 'החודש הראשון עלינו - אחר כך $13.9/חודש',
    eligiblePlans: ['monthly']
  },
  'FAMILY': {
    type: 'free_year',
    description: '🎁 שנה חינם למשפחה!',
    eligiblePlans: ['yearly']
  },
  'WELCOME20': {
    type: 'percentage',
    discount: 20,
    description: 'קבל/י 20% הנחה על המנוי הראשון שלך',
    eligiblePlans: ['monthly', 'yearly']
  },
  'SAVE10': {
    type: 'fixed',
    discount: 10,
    description: 'חסכון של $10 על המנוי שלך',
    eligiblePlans: ['yearly']
  }
};

export type CouponCode = keyof typeof VALID_COUPONS;