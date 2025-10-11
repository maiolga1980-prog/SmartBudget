import { useState } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, X, Star, Sparkles, Crown, Zap, Tag, CreditCard, Shield } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { PRICING_BY_LANG } from "@/data/pricing";
import { formatCurrency, getPricingForLanguage, type SupportedLanguage } from "@/utils/currency";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  featureName?: string;
}

export function UpgradeModal({ open, onOpenChange, featureName }: UpgradeModalProps) {
  const { t, i18n } = useGenderedTranslation();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedInterval, setSelectedInterval] = useState<"monthly" | "yearly">("yearly");
  const [isLoading, setIsLoading] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const lang = (i18n.language || 'he') as SupportedLanguage;
  const pricing = getPricingForLanguage(lang) || {
    MONTHLY_PRICE: 35,
    YEARLY_PRICE: 350,
    ORIGINAL_YEARLY_PRICE: 700,
    DISCOUNT_PERCENT: 50,
    YEARLY_SAVINGS: 350
  };
  
  const plans = [
    {
      id: "monthly",
      name: t('subscription.monthly_plan'),
      price: pricing.MONTHLY_PRICE,
      originalPrice: null,
      interval: "month",
      popular: false,
      icon: Zap,
      description: t('subscription.monthly_description'),
      badge: t('subscription.first_month_free_badge'),
      freeTrial: true,
      features: [
        t('subscription.feature_budget_tracking'),
        t('subscription.feature_investment_tracking'),
        t('subscription.feature_goals_management'),
        t('subscription.feature_expert_consultation'),
        t('subscription.feature_multi_language'),
        t('subscription.feature_real_time_analytics'),
        t('premium_gate.expert_support'),
        t('premium_gate.advanced_analytics')
      ]
    },
    {
      id: "yearly",
      name: t('subscription.yearly_plan'),
      price: pricing.YEARLY_PRICE,
      originalPrice: pricing.ORIGINAL_YEARLY_PRICE,
      interval: "year", 
      popular: true,
      icon: Crown,
      description: t('subscription.yearly_description'),
      badge: t('subscription.best_deal'),
      savings: formatCurrency(pricing.YEARLY_SAVINGS, lang),
      savingsPercent: `${pricing.DISCOUNT_PERCENT}%`,
      highlight: true,
      features: [
        t('subscription.feature_unlimited_limits'),
        t('subscription.feature_all_powerful'), 
        t('subscription.feature_dedicated_support')
      ]
    }
  ];

  const currentPlan = plans.find(p => p.id === selectedInterval) || plans[1];

  // Calculate final price with coupon
  const calculateFinalPrice = (): number => {
    let finalPrice: number = currentPlan.price;
    if (appliedCoupon) {
      if (appliedCoupon.type === 'free_month' && selectedInterval === 'monthly') {
        finalPrice = 0; // First month free
      } else if (appliedCoupon.type === 'percentage') {
        finalPrice = finalPrice * (1 - appliedCoupon.discount / 100);
      } else if (appliedCoupon.type === 'fixed') {
        finalPrice = Math.max(0, finalPrice - appliedCoupon.discount);
      }
    }
    return finalPrice;
  };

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

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/create-subscription", {
        planId: selectedInterval,
        interval: currentPlan.interval === "month" ? "monthly" : "yearly",
        couponCode: appliedCoupon?.code || null
      });

      if (response.ok) {
        const data = await response.json();
        
        // Close modal and redirect to subscription page with client secret
        onOpenChange(false);
        
        // Navigate to subscription page with plan details
        const searchParams = new URLSearchParams({
          planId: selectedInterval,
          interval: currentPlan.interval === "month" ? "monthly" : "yearly",
          clientSecret: data.clientSecret || '',
          amount: data.amount?.toString() || currentPlan.price.toString()
        });
        
        setLocation(`/subscription?${searchParams.toString()}`);
        
        toast({
          title: t('subscription.redirecting_to_payment'),
          description: t('subscription.redirect_description'),
        });
      }
    } catch (error: any) {
      toast({
        title: "אופס! משהו השתבש",
        description: error.message || "נסה/י שוב מאוחר יותר",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white via-blue-50 to-indigo-100 dark:from-background dark:via-background dark:to-background border-2 border-blue-200 dark:border-border">
        <DialogHeader className="text-center space-y-4 pb-6">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-50"></div>
              <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 rounded-full p-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
          
          <DialogTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t('upgrade.upgrade_to_premium')}
          </DialogTitle>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {t('subscription.unlock_full_potential')}
          </p>

          {featureName && (
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-950 dark:to-orange-950 text-amber-800 dark:text-amber-200 px-4 py-2 rounded-full text-sm font-medium border border-amber-300 dark:border-amber-800">
              <Star className="w-4 h-4" />
              Want to access {featureName}? {t('premium_gate.upgrade_now')}!
            </div>
          )}
        </DialogHeader>

        <div className="space-y-8">
          {/* Plan Selection Tabs */}
          <div className="flex justify-center">
            <Tabs value={selectedInterval} onValueChange={(value) => setSelectedInterval(value as "monthly" | "yearly")} className="w-full max-w-md">
              <TabsList className="grid w-full grid-cols-2 h-14 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                <TabsTrigger 
                  value="monthly" 
                  className="text-base font-medium py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
                  data-testid="tab-monthly"
                >
                  {t('subscription.monthly_plan')}
                </TabsTrigger>
                <TabsTrigger 
                  value="yearly" 
                  className="text-base font-medium py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm relative"
                  data-testid="tab-yearly"
                >
                  {t('subscription.yearly_plan')}
                  <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2">
                    חיסכון {currentPlan.savingsPercent}
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Selected Plan Display */}
          <div className="flex justify-center">
            <Card className={`w-full max-w-lg relative transition-all duration-300 shadow-2xl ${
              currentPlan.popular 
                ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-300 ring-2 ring-blue-500' 
                : 'bg-white dark:bg-card border-gray-200'
            }`}>
              {currentPlan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm px-4 py-1 shadow-lg">
                  <Crown className="w-4 h-4 mr-1" />
                  {currentPlan.badge}
                </Badge>
              )}
              
              <CardHeader className="text-center pb-4 relative">
                <div className="flex justify-center mb-4">
                  <div className={`p-3 rounded-full ${currentPlan.popular ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-100 dark:bg-gray-800'}`}>
                    <currentPlan.icon className={`w-8 h-8 ${currentPlan.popular ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} />
                  </div>
                </div>
                
                <CardTitle className="text-3xl font-bold">{currentPlan.name}</CardTitle>
                <p className="text-muted-foreground">{currentPlan.description}</p>
                
                <div className="space-y-3 mt-6">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-5xl font-bold text-blue-600">${currentPlan.price}</span>
                    {currentPlan.originalPrice && (
                      <span className="text-2xl text-muted-foreground line-through">${currentPlan.originalPrice}</span>
                    )}
                  </div>
                  <div className="text-lg text-muted-foreground">
                    /{currentPlan.interval === "month" ? t('subscription.monthly') : t('subscription.yearly')}
                  </div>
                  {currentPlan.savings && (
                    <div className="bg-green-500 text-white px-4 py-2 rounded-full text-base font-bold inline-block flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      {t('subscription.savings_amount', { amount: currentPlan.savings, percent: currentPlan.savingsPercent })}
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {currentPlan.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-base leading-relaxed">{feature}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Separator className="my-6" />

          {/* Coupon Section */}
          <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-950/20 dark:to-amber-950/20 border-yellow-200 dark:border-yellow-800">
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
                      {t('subscription.coupon_applied_successfully', { code: appliedCoupon.code })}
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
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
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
                  
                  {/* Promo hint for FREEMONTH */}
                  <div className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-2 border-purple-300 dark:border-purple-700 rounded-lg p-3 flex items-center gap-3">
                    <div className="flex-shrink-0 w-10 h-10 bg-purple-500 dark:bg-purple-600 rounded-full flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <p className="font-bold text-purple-800 dark:text-purple-200 text-sm">
                        {t('subscription.promo_hint_title')}
                      </p>
                      <p className="text-purple-600 dark:text-purple-300 text-xs">
                        {t('subscription.promo_hint_desc')}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={async () => {
                        setCouponCode('FREEMONTH');
                        setCouponLoading(true);
                        try {
                          const response: any = await apiRequest("POST", "/api/validate-coupon", {
                            code: 'FREEMONTH'
                          });
                          
                          if (response && response.code) {
                            setAppliedCoupon(response);
                            toast({
                              title: t('subscription.coupon_applied_successfully', { code: response.code }),
                              description: response.description,
                            });
                          }
                        } catch (error: any) {
                          toast({
                            title: t('subscription.invalid_coupon'),
                            description: error.message,
                            variant: "destructive",
                          });
                        } finally {
                          setCouponLoading(false);
                        }
                      }}
                      className="bg-purple-500 hover:bg-purple-600 text-white border-purple-500 hover:border-purple-600 font-bold"
                    >
                      {t('subscription.use_code')}
                    </Button>
                  </div>
                </div>
              )}
              
            </CardContent>
          </Card>

          <Separator className="my-8" />

          {/* Payment Summary */}
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
                <Sparkles className="w-5 h-5" />
                {t('subscription.order_summary')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium">{currentPlan.name}</span>
                <div className="flex items-center gap-2">
                  {currentPlan.originalPrice && (
                    <span className="text-muted-foreground line-through">${currentPlan.originalPrice}</span>
                  )}
                  {appliedCoupon && calculateFinalPrice() !== currentPlan.price ? (
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground line-through">${currentPlan.price}</span>
                      <span className="font-bold text-2xl text-green-600">${calculateFinalPrice()}</span>
                    </div>
                  ) : (
                    <span className="font-bold text-2xl text-green-600">${currentPlan.price}</span>
                  )}
                </div>
              </div>
              
              {appliedCoupon && (
                <div className="text-center bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/20 dark:to-emerald-900/20 p-4 rounded-lg border-2 border-green-300 dark:border-green-700">
                  <p className="text-green-700 dark:text-green-200 font-bold text-lg flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    {t('subscription.coupon_applied', { code: appliedCoupon.code })} - {appliedCoupon.description}
                  </p>
                  {calculateFinalPrice() === 0 && (
                    <p className="text-green-600 dark:text-green-300 text-sm mt-1">
                      {t('subscription.first_month_free')}
                    </p>
                  )}
                </div>
              )}
              
              {currentPlan.savings && !appliedCoupon && (
                <div className="text-center bg-white dark:bg-card p-3 rounded-lg border-2 border-green-200 dark:border-green-800">
                  <p className="text-green-600 font-bold text-lg flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5" />
                    {t('subscription.yearly_savings', { amount: currentPlan.savings })}
                  </p>
                </div>
              )}
              
              <Button 
                onClick={handleUpgrade} 
                disabled={isLoading}
                className="w-full h-14 text-lg font-bold bg-blue-600 hover:bg-blue-700 text-white shadow-lg"
                data-testid="button-upgrade-now"
              >
                {isLoading ? t('subscription.processing') : t('premium_gate.upgrade_now')}
              </Button>
              
              <div className="text-center text-sm text-muted-foreground">
                <p>{t('upgrade.payment_secure')} | {t('subscription.cancel_anytime')}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center pt-4">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-close-modal"
          >
            {t('premium_gate.continue_later')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}