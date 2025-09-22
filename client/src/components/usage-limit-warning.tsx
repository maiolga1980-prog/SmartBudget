import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Crown, AlertTriangle } from "lucide-react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useFeatureLimit } from "@/hooks/use-usage-limits";
import { Link } from "wouter";

interface UsageLimitWarningProps {
  feature: 'transactions' | 'savingsGoals' | 'goals' | 'calculator';
  showProgress?: boolean;
}

export function UsageLimitWarning({ feature, showProgress = true }: UsageLimitWarningProps) {
  const { t } = useGenderedTranslation();
  const { canUse, usage, limit, remaining, isPremium } = useFeatureLimit(feature);

  // Don't show anything for premium users or when there are no limits
  if (isPremium || limit === -1) return null;

  const progressPercentage = limit > 0 ? (usage / limit) * 100 : 0;
  const isCloseToLimit = remaining <= 2 && remaining > 0;
  const hasReachedLimit = !canUse;

  if (!isCloseToLimit && !hasReachedLimit) return null;

  return (
    <Alert className={`mb-4 ${hasReachedLimit ? 'border-destructive bg-destructive/5' : 'border-warning bg-warning/5'}`} data-testid={`usage-warning-${feature}`}>
      <div className="flex items-start gap-3">
        <div className="mt-0.5">
          {hasReachedLimit ? (
            <AlertTriangle className="h-5 w-5 text-destructive" />
          ) : (
            <Crown className="h-5 w-5 text-warning" />
          )}
        </div>
        
        <div className="flex-1 space-y-2">
          <AlertTitle className={hasReachedLimit ? 'text-destructive' : 'text-warning'}>
            {hasReachedLimit 
              ? t('premium_gate.limit_warnings.reached_limit', { feature: t(`premium_gate.features.${feature}`) })
              : t('premium_gate.limit_warnings.close_to_limit', { 
                  remaining: remaining.toString(),
                  feature: t(`premium_gate.features.${feature}`)
                })
            }
          </AlertTitle>
          
          <AlertDescription className="space-y-3">
            {showProgress && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>
                    {t('premium_gate.usage_counter.used', { current: usage, limit })}
                  </span>
                  <span>
                    {remaining > 0 
                      ? t('premium_gate.usage_counter.remaining', { remaining })
                      : t('premium_gate.limit_warnings.reached_limit', { feature: '' })
                    }
                  </span>
                </div>
                <Progress 
                  value={Math.min(progressPercentage, 100)} 
                  className="h-2"
                />
              </div>
            )}
            
            <div className="flex items-center justify-between">
              <span className="text-sm">
                {hasReachedLimit 
                  ? t('premium_gate.limit_warnings.upgrade_to_continue')
                  : t('premium_gate.limit_warnings.remaining_uses', { remaining })
                }
              </span>
              <Button 
                size="sm" 
                variant={hasReachedLimit ? "default" : "outline"}
                asChild
                data-testid={`button-upgrade-${feature}`}
              >
                <Link href="/subscription">
                  <Crown className="w-4 h-4 mr-2" />
                  {t('premium_gate.upgrade_now')}
                </Link>
              </Button>
            </div>
          </AlertDescription>
        </div>
      </div>
    </Alert>
  );
}

// Hook to check if user can perform an action
export function useCanCreateFeature(feature: 'transactions' | 'savingsGoals' | 'goals' | 'calculator') {
  const { canUse, remaining, isPremium } = useFeatureLimit(feature);
  
  return {
    canCreate: canUse,
    remaining,
    isPremium,
    shouldShowUpgrade: !canUse
  };
}