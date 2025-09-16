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
  Users,
} from "lucide-react";

export function AppSidebar() {
  const { t } = useTranslation();
  const [location] = useLocation();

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
    {
      title: t('tabs.admin'),
      url: "/admin",
      icon: Users,
    },
  ];

  return (
    <Sidebar data-testid="sidebar-main">
      <SidebarContent>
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
      </SidebarContent>
    </Sidebar>
  );
}
