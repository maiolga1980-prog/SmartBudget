// Server-side pricing configuration - authoritative source
export const SERVER_PRICING = {
  MONTHLY_PRICE: 19.9,
  YEARLY_PRICE: 99,
  ORIGINAL_YEARLY_PRICE: 199,
  DISCOUNT_PERCENT: 50,
  YEARLY_SAVINGS: 100
} as const;

// Language-specific pricing for server-side operations
export const SERVER_PRICING_BY_LANG = {
  he: {
    MONTHLY_PRICE: 70, // ~$19.9 in ILS
    YEARLY_PRICE: 350, // ~$99 in ILS
    ORIGINAL_YEARLY_PRICE: 700, // ~$199 in ILS
    DISCOUNT_PERCENT: 50,
    YEARLY_SAVINGS: 350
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

// Server-side coupon configuration
// Define discriminated union type for proper TypeScript support
type CouponBase = {
  description: string;
  eligiblePlans: string[];
};

type FreeCoupon = CouponBase & {
  type: 'free_month';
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
    description: 'החודש הראשון עלינו - אחר כך $19.9/חודש',
    eligiblePlans: ['monthly']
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