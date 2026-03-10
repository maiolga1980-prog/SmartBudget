import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  PieChart,
  ArrowUpDown,
  PiggyBank,
  Target,
  Calculator,
  CreditCard,
  Crown,
  Sparkles,
  Users,
  Receipt
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUsageLimits } from "@/hooks/use-usage-limits";
import { useAuth } from "@/hooks/use-auth";
import { useState } from "react";
import { UpgradeModal } from "@/components/upgrade-modal";
import { FeedbackDialog } from "@/components/feedback-dialog";

export function AppSidebar() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const { data: limits } = useUsageLimits();
  const { user } = useAuth();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const isPremium = limits?.isPremium || false;
  const isOnTrial = limits?.isOnTrial || false;
  const isAdmin = user?.isAdmin === 1;
  
  // Calculate days left in trial
  const daysLeft = limits?.trialEndDate 
    ? Math.max(0, Math.ceil((new Date(limits.trialEndDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)))
    : 0;
  

  const items = [
    {
      title: t('tabs.dashboard'),
      url: "/dashboard",
      icon: PieChart,
    },
    {
      title: t('tabs.income_expenses'),
      url: "/income-expenses",
      icon: ArrowUpDown,
    },
    {
      title: t('tabs.savings'),
      url: "/savings",
      icon: PiggyBank,
    },
    {
      title: t('tabs.goals_wishlist'),
      url: "/goals",
      icon: Target,
    },
    {
      title: t('tabs.calculator'),
      url: "/calculator",
      icon: Calculator,
    },
    {
      title: t('tabs.invoices'),
      url: "/invoices",
      icon: Receipt,
    },
    {
      title: t('tabs.subscription'),
      url: "/subscription",
      icon: CreditCard,
    },
  ];

  // Add admin item only if user is admin
  if (isAdmin) {
    items.push({
      title: t('tabs.admin'),
      url: "/admin",
      icon: Users,
    });
  }

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarContent>
        {/* Trial Period Info or Upgrade Button */}
        {!isPremium && isOnTrial ? (
          <SidebarGroup>
            <SidebarGroupContent className="p-2">
              <div className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white p-3 rounded-lg shadow-lg" data-testid="trial-info-badge">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {t('upgrade.trial_active')}
                  </span>
                  <Crown className="w-4 h-4" />
                </div>
                <div className="text-sm font-bold">
                  {daysLeft === 0 ? t('upgrade.trial_ends_today') : t('upgrade.trial_days_left', { days: daysLeft })}
                </div>
              </div>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : !isPremium && (
          <SidebarGroup>
            <SidebarGroupContent className="p-2">
              <Button
                onClick={() => setShowUpgradeModal(true)}
                className="w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 text-white font-bold shadow-lg transition-all duration-300 transform hover:scale-105"
                data-testid="button-upgrade-sidebar"
              >
                <Crown className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                <span>{t('upgrade.upgrade_to_premium')}</span>
                <Sparkles className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" />
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton 
                    asChild
                    isActive={location === item.url}
                    data-testid={`link-sidebar-${item.url.replace('/', '')}`}
                  >
                    <Link href={item.url}>
                      <item.icon className="w-4 h-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        
        
        
        {/* Upgrade Modal */}
        <UpgradeModal 
          open={showUpgradeModal} 
          onOpenChange={setShowUpgradeModal}
        />
      </SidebarContent>

      <SidebarFooter className="p-2 border-t border-border">
        <FeedbackDialog />
      </SidebarFooter>
    </Sidebar>
  );
}
