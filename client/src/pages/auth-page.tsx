import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Wallet, LogIn, UserPlus, Eye, EyeOff, Mail, Check, X, Shield } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertUserSchema } from "@shared/schema";
import { z } from "zod";
import { Redirect } from "wouter";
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

export default function AuthPage() {
  const { t } = useTranslation();
  const { user, loginMutation, registerMutation } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showForgotPasswordDialog, setShowForgotPasswordDialog] = useState(false);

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
                                type="text"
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
                        <Button
                          type="button"
                          variant="ghost"
                          className="text-sm text-primary hover:underline"
                          onClick={() => setShowForgotPasswordDialog(true)}
                          data-testid="button-forgot-password"
                        >
                          {t('auth_forgot_password')}
                        </Button>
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
                                type="text"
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

        {/* Hero Section */}
        <div className="hidden lg:block">
          <div className="text-center space-y-6">
            <h2 className="text-4xl font-bold text-foreground" data-testid="text-hero-title">
              {t('auth_hero_title')}
            </h2>
            <p className="text-xl text-muted-foreground leading-relaxed" data-testid="text-hero-description">
              {t('auth_hero_description')}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
              <div className="bg-card border border-border rounded-lg p-6 text-center">
                <div className="text-2xl font-bold text-primary mb-2">💰</div>
                <h3 className="font-semibold text-foreground mb-2">{t('auth_feature_budget')}</h3>
                <p className="text-sm text-muted-foreground">{t('auth_feature_budget_desc')}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-6 text-center">
                <div className="text-2xl font-bold text-primary mb-2">🎯</div>
                <h3 className="font-semibold text-foreground mb-2">{t('auth_feature_goals')}</h3>
                <p className="text-sm text-muted-foreground">{t('auth_feature_goals_desc')}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-6 text-center">
                <div className="text-2xl font-bold text-primary mb-2">📊</div>
                <h3 className="font-semibold text-foreground mb-2">{t('auth_feature_analytics')}</h3>
                <p className="text-sm text-muted-foreground">{t('auth_feature_analytics_desc')}</p>
              </div>
              <div className="bg-card border border-border rounded-lg p-6 text-center">
                <div className="text-2xl font-bold text-primary mb-2">🌍</div>
                <h3 className="font-semibold text-foreground mb-2">{t('auth_feature_multilang')}</h3>
                <p className="text-sm text-muted-foreground">{t('auth_feature_multilang_desc')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <AlertDialog open={showForgotPasswordDialog} onOpenChange={setShowForgotPasswordDialog}>
        <AlertDialogContent className="bg-white dark:bg-gray-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-foreground">{t('auth_forgot_password_title')}</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              {t('auth_forgot_password_message')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={() => {
                window.location.href = 'mailto:finolga10@gmail.com?subject=Password Reset Request';
                setShowForgotPasswordDialog(false);
              }}
              className="bg-primary hover:bg-primary/90"
              data-testid="button-contact-email"
            >
              <Mail className="w-4 h-4 mr-2" />
              {t('auth_contact_admin')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}