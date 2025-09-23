import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { MobileTabs } from "@/components/mobile-tabs";
import { LanguageSwitcher } from "@/components/language-switcher";
import { GenderSelector } from "@/components/gender-selector";
import { Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/lib/i18n";
import { AuthProvider } from "@/hooks/use-auth";
import { useEffect } from "react";

// Pages
import Dashboard from "@/pages/dashboard";
import IncomeExpenses from "@/pages/income-expenses";
import Savings from "@/pages/savings";
import Goals from "@/pages/goals";
import Calculator from "@/pages/calculator";
import AboutExpert from "@/pages/about-expert";
import Subscription from "@/pages/subscription";
import AuthPage from "@/pages/auth-page";
import NotFound from "@/pages/not-found";
import { ProtectedRoute } from "@/lib/protected-route";

function Router() {
  return (
    <Switch>
      <Route path="/" component={() => <Redirect to="/dashboard" />} />
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/income-expenses" component={IncomeExpenses} />
      <ProtectedRoute path="/savings" component={Savings} />
      <ProtectedRoute path="/goals" component={Goals} />
      <ProtectedRoute path="/calculator" component={Calculator} />
      <ProtectedRoute path="/subscription" component={Subscription} />
      <ProtectedRoute path="/about-expert" component={AboutExpert} />
      <Route path="/auth" component={AuthPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  const { t, i18n } = useTranslation();

  // Aggressive Hebrew enforcement - clear all stored languages and force Hebrew
  useEffect(() => {
    console.log('App: Current language on mount:', i18n.language);
    
    // Clear all possible stored language settings
    localStorage.removeItem('i18nextLng');
    sessionStorage.removeItem('i18nextLng');
    localStorage.removeItem('selectedLanguage');
    sessionStorage.removeItem('selectedLanguage');
    
    // Force Hebrew language immediately
    if (i18n.language !== 'he') {
      console.log('App: Forcing Hebrew language change');
      i18n.changeLanguage('he').then(() => {
        console.log('App: Language changed to Hebrew');
        document.documentElement.setAttribute("dir", "rtl");
        document.documentElement.setAttribute("lang", "he");
        // Force a re-render by updating localStorage
        localStorage.setItem('i18nextLng', 'he');
      });
    } else {
      // Ensure document attributes are set correctly
      document.documentElement.setAttribute("dir", "rtl");
      document.documentElement.setAttribute("lang", "he");
      localStorage.setItem('i18nextLng', 'he');
    }
  }, [i18n]);

  const sidebarStyle = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
        <SidebarProvider defaultOpen={true} style={sidebarStyle as React.CSSProperties}>
          <div className="flex h-screen w-full bg-background">
            <AppSidebar />
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Header */}
              <header className="bg-card border-b border-border shadow-sm relative z-50" data-testid="header-main">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between h-16">
                    {/* Logo and Title */}
                    <div className="flex items-center space-x-4 rtl:space-x-reverse">
                      <SidebarTrigger data-testid="button-sidebar-toggle" />
                      <div className="flex items-center justify-center w-10 h-10 bg-primary text-primary-foreground rounded-lg">
                        <Wallet className="w-5 h-5" />
                      </div>
                      <h1 className="text-xl font-bold text-foreground" data-testid="text-app-title">
                        {t('app_title')}
                      </h1>
                    </div>

                    {/* Language Switcher and Gender Selector */}
                    <div className="flex items-center gap-3 relative z-10">
                      <LanguageSwitcher />
                      <GenderSelector />
                    </div>
                  </div>
                </div>
              </header>

              {/* Mobile Tabs */}
              <MobileTabs />

              {/* Main Content */}
              <main className="flex-1 overflow-y-auto">
                <Router />
              </main>
            </div>
          </div>
        </SidebarProvider>
        <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
