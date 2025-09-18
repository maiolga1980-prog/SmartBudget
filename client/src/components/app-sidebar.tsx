import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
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
  Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUsageLimits } from "@/hooks/use-usage-limits";
import { useState } from "react";
import { UpgradeModal } from "@/components/upgrade-modal";

export function AppSidebar() {
  const { t } = useTranslation();
  const [location] = useLocation();
  const { data: limits } = useUsageLimits();
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  
  const isPremium = limits?.isPremium || false;
  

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
      title: t('tabs.subscription'),
      url: "/subscription",
      icon: CreditCard,
    },
  ];

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarContent>
        {/* Upgrade to Premium Button */}
        {!isPremium && (
          <SidebarGroup>
            <SidebarGroupContent className="p-2">
              <Button
                onClick={() => setShowUpgradeModal(true)}
                className="w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 text-white font-bold shadow-lg transition-all duration-300 transform hover:scale-105"
                data-testid="button-upgrade-sidebar"
              >
                <Crown className="w-4 h-4 mr-2" />
                <span>{t('upgrade.upgrade_to_premium')}</span>
                <Sparkles className="w-4 h-4 ml-2" />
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
        
        {/* Upgrade to Premium Button for Free Users */}
        {!isPremium && (
          <SidebarGroup>
            <SidebarGroupContent className="p-2">
              <Button
                onClick={() => {
                  console.log('Upgrade button clicked!');
                  setShowUpgradeModal(true);
                }}
                className="w-full bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 hover:from-yellow-500 hover:via-orange-600 hover:to-red-600 text-white font-bold shadow-lg transition-all duration-300 transform hover:scale-105"
                data-testid="button-upgrade-sidebar"
              >
                <Crown className="w-4 h-4 mr-2" />
                <span>{t('upgrade.upgrade_to_premium')}</span>
                <Sparkles className="w-4 h-4 ml-2" />
              </Button>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
        
        
        {/* Upgrade Modal */}
        <UpgradeModal 
          open={showUpgradeModal} 
          onOpenChange={setShowUpgradeModal}
        />
      </SidebarContent>
    </Sidebar>
  );
}
