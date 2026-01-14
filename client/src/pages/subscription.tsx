import { useState, useEffect } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Check, Crown, CreditCard, AlertTriangle, Tag, X, KeyRound, Eye, EyeOff } from "lucide-react";
import { Label } from "@/components/ui/label";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PRICING_BY_LANG, CURRENCY_BY_LANG, type SupportedLanguage } from "@/data/pricing";
import { formatCurrency, getPricingForLanguage } from "@/utils/currency";
import { useLocation } from "wouter";
import { 
  AlertDialog, 
  AlertDialogAction, 
  AlertDialogCancel, 
  AlertDialogContent, 
  AlertDialogDescription, 
  AlertDialogFooter, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogTrigger 
} from "@/components/ui/alert-dialog";

// Load Stripe - temporarily disabled until environment variables are properly configured
// In production, this should come from process.env.VITE_STRIPE_PUBLIC_KEY
const stripePublicKey = import.meta.env.VITE_STRIPE_PUBLIC_KEY;

if (!stripePublicKey) {
  console.error('VITE_STRIPE_PUBLIC_KEY not configured. Subscription functionality disabled.');
}

const stripePromise = stripePublicKey ? loadStripe(stripePublicKey) : null;

interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  interval: 'monthly' | 'yearly';
  features: string[];
  popular?: boolean;
  badge?: string;
}

const SubscribeForm = ({ selectedPlan }: { selectedPlan: SubscriptionPlan }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const { t, i18n } = useGenderedTranslation();
  const [isLoading, setIsLoading] = useState(false);
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsLoading(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/subscription?payment=success`,
        },
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: t('subscription.payment_failed'),
          description: error.message,
          variant: "destructive",
        });
      } else if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment successful - update user subscription status
        try {
          const response = await apiRequest("POST", "/api/payment-success", {
            paymentIntentId: paymentIntent.id
          });
          
          if (response.ok) {
            const data = await response.json();
            
            // Update query cache directly with new user data instead of invalidating
            if (data.user) {
              queryClient.setQueryData(['/api/user'], data.user);
            }
            
            toast({
              title: t('subscription.payment_successful'),
              description: t('subscription.welcome_message'),
            });
            
            // Invalidate only usage limits and subscription status, keep user data
            setTimeout(async () => {
              await queryClient.invalidateQueries({ queryKey: ['/api/usage-limits'] });
              await queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
              
              // Navigate to home page to show updated subscription status
              setLocation('/');
            }, 500);
          }
        } catch (apiError) {
          console.error('Error updating subscription:', apiError);
        }
      }
    } catch (error: any) {
      toast({
        title: t('subscription.payment_failed'),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <Card className="mb-6">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center gap-2 justify-center">
            <Crown className="h-5 w-5 text-yellow-500" />
            {selectedPlan.name}
          </CardTitle>
          <CardDescription>
            <span className="text-3xl font-bold">${selectedPlan.price}</span>
            <span className="text-muted-foreground">/{t(`subscription.${selectedPlan.interval}`)}</span>
          </CardDescription>
        </CardHeader>
      </Card>

      <form onSubmit={handleSubmit} className="space-y-6">
        <PaymentElement />
        <Button 
          type="submit" 
          className="w-full" 
          disabled={!stripe || isLoading}
          data-testid="button-submit-payment"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
              {t('subscription.processing')}
            </div>
          ) : (
            <>
              <CreditCard className="h-4 w-4 mr-2" />
              {t('subscription.subscribe_now')}
            </>
          )}
        </Button>
      </form>
    </div>
  );
};

export default function Subscription() {
  const { t, i18n } = useGenderedTranslation();
  const [selectedPlan, setSelectedPlan] = useState<SubscriptionPlan | null>(null);
  const [clientSecret, setClientSecret] = useState("");
  const [subscriptionStatus, setSubscriptionStatus] = useState<string>("");
  const [isCanceling, setIsCanceling] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const { toast } = useToast();

  // Get language-specific pricing
  const currentLang = i18n.language as SupportedLanguage;
  const pricing = getPricingForLanguage(currentLang);

  // Fetch subscription status
  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      try {
        const response = await apiRequest("GET", "/api/subscription/status");
        const data = await response.json();
        setSubscriptionStatus(data.subscriptionStatus || "inactive");
      } catch (error) {
        console.error("Error fetching subscription status:", error);
      }
    };

    fetchSubscriptionStatus();
  }, []);

  const plans: SubscriptionPlan[] = [
    {
      id: "monthly",
      name: t('subscription.monthly_plan'),
      description: t('subscription.monthly_description'),
      price: pricing.MONTHLY_PRICE,
      interval: "monthly",
      features: [
        t('subscription.feature_budget_tracking'),
        t('subscription.feature_investment_tracking'),
        t('subscription.feature_goals_management'),
        t('subscription.feature_expert_consultation'),
        t('subscription.feature_multi_language'),
        t('subscription.feature_real_time_analytics'),
      ]
    },
    {
      id: "yearly",
      name: t('subscription.yearly_plan'),
      description: t('subscription.yearly_description'),
      price: pricing.YEARLY_PRICE,
      originalPrice: pricing.ORIGINAL_YEARLY_PRICE,
      interval: "yearly",
      popular: true,
      badge: t('subscription.best_deal'),
      features: [
        t('subscription.feature_budget_tracking'),
        t('subscription.feature_investment_tracking'),
        t('subscription.feature_goals_management'),
        t('subscription.feature_expert_consultation'),
        t('subscription.feature_multi_language'),
        t('subscription.feature_real_time_analytics'),
        t('subscription.feature_priority_support'),
        t('subscription.feature_advanced_reports'),
      ]
    }
  ];

  // Handle Stripe Checkout success callback
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    const success = urlParams.get('success');
    const canceled = urlParams.get('canceled');

    // Handle successful checkout
    if (success === 'true' && sessionId) {
      const verifyCheckout = async () => {
        try {
          const response = await apiRequest("POST", "/api/verify-checkout", {
            sessionId
          });

          if (response.ok) {
            const data = await response.json();
            
            // Update query cache with new user data
            if (data.user) {
              queryClient.setQueryData(['/api/user'], data.user);
            }
            
            setSubscriptionStatus('active');
            
            toast({
              title: t('subscription.payment_successful'),
              description: t('subscription.welcome_message'),
            });
            
            // Invalidate queries to refresh data
            await queryClient.invalidateQueries({ queryKey: ['/api/usage-limits'] });
            await queryClient.invalidateQueries({ queryKey: ['/api/subscription/status'] });
          }
        } catch (error) {
          console.error('Error verifying checkout:', error);
          toast({
            title: t('subscription.payment_failed'),
            description: "Could not verify payment",
            variant: "destructive",
          });
        }
        
        // Clean up URL
        window.history.replaceState({}, '', window.location.pathname);
      };
      
      verifyCheckout();
    }

    // Handle canceled checkout
    if (canceled === 'true') {
      toast({
        title: t('subscription.payment_canceled'),
        description: t('subscription.payment_canceled_description'),
        variant: "destructive",
      });
      
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [t, toast]);

  const handleValidateCoupon = async () => {
    if (!couponCode.trim()) return;
    
    setCouponLoading(true);
    try {
      const response = await apiRequest("POST", "/api/validate-coupon", {
        code: couponCode.trim().toUpperCase()
      });

      if (response.ok) {
        const couponData = await response.json();
        setAppliedCoupon(couponData);
        toast({
          title: t('subscription.coupon_applied_success'),
          description: couponData.description,
        });
      }
    } catch (error: any) {
      toast({
        title: t('subscription.invalid_coupon_code'),
        description: error.message || t('subscription.coupon_invalid_expired'),
        variant: "destructive",
      });
    } finally {
      setCouponLoading(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast({
        title: t('subscription.fill_all_fields'),
        variant: "destructive",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast({
        title: t('subscription.passwords_dont_match'),
        variant: "destructive",
      });
      return;
    }

    if (newPassword.length < 8) {
      toast({
        title: t('subscription.password_too_short'),
        variant: "destructive",
      });
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await apiRequest("POST", "/api/change-password", {
        currentPassword,
        newPassword,
      });

      if (response.ok) {
        toast({
          title: t('subscription.password_changed_success'),
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch (error: any) {
      toast({
        title: t('subscription.password_change_failed'),
        description: error.message || t('subscription.check_current_password'),
        variant: "destructive",
      });
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handlePlanSelect = async (plan: SubscriptionPlan) => {
    if (!stripePromise) {
      toast({
        title: t('subscription.error_title'),
        description: "Payment system not configured",
        variant: "destructive",
      });
      return;
    }

    setSelectedPlan(plan);
    
    try {
      const response = await apiRequest("POST", "/api/create-subscription", { 
        planId: plan.id,
        interval: plan.interval,
        couponCode: appliedCoupon?.code || null
      });
      const data = await response.json();
      
      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        toast({
          title: t('subscription.redirecting_to_payment'),
          description: t('subscription.redirect_description'),
        });
        window.location.href = data.checkoutUrl;
      } else {
        toast({
          title: t('subscription.error_title'),
          description: data.message || "Could not create checkout session",
          variant: "destructive",
        });
        setSelectedPlan(null);
      }
    } catch (error: any) {
      toast({
        title: t('subscription.error_title'),
        description: error.message || t('subscription.error_message'),
        variant: "destructive",
      });
      setSelectedPlan(null);
    }
  };

  const handleCancelSubscription = async () => {
    setIsCanceling(true);
    try {
      const response = await apiRequest("POST", "/api/cancel-subscription");
      const data = await response.json();
      
      setSubscriptionStatus('canceled');
      toast({
        title: t('subscription.cancel_success_title'),
        description: t('subscription.cancel_success_message'),
      });
    } catch (error: any) {
      toast({
        title: t('subscription.error_title'),
        description: error.message || t('subscription.error_message'),
        variant: "destructive",
      });
    } finally {
      setIsCanceling(false);
    }
  };

  if (selectedPlan && clientSecret) {
    return (
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="text-subscription-title">
            {t('subscription.complete_subscription')}
          </h1>
          <p className="text-muted-foreground">
            {t('subscription.secure_payment_description')}
          </p>
        </div>
        
        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <SubscribeForm selectedPlan={selectedPlan} />
        </Elements>

        <div className="text-center mt-6">
          <Button 
            variant="outline" 
            onClick={() => {
              setSelectedPlan(null);
              setClientSecret("");
            }}
            data-testid="button-back-to-plans"
          >
            {t('subscription.back_to_plans')}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container max-w-6xl mx-auto py-8 px-4">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4" data-testid="text-page-title">
          {t('subscription.choose_your_plan')}
        </h1>
        <p className="text-xl text-muted-foreground mb-2">
          {t('subscription.unlock_full_potential')}
        </p>
        <p className="text-muted-foreground">
          {t('subscription.cancel_anytime')}
        </p>
      </div>

      {/* Active Subscription Section */}
      {subscriptionStatus === 'active' && (
        <Card className="mb-8 max-w-2xl mx-auto border-green-500/20 bg-green-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-600">
              <Crown className="h-5 w-5" />
              {t('subscription.active_subscription_title')}
            </CardTitle>
            <CardDescription>
              {t('subscription.active_subscription_description')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button 
                  variant="destructive" 
                  className="w-full sm:w-auto"
                  disabled={isCanceling}
                  data-testid="button-cancel-subscription"
                >
                  {isCanceling ? (
                    <div className="flex items-center gap-2">
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      {t('subscription.canceling')}
                    </div>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      {t('subscription.cancel_subscription')}
                    </>
                  )}
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>{t('subscription.cancel_confirm_title')}</AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('subscription.cancel_confirm_description')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-cancel-dialog-close">
                    {t('subscription.keep_subscription')}
                  </AlertDialogCancel>
                  <AlertDialogAction 
                    onClick={handleCancelSubscription}
                    className="bg-destructive hover:bg-destructive/90"
                    data-testid="button-confirm-cancel"
                  >
                    {t('subscription.yes_cancel')}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </CardContent>
        </Card>
      )}

      {/* Coupon Section */}
      <Card className="mb-8 max-w-2xl mx-auto bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20 border-yellow-200 dark:border-yellow-800">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Tag className="w-5 h-5 text-amber-600" />
            <h3 className="text-lg font-semibold text-amber-800 dark:text-amber-200">
              {t('subscription.have_coupon_code')}
            </h3>
          </div>
          
          {appliedCoupon ? (
            <div className="bg-green-100 dark:bg-green-900/20 border border-green-300 dark:border-green-700 rounded-lg p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold text-green-800 dark:text-green-200">
                  ✅ {t('subscription.coupon_applied_successfully', { code: appliedCoupon.code })}
                </p>
                <p className="text-sm text-green-600 dark:text-green-300">
                  {appliedCoupon.description}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setAppliedCoupon(null);
                  setCouponCode("");
                }}
                className="text-green-700 hover:text-green-800 dark:text-green-300 dark:hover:text-green-200"
                data-testid="button-remove-coupon"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder={t('subscription.enter_coupon_code')}
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleValidateCoupon()}
                data-testid="input-coupon-code"
              />
              <Button
                onClick={handleValidateCoupon}
                disabled={!couponCode.trim() || couponLoading}
                variant="outline"
                className="bg-amber-500 hover:bg-amber-600 text-white border-amber-500 hover:border-amber-600 shrink-0"
                data-testid="button-apply-coupon"
              >
                {couponLoading ? t('subscription.checking_coupon') : t('subscription.apply_coupon')}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Password Change Section */}
      <Card className="max-w-4xl mx-auto mb-8 border-2">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-5 w-5 text-primary" />
            <h3 className="text-lg font-semibold">
              {t('subscription.change_password')}
            </h3>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">{t('subscription.current_password')}</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={t('subscription.enter_current_password')}
                  className="pe-10"
                  data-testid="input-current-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  data-testid="button-toggle-current-password"
                >
                  {showCurrentPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password">{t('subscription.new_password')}</Label>
              <div className="relative">
                <Input
                  id="new-password"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={t('subscription.enter_new_password')}
                  className="pe-10"
                  data-testid="input-new-password"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute end-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  data-testid="button-toggle-new-password"
                >
                  {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password">{t('subscription.confirm_new_password')}</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={t('subscription.confirm_new_password_placeholder')}
                data-testid="input-confirm-password"
              />
            </div>

            <Button
              onClick={handleChangePassword}
              disabled={isChangingPassword || !currentPassword || !newPassword || !confirmPassword}
              className="w-full sm:w-auto"
              data-testid="button-change-password"
            >
              {isChangingPassword ? t('subscription.changing_password') : t('subscription.change_password_button')}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
        {plans.map((plan) => (
          <Card key={plan.id} className={`relative ${plan.popular ? 'border-primary shadow-lg' : ''}`}>
            {(plan.popular || plan.badge) && (
              <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-primary">
                {plan.badge || t('subscription.most_popular')}
              </Badge>
            )}
            <CardHeader className="text-center">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <div className="flex items-center justify-center gap-2">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  {plan.originalPrice && plan.originalPrice > plan.price && (
                    <span className="text-lg text-muted-foreground line-through">${plan.originalPrice}</span>
                  )}
                </div>
                <span className="text-muted-foreground">
                  /{t(`subscription.${plan.interval}`)}
                </span>
              </div>
              {plan.interval === 'yearly' && (
                <p className="text-sm text-green-600 font-medium">
                  {t('subscription.save_money')}
                </p>
              )}
            </CardHeader>
            <CardContent>
              <Separator className="mb-6" />
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
              <Button 
                onClick={() => handlePlanSelect(plan)}
                className="w-full"
                variant={plan.popular ? "default" : "outline"}
                data-testid={`button-select-${plan.id}`}
              >
                {t('subscription.get_started')}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="text-center mt-12 max-w-2xl mx-auto">
        <h3 className="text-lg font-semibold mb-4">
          {t('subscription.why_choose_smartbudget')}
        </h3>
        <div className="grid md:grid-cols-3 gap-6 text-sm text-muted-foreground">
          <div>
            <h4 className="font-medium text-foreground mb-2">
              {t('subscription.secure_title')}
            </h4>
            <p>{t('subscription.secure_description')}</p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-2">
              {t('subscription.expert_title')}
            </h4>
            <p>{t('subscription.expert_description')}</p>
          </div>
          <div>
            <h4 className="font-medium text-foreground mb-2">
              {t('subscription.multilingual_title')}
            </h4>
            <p>{t('subscription.multilingual_description')}</p>
          </div>
        </div>
      </div>
    </div>
  );
}