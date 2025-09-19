// Server-side pricing configuration - authoritative source
export const SERVER_PRICING = {
  MONTHLY_PRICE: 11.9,
  YEARLY_PRICE: 119,
  ORIGINAL_YEARLY_PRICE: 279,
  DISCOUNT_PERCENT: 57,
  YEARLY_SAVINGS: 160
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
    description: 'החודש הראשון עלינו - אחר כך $11.9/חודש',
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