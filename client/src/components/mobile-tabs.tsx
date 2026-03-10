import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import {
  PieChart,
  ArrowUpDown,
  PiggyBank,
  Target,
  Calculator,
  Receipt,
} from "lucide-react";

export function MobileTabs() {
  const { t } = useTranslation();
  const [location] = useLocation();

  const tabs = [
    {
      title: t('tabs.dashboard'),
      shortTitle: t('tabs.dashboard'),
      url: "/dashboard",
      icon: PieChart,
    },
    {
      title: t('tabs.income_expenses'),
      shortTitle: t('tabs.income'),
      url: "/income-expenses",
      icon: ArrowUpDown,
    },
    {
      title: t('tabs.savings'),
      shortTitle: t('tabs.savings'),
      url: "/savings",
      icon: PiggyBank,
    },
    {
      title: t('tabs.goals_wishlist'),
      shortTitle: t('tabs.goals'),
      url: "/goals",
      icon: Target,
    },
    {
      title: t('tabs.calculator'),
      shortTitle: t('tabs.calc'),
      url: "/calculator",
      icon: Calculator,
    },
    {
      title: t('tabs.invoices'),
      shortTitle: t('tabs.invoices'),
      url: "/invoices",
      icon: Receipt,
    },
  ];

  return (
    <div className="lg:hidden bg-card border-b border-border" data-testid="nav-mobile-tabs">
      <div className="flex overflow-x-auto">
        {tabs.map((tab) => (
          <Button
            key={tab.url}
            variant="ghost"
            size="sm"
            className={`flex-shrink-0 flex flex-col items-center px-4 py-3 text-xs font-medium min-w-0 h-auto gap-1 ${
              location === tab.url
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground"
            }`}
            asChild
            data-testid={`button-mobile-tab-${tab.url.replace('/', '')}`}
          >
            <Link href={tab.url}>
              <tab.icon className="w-4 h-4" />
              <span className="truncate">{tab.shortTitle}</span>
            </Link>
          </Button>
        ))}
      </div>
    </div>
  );
}
