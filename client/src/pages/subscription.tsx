import { useState, useEffect } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, Crown, CreditCard, AlertTriangle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PRICING_BY_LANG, CURRENCY_BY_LANG, type SupportedLanguage } from "@/data/pricing";
import { formatCurrency, getPricingForLanguage } from "@/utils/currency";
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
          await apiRequest("POST", "/api/payment-success", {
            paymentIntentId: paymentIntent.id
          });
          
          toast({
            title: t('subscription.payment_successful'),
            description: t('subscription.welcome_message'),
          });
          
          // Reload page to show active subscription
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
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

  // Check URL params for pre-selected plan and client secret
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const planId = urlParams.get('planId');
    const interval = urlParams.get('interval');
    const urlClientSecret = urlParams.get('clientSecret');
    const amount = urlParams.get('amount');

    if (planId && interval && urlClientSecret) {
      // Find the matching plan or create one from URL params
      let plan = plans.find(p => p.id === planId);
      
      if (!plan && amount) {
        // Create plan object from URL params if not found in predefined plans
        plan = {
          id: planId,
          name: interval === 'monthly' ? t('subscription.monthly_plan') : t('subscription.yearly_plan'),
          description: interval === 'monthly' ? t('subscription.monthly_description') : t('subscription.yearly_description'),
          price: parseFloat(amount) / 100, // Convert from cents
          interval: interval as 'monthly' | 'yearly',
          features: [
            t('subscription.feature_budget_tracking'),
            t('subscription.feature_investment_tracking'),
            t('subscription.feature_goals_management'),
            t('subscription.feature_expert_consultation'),
            t('subscription.feature_multi_language'),
            t('subscription.feature_real_time_analytics'),
          ]
        };
      }
      
      if (plan) {
        setSelectedPlan(plan);
        setClientSecret(urlClientSecret);
        
        // Clean up URL
        const newUrl = window.location.pathname;
        window.history.replaceState({}, '', newUrl);
      }
    }
  }, [t, plans]);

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
        interval: plan.interval
      });
      const data = await response.json();
      
      if (data.clientSecret) {
        setClientSecret(data.clientSecret);
      } else {
        // Handle development mode response
        toast({
          title: t('subscription.error_title'),
          description: data.message || "Subscription system under development",
          variant: "destructive",
        });
      }
    } catch (error: any) {
      toast({
        title: t('subscription.error_title'),
        description: error.message || t('subscription.error_message'),
        variant: "destructive",
      });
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