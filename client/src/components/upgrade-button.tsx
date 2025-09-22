import { useState } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Button } from "@/components/ui/button";
import { Crown, Sparkles } from "lucide-react";
import { UpgradeModal } from "@/components/upgrade-modal";
import { useUsageLimits } from "@/hooks/use-usage-limits";
import { getPricingForLanguage, formatCurrency, type SupportedLanguage } from "@/utils/currency";

interface UpgradeButtonProps {
  variant?: "default" | "secondary" | "outline" | "ghost" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
  showIcon?: boolean;
  showSparkles?: boolean;
  text?: string;
  compact?: boolean;
}

export function UpgradeButton({ 
  variant = "default",
  size = "default", 
  className = "",
  showIcon = true,
  showSparkles = true,
  text,
  compact = false
}: UpgradeButtonProps) {
  const { t } = useGenderedTranslation();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const { data: limits } = useUsageLimits();

  // Don't show for premium users
  if (limits?.isPremium) {
    return null;
  }

  const buttonText = text || (compact ? t('upgrade.upgrade') : t('upgrade.upgrade_to_premium'));

  return (
    <>
      <Button
        onClick={() => setShowUpgradeModal(true)}
        variant={variant}
        size={size}
        className={`${variant === "default" ? "bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 text-white font-bold shadow-lg transition-all duration-300 transform hover:scale-105" : ""} ${className}`}
        data-testid="button-upgrade-premium"
      >
        {showIcon && <Crown className="w-4 h-4 mr-2" />}
        <span>{buttonText}</span>
        {showSparkles && <Sparkles className="w-4 h-4 ml-2" />}
      </Button>
      
      <UpgradeModal 
        open={showUpgradeModal} 
        onOpenChange={setShowUpgradeModal} 
      />
    </>
  );
}

// Compact version for headers and toolbars
export function CompactUpgradeButton(props: Omit<UpgradeButtonProps, 'compact'>) {
  const { t, i18n } = useGenderedTranslation();
  const lang = i18n.language as SupportedLanguage;
  const pricing = getPricingForLanguage(lang);
  const price = formatCurrency(pricing.YEARLY_PRICE, lang);
  
  return (
    <UpgradeButton 
      {...props} 
      compact={true}
      size="sm"
      showSparkles={true}
      text={t('subscription.yearly_subscription', { price })}
      className="shadow-md hover:shadow-lg"
    />
  );
}

// Mini version for inline usage
export function MiniUpgradeButton(props: Omit<UpgradeButtonProps, 'compact' | 'size'>) {
  const { t } = useGenderedTranslation();
  
  return (
    <UpgradeButton 
      {...props} 
      compact={true}
      size="sm"
      variant="outline"
      showSparkles={false}
      text={t('upgrade.upgrade')}
      className="h-6 px-2 text-xs"
    />
  );
}