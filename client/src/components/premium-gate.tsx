import { useState } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Crown, Check, CreditCard, X, Gift } from "lucide-react";
import { Link } from "wouter";
import { PRICING_BY_LANG } from "@/data/pricing";
import { formatCurrency } from "@/utils/currency";
import { useToast } from "@/hooks/use-toast";

interface PremiumGateProps {
  isBlocked: boolean;
  currentCount: number;
  limit: number;
  featureName: string;
  onClose?: () => void;
  children?: React.ReactNode;
}

export function PremiumGate({ 
  isBlocked, 
  currentCount, 
  limit, 
  featureName, 
  onClose,
  children 
}: PremiumGateProps) {
  const { t, i18n } = useGenderedTranslation();
  const [showUpgradeModal, setShowUpgradeModal] = useState(isBlocked);
  const { toast } = useToast();
  
  // Get pricing based on current language
  const currentLang = (i18n.language as 'he' | 'en' | 'ru') || 'he';
  const pricing = PRICING_BY_LANG[currentLang];

  const closeModal = () => {
    setShowUpgradeModal(false);
    onClose?.();
  };

  const handleApplyFreemonth = () => {
    // Navigate to subscription page with coupon pre-filled
    window.location.href = '/subscription?coupon=FREEMONTH';
    
    toast({
      title: t('subscription.coupon_applied_successfully', { code: 'FREEMONTH' }),
      description: t('subscription.promo_hint_desc'),
    });
  };

  if (!isBlocked) {
    return <>{children}</>;
  }

  return (
    <>
      {children}
      <Dialog open={showUpgradeModal} onOpenChange={closeModal}>
        <DialogContent className="max-w-2xl bg-white dark:bg-gray-900 backdrop-blur-md border-4 border-gray-300 dark:border-gray-600 shadow-2xl" data-testid="modal-premium-upgrade">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-6 h-6 text-yellow-500" />
                <DialogTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                  {t('premium_gate.upgrade_required')}
                </DialogTitle>
              </div>
              <Button 
                variant="ghost" 
                size="icon"
                onClick={closeModal}
                data-testid="button-close-premium-modal"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
            <DialogDescription className="text-lg text-gray-700 dark:text-gray-200 font-semibold">
              {t('premium_gate.limit_reached', { 
                feature: featureName, 
                current: currentCount, 
                limit 
              })}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6">
            {/* Current Plan Status */}
            <Card className="bg-white dark:bg-gray-800 border-4 border-gray-400 dark:border-gray-500 shadow-xl">
              <CardContent className="p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">{t('premium_gate.current_plan')}</h3>
                    <p className="text-sm text-gray-700 dark:text-gray-300 font-medium">
                      {t('premium_gate.free_plan_description')}
                    </p>
                  </div>
                  <Badge variant="secondary">{t('premium_gate.free')}</Badge>
                </div>
                <div className="mt-3">
                  <div className="flex justify-between text-sm mb-1 font-semibold">
                    <span className="text-gray-900 dark:text-white">{featureName}</span>
                    <span className="text-gray-900 dark:text-white">{currentCount}/{limit}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 dark:bg-gray-700">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: `${Math.min((currentCount / limit) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Premium Benefits */}
            <div className="grid md:grid-cols-2 gap-4">
              <Card className="bg-blue-50 dark:bg-blue-900/50 border-4 border-blue-500 dark:border-blue-400 shadow-xl">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <CreditCard className="w-5 h-5 text-blue-600" />
                    <h4 className="font-bold text-blue-900 dark:text-blue-200">
                      {t('premium_gate.monthly_plan')}
                    </h4>
                    <Badge className="bg-green-100 text-green-800 border-green-300">
                      {t('premium_gate.first_month_free')}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{t('premium_gate.unlimited_entries')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{t('premium_gate.expert_support')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium text-gray-800 dark:text-gray-200">{t('premium_gate.advanced_analytics')}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-blue-800 dark:text-blue-300">
                        {formatCurrency(pricing.MONTHLY_PRICE, currentLang)}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        {formatCurrency(pricing.MONTHLY_PRICE * 2, currentLang)}
                      </span>
                      <span className="text-xs">{t('premium_gate.per_month')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 dark:bg-purple-900/50 border-4 border-purple-500 dark:border-purple-400 shadow-xl">
                <CardContent className="p-4 relative">
                  <Badge className="absolute top-2 right-2 bg-purple-100 text-purple-800 border-purple-300">
                    {t('premium_gate.best_value')}
                  </Badge>
                  <div className="flex items-center gap-2 mb-3">
                    <Crown className="w-5 h-5 text-purple-600" />
                    <h4 className="font-bold text-purple-900 dark:text-purple-200">
                      {t('premium_gate.yearly_plan')}
                    </h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{t('premium_gate.all_monthly_features')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{t('premium_gate.priority_support')}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600" />
                      <span className="text-sm">{t('premium_gate.save_50_percent')}</span>
                    </div>
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-purple-800 dark:text-purple-300">
                        {formatCurrency(pricing.YEARLY_PRICE, currentLang)}
                      </span>
                      <span className="text-sm text-muted-foreground line-through">
                        {formatCurrency(pricing.ORIGINAL_YEARLY_PRICE, currentLang)}
                      </span>
                      <span className="text-xs">{t('premium_gate.per_year')}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* FREEMONTH Promotion Card */}
            <Card className="bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/30 dark:to-pink-900/30 border-2 border-purple-300 dark:border-purple-600">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="bg-white dark:bg-gray-800 p-2 rounded-lg">
                      <Gift className="w-5 h-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-purple-900 dark:text-purple-200 mb-1">
                        {t('subscription.promo_hint_title')}
                      </h4>
                      <p className="text-sm text-purple-800 dark:text-purple-300">
                        {t('subscription.promo_hint_desc')}
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={handleApplyFreemonth}
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white shrink-0"
                    data-testid="button-apply-freemonth-promo"
                  >
                    {t('subscription.use_code')}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <Link href="/subscription" className="flex-1">
                <Button 
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700" 
                  size="lg"
                  data-testid="button-upgrade-premium"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  {t('premium_gate.upgrade_now')}
                </Button>
              </Link>
              <Button 
                variant="secondary" 
                size="lg" 
                onClick={closeModal}
                className="bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600 hover:bg-gray-200 dark:hover:bg-gray-700"
                data-testid="button-continue-later"
              >
                {t('premium_gate.continue_later')}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

// Hook to check premium limits
export function usePremiumLimits() {
  // For now, return mock premium status
  // In real app, this would check user subscription from server
  const isPremium = false;
  
  const limits = {
    transactions: 10,
    savingsGoals: 3,
    investments: 2,
    goals: 5,
  };

  const checkLimit = (feature: keyof typeof limits, currentCount: number) => {
    if (isPremium) return { canAdd: true, isBlocked: false };
    
    return {
      canAdd: currentCount < limits[feature],
      isBlocked: currentCount >= limits[feature],
      currentCount,
      limit: limits[feature]
    };
  };

  return { isPremium, limits, checkLimit };
}