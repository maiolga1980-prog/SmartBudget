import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, LogIn, UserPlus, Eye, EyeOff, Mail, Check, X, Shield, TrendingUp, Star, ArrowRight, Sparkles, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Redirect, Link } from "wouter";
import { useTranslation } from "react-i18next";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type LoginFormData = z.infer<typeof insertUserSchema>;
type RegisterFormData = LoginFormData & { confirmPassword: string };

const registerSchema = insertUserSchema.extend({
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

function MiniCalculator({ isHe, isRu, onTryFree }: { isHe: boolean; isRu: boolean; onTryFree: () => void }) {
  const [monthly, setMonthly] = useState(1000);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(7);

  const effectiveMonthlyRate = Math.pow(1 + rate / 100 / 12, 1) - 1;
  const months = years * 12;
  const totalValue = Math.round(monthly * ((Math.pow(1 + effectiveMonthlyRate, months) - 1) / effectiveMonthlyRate));
  const totalContrib = monthly * months;
  const profit = totalValue - totalContrib;

  const fmt = (n: number) => new Intl.NumberFormat('en-US').format(n);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-muted-foreground block mb-1">
            {isHe ? 'חיסכון חודשי ($)' : isRu ? 'В месяц ($)' : 'Monthly ($)'}
          </label>
          <Input type="number" value={monthly} onChange={e => setMonthly(Number(e.target.value))} className="h-9 text-sm" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">
            {isHe ? 'שנים' : isRu ? 'Лет' : 'Years'}
          </label>
          <Input type="number" value={years} onChange={e => setYears(Number(e.target.value))} className="h-9 text-sm" />
        </div>
        <div>
          <label className="text-xs text-muted-foreground block mb-1">
            {isHe ? 'תשואה %' : isRu ? 'Доход %' : 'Return %'}
          </label>
          <Input type="number" value={rate} onChange={e => setRate(Number(e.target.value))} className="h-9 text-sm" />
        </div>
      </div>

      <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-4">
        <p className="text-xs text-muted-foreground mb-1">{isHe ? 'סכום סופי אחרי' : isRu ? 'Итог через' : 'Total after'} {years} {isHe ? 'שנים' : isRu ? 'лет' : 'years'}</p>
        <p className="text-3xl font-bold text-primary">${fmt(totalValue)}</p>
        <div className="flex gap-4 mt-2 text-sm">
          <span className="text-muted-foreground">{isHe ? 'הפקדות:' : isRu ? 'Взносы:' : 'Deposits:'} <span className="font-medium text-foreground">${fmt(totalContrib)}</span></span>
          <span className="text-green-600 dark:text-green-400 font-medium">+${fmt(profit)} {isHe ? 'רווח' : isRu ? 'прибыль' : 'profit'}</span>
        </div>
      </div>

      <Button className="w-full gap-2" size="lg" onClick={onTryFree}>
        <Sparkles className="w-4 h-4" />
        {isHe ? 'נסה חינם 7 ימים — נהל את כל החיסכון שלך' : isRu ? 'Попробовать бесплатно 7 дней' : 'Try Free for 7 Days — Manage All Your Savings'}
        <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function AuthPage() {
  const { t, i18n } = useTranslation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const isHe = i18n.language === 'he';
  const isRu = i18n.language === 'ru';
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  const registerForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Redirect if already logged in (after all hooks are defined)
  if (user) {
    return <Redirect to="/" />;
  }

  const onLogin = (data: LoginFormData) => {
    loginMutation.mutate(data);
  };

  const onRegister = (data: any) => {
    registerMutation.mutate({
      username: data.username,
      password: data.password,
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
        {/* Form Section */}
        <div className="w-full max-w-md mx-auto lg:mx-0">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-xl mx-auto mb-4">
              <Wallet className="w-8 h-8" />
            </div>
            <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-auth-title">
              {t('app_title')}
            </h1>
            <p className="text-muted-foreground" data-testid="text-auth-subtitle">
              {t('auth_welcome')}
            </p>
          </div>

          <Card>
            <CardHeader className="space-y-1">
              <CardTitle className="text-2xl text-center">
                {activeTab === "login" ? t('auth_login') : t('auth_register')}
              </CardTitle>
              <CardDescription className="text-center">
                {activeTab === "login" ? t('auth_login_desc') : t('auth_register_desc')}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="login" data-testid="tab-login">
                    <LogIn className="w-4 h-4 mr-2" />
                    {t('auth_login')}
                  </TabsTrigger>
                  <TabsTrigger value="register" data-testid="tab-register">
                    <UserPlus className="w-4 h-4 mr-2" />
                    {t('auth_register')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="space-y-4">
                  <Form {...loginForm}>
                    <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                      <FormField
                        control={loginForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('auth_username')}</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="email"
                                placeholder={t('auth_username_placeholder')}
                                data-testid="input-login-username"
                                disabled={loginMutation.isPending}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={loginForm.control}
                        name="password"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('auth_password')}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  {...field}
                                  type={showLoginPassword ? "text" : "password"}
                                  placeholder={t('auth_password_placeholder')}
                                  data-testid="input-login-password"
                                  disabled={loginMutation.isPending}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute left-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-auto rtl:right-0"
                                  onClick={() => setShowLoginPassword(!showLoginPassword)}
                                  data-testid="button-toggle-login-password"
                                >
                                  {showLoginPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={loginMutation.isPending}
                        data-testid="button-login-submit"
                      >
                        {loginMutation.isPending ? t('auth_logging_in') : t('auth_login')}
                      </Button>
                      <div className="text-center mt-2">
                        <Link href="/forgot-password">
                          <Button
                            type="button"
                            variant="ghost"
                            className="text-sm text-primary hover:underline"
                            data-testid="button-forgot-password"
                          >
                            {t('auth_forgot_password', 'Forgot Password?')}
                          </Button>
                        </Link>
                      </div>
                    </form>
                  </Form>
                </TabsContent>

                <TabsContent value="register" className="space-y-4">
                  <Form {...registerForm}>
                    <form onSubmit={registerForm.handleSubmit(onRegister)} className="space-y-4">
                      <FormField
                        control={registerForm.control}
                        name="username"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('auth_username')}</FormLabel>
                            <FormControl>
                              <Input
                                {...field}
                                type="email"
                                placeholder={t('auth_username_placeholder')}
                                data-testid="input-register-username"
                                disabled={registerMutation.isPending}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={registerForm.control}
                        name="password"
                        render={({ field }) => {
                          const password = field.value || "";
                          const hasMinLength = password.length >= 8;
                          const hasUpperCase = /[A-Z]/.test(password);
                          const hasLowerCase = /[a-z]/.test(password);
                          const hasNumber = /[0-9]/.test(password);
                          const hasSpecialChar = /[^A-Za-z0-9]/.test(password);
                          
                          return (
                            <FormItem>
                              <FormLabel className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-blue-500" />
                                {t('auth_password')}
                              </FormLabel>
                              <FormControl>
                                <div className="relative">
                                  <Input
                                    {...field}
                                    type={showRegisterPassword ? "text" : "password"}
                                    placeholder={t('auth_password_placeholder')}
                                    data-testid="input-register-password"
                                    disabled={registerMutation.isPending}
                                  />
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="absolute left-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-auto rtl:right-0"
                                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                    data-testid="button-toggle-register-password"
                                  >
                                    {showRegisterPassword ? (
                                      <EyeOff className="h-4 w-4 text-muted-foreground" />
                                    ) : (
                                      <Eye className="h-4 w-4 text-muted-foreground" />
                                    )}
                                  </Button>
                                </div>
                              </FormControl>
                              
                              {/* Password strength requirements */}
                              <div className="mt-3 space-y-2 p-3 bg-muted rounded-lg border border-border">
                                <p className="text-xs font-semibold text-foreground mb-2">{t('auth_password_requirements')}</p>
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 text-xs">
                                    {hasMinLength ? (
                                      <Check className="w-3 h-3 text-green-500 shrink-0" />
                                    ) : (
                                      <X className="w-3 h-3 text-red-500 shrink-0" />
                                    )}
                                    <span className={hasMinLength ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                      {t('auth_password_min_length')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    {hasUpperCase ? (
                                      <Check className="w-3 h-3 text-green-500 shrink-0" />
                                    ) : (
                                      <X className="w-3 h-3 text-red-500 shrink-0" />
                                    )}
                                    <span className={hasUpperCase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                      {t('auth_password_uppercase')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    {hasLowerCase ? (
                                      <Check className="w-3 h-3 text-green-500 shrink-0" />
                                    ) : (
                                      <X className="w-3 h-3 text-red-500 shrink-0" />
                                    )}
                                    <span className={hasLowerCase ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                      {t('auth_password_lowercase')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    {hasNumber ? (
                                      <Check className="w-3 h-3 text-green-500 shrink-0" />
                                    ) : (
                                      <X className="w-3 h-3 text-red-500 shrink-0" />
                                    )}
                                    <span className={hasNumber ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                      {t('auth_password_number')}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2 text-xs">
                                    {hasSpecialChar ? (
                                      <Check className="w-3 h-3 text-green-500 shrink-0" />
                                    ) : (
                                      <X className="w-3 h-3 text-red-500 shrink-0" />
                                    )}
                                    <span className={hasSpecialChar ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                      {t('auth_password_special')}
                                    </span>
                                  </div>
                                </div>
                              </div>
                              
                              <FormMessage />
                            </FormItem>
                          );
                        }}
                      />
                      <FormField
                        control={registerForm.control}
                        name="confirmPassword"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>{t('auth_confirm_password')}</FormLabel>
                            <FormControl>
                              <div className="relative">
                                <Input
                                  {...field}
                                  type={showConfirmPassword ? "text" : "password"}
                                  placeholder={t('auth_confirm_password_placeholder')}
                                  data-testid="input-register-confirm-password"
                                  disabled={registerMutation.isPending}
                                />
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon"
                                  className="absolute left-0 top-0 h-full px-3 py-2 hover:bg-transparent rtl:left-auto rtl:right-0"
                                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                  data-testid="button-toggle-confirm-password"
                                >
                                  {showConfirmPassword ? (
                                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                                  ) : (
                                    <Eye className="h-4 w-4 text-muted-foreground" />
                                  )}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button
                        type="submit"
                        className="w-full"
                        disabled={registerMutation.isPending}
                        data-testid="button-register-submit"
                      >
                        {registerMutation.isPending ? t('auth_registering') : t('auth_register')}
                      </Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>

        {/* Hero Section - Interactive Calculator */}
        <div className="hidden lg:flex flex-col gap-4">

          {/* Urgency badge */}
          <div className="flex items-center justify-center">
            <div className="flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-full px-5 py-2 shadow-sm">
              <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400 shrink-0" />
              <span className="text-sm font-bold text-orange-700 dark:text-orange-400">
                {isHe ? 'ההצעה מסתיימת ב-48 שעות' : isRu ? 'Предложение истекает через 48 часов' : 'Offer ends in 48 hours'}
              </span>
            </div>
          </div>

          {/* Mini Calculator Card */}
          <Card className="border-2 border-primary/30 shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg text-primary">
                <TrendingUp className="w-5 h-5 text-primary" />
                {isHe ? 'הפוך $100 לחודש ל-$173,000' : isRu ? 'Превратите $100/мес в $173,000' : 'Turn $100/month into $173,000'}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {isHe
                  ? 'גלה כמה תהיה שווה ב-2054 — נסה עכשיו'
                  : isRu
                  ? 'Узнайте, сколько у вас будет в 2054 году'
                  : 'See what you\'ll have by 2054 — try now'}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <MiniCalculator isHe={isHe} isRu={isRu} onTryFree={() => setActiveTab("register")} />
            </CardContent>
          </Card>

          {/* Testimonials */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
              <div className="flex gap-0.5 mb-1">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-orange-400 text-orange-400" />)}
              </div>
              <p className="text-xs text-foreground font-medium leading-snug">
                {isHe ? '"חסכתי $500 בחודש הראשון!"' : isRu ? '"Сэкономил $500 в первый месяц!"' : '"Saved $500 in the first month!"'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">— {isHe ? 'דוד כ.' : isRu ? 'Давид К.' : 'David K.'}</p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/10 border border-orange-200 dark:border-orange-800 rounded-lg p-3">
              <div className="flex gap-0.5 mb-1">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-orange-400 text-orange-400" />)}
              </div>
              <p className="text-xs text-foreground font-medium leading-snug">
                {isHe ? '"סוף סוף אני שולטת בכסף שלי"' : isRu ? '"Наконец-то я контролирую деньги"' : '"Finally in control of my money"'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">— {isHe ? 'מיכל ר.' : isRu ? 'Михаль Р.' : 'Michal R.'}</p>
            </div>
          </div>

          {/* Trust badges */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="bg-card border border-border rounded-lg p-3">
              <Shield className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-xs font-medium">{isHe ? 'מאובטח לחלוטין' : isRu ? 'Защищено' : 'Fully Secure'}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-3">
              <Sparkles className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-xs font-medium">{isHe ? '7 ימים חינם' : isRu ? '7 дней бесплатно' : '7 Days Free'}</p>
            </div>
            <div className="bg-card border border-border rounded-lg p-3">
              <TrendingUp className="w-5 h-5 text-primary mx-auto mb-1" />
              <p className="text-xs font-medium">{isHe ? 'תובנות חכמות' : isRu ? 'Умная аналитика' : 'Smart Analytics'}</p>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}