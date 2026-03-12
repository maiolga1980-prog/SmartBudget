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
import { Brain, LogOut, Share2, Download } from "lucide-react";
import { useTranslation } from "react-i18next";
import "@/lib/i18n";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { useVersionCheck } from "@/hooks/use-version-check";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";

// Pages
import Dashboard from "@/pages/dashboard";
import IncomeExpenses from "@/pages/income-expenses";
import Savings from "@/pages/savings";
import Goals from "@/pages/goals";
import Calculator from "@/pages/calculator";
import AboutExpert from "@/pages/about-expert";
import Subscription from "@/pages/subscription";
import Admin from "@/pages/admin";
import Invoices from "@/pages/invoices";
import AuthPage from "@/pages/auth-page";
import ForgotPassword from "@/pages/forgot-password";
import ResetPassword from "@/pages/reset-password";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing-page";
import { ProtectedRoute } from "@/lib/protected-route";

function HomeRoute() {
  const { user, isLoading } = useAuth();
  if (isLoading) return null;
  if (user) return <Redirect to="/dashboard" />;
  return <LandingPage />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomeRoute} />
      <ProtectedRoute path="/dashboard" component={Dashboard} />
      <ProtectedRoute path="/income-expenses" component={IncomeExpenses} />
      <ProtectedRoute path="/savings" component={Savings} />
      <ProtectedRoute path="/goals" component={Goals} />
      <ProtectedRoute path="/calculator" component={Calculator} />
      <ProtectedRoute path="/subscription" component={Subscription} />
      <ProtectedRoute path="/about-expert" component={AboutExpert} />
      <ProtectedRoute path="/admin" component={Admin} />
      <ProtectedRoute path="/invoices" component={Invoices} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/forgot-password" component={ForgotPassword} />
      <Route path="/reset-password" component={ResetPassword} />
      <Route component={NotFound} />
    </Switch>
  );
}

function ShareButton() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return null;

  const handleShare = async () => {
    const shareData = {
      title: 'SmartBudget',
      text: t('share_app_text') || 'Smart personal budget management - Track your finances easily!',
      url: window.location.origin
    };

    try {
      if (navigator.share) {
        // Use native share on mobile
        await navigator.share(shareData);
      } else {
        // Fallback: copy to clipboard
        await navigator.clipboard.writeText(window.location.origin);
        alert(t('link_copied') || 'Link copied to clipboard!');
      }
    } catch (error) {
      // User cancelled or error occurred
      console.log('Share cancelled or error:', error);
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleShare}
      data-testid="button-share"
      title={t('share') || 'Share'}
      className="border-2"
    >
      <Share2 className="h-4 w-4 sm:h-5 sm:w-5" />
    </Button>
  );
}

function DownloadButton() {
  const { t } = useTranslation();
  const { user } = useAuth();

  if (!user) return null;

  const handleDownload = () => {
    // Get current page URL for download/print
    window.print();
  };

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={handleDownload}
      data-testid="button-download"
      title={t('download') || 'Download'}
      className="border-2"
    >
      <Download className="h-4 w-4 sm:h-5 sm:w-5" />
    </Button>
  );
}

function LogoutButton() {
  const { t } = useTranslation();
  const { user, logoutMutation } = useAuth();

  if (!user) return null;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => logoutMutation.mutate()}
      disabled={logoutMutation.isPending}
      data-testid="button-logout"
      className="hover:bg-destructive/10 hover:text-destructive border-2"
    >
      <LogOut className="h-4 w-4 sm:h-5 sm:w-5" />
    </Button>
  );
}

function App() {
  const { t, i18n } = useTranslation();
  
  // Check app version and logout if changed (on republish)
  useVersionCheck();

  // Set document attributes based on current language
  useEffect(() => {
    console.log('App: Current language on mount:', i18n.language);
    
    const setLanguageAttributes = (lang: string) => {
      const isRTL = lang === 'he';
      document.documentElement.setAttribute("dir", isRTL ? "rtl" : "ltr");
      document.documentElement.setAttribute("lang", lang);
    };
    
    // Respect current language choice
    setLanguageAttributes(i18n.language);
  }, [i18n.language]);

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
            {/* Desktop Sidebar - hidden on mobile */}
            <div className="hidden md:block">
              <AppSidebar />
            </div>
            <div className="flex flex-col flex-1 overflow-hidden">
              {/* Header - responsive padding and spacing */}
              <header className="bg-card border-b border-border shadow-sm relative z-50" data-testid="header-main">
                <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
                  <div className="flex items-center justify-between h-14 sm:h-16">
                    {/* Logo and Title - responsive */}
                    <div className="flex items-center space-x-2 sm:space-x-4 rtl:space-x-reverse">
                      {/* Show sidebar trigger only on desktop */}
                      <div className="hidden md:block">
                        <SidebarTrigger data-testid="button-sidebar-toggle" />
                      </div>
                      <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-primary text-primary-foreground rounded-lg">
                        <Brain className="w-4 h-4 sm:w-5 sm:h-5" />
                      </div>
                      <h1 className="text-lg sm:text-xl font-bold text-foreground" data-testid="text-app-title">
                        {t('app_title')}
                      </h1>
                    </div>

                    {/* Action Buttons - responsive gap */}
                    <div className="flex items-center gap-2 sm:gap-3 relative z-10">
                      <ShareButton />
                      <LanguageSwitcher />
                      <LogoutButton />
                    </div>
                  </div>
                </div>
              </header>

              {/* Mobile Tabs - visible only on mobile */}
              <div className="md:hidden">
                <MobileTabs />
              </div>

              {/* Main Content - add padding bottom for mobile tabs */}
              <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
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
