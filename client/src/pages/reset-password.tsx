import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link, useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Brain, Lock, CheckCircle2, XCircle } from "lucide-react";

const resetPasswordSchema = z
  .object({
    newPassword: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
      .regex(/[a-z]/, "Password must contain at least one lowercase letter")
      .regex(/[0-9]/, "Password must contain at least one number")
      .regex(
        /[^A-Za-z0-9]/,
        "Password must contain at least one special character (!@#$%^&*)"
      ),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

type ResetPasswordForm = z.infer<typeof resetPasswordSchema>;

export default function ResetPassword() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [token, setToken] = useState<string | null>(null);

  const form = useForm<ResetPasswordForm>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      newPassword: "",
      confirmPassword: "",
    },
  });

  const password = form.watch("newPassword");

  // Password strength requirements
  const requirements = [
    { label: t("password_reset.req_length", "At least 8 characters"), met: password.length >= 8 },
    { label: t("password_reset.req_uppercase", "One uppercase letter"), met: /[A-Z]/.test(password) },
    { label: t("password_reset.req_lowercase", "One lowercase letter"), met: /[a-z]/.test(password) },
    { label: t("password_reset.req_number", "One number"), met: /[0-9]/.test(password) },
    { label: t("password_reset.req_special", "One special character"), met: /[^A-Za-z0-9]/.test(password) },
  ];

  // Extract token from URL
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tokenParam = params.get("token");
    
    if (!tokenParam) {
      toast({
        title: t("password_reset.error_title", "Error"),
        description: t("password_reset.invalid_link", "Invalid password reset link"),
        variant: "destructive",
      });
      setLocation("/login");
      return;
    }
    
    setToken(tokenParam);
  }, [toast, setLocation, t]);

  const onSubmit = async (data: ResetPasswordForm) => {
    if (!token) return;

    setIsLoading(true);
    try {
      await apiRequest({
        url: "/api/reset-password",
        method: "POST",
        data: {
          token,
          newPassword: data.newPassword,
        },
      });

      setIsSuccess(true);
      toast({
        title: t("password_reset.success_title", "Success"),
        description: t("password_reset.reset_success", "Your password has been reset successfully"),
      });

      // Redirect to login after 3 seconds
      setTimeout(() => {
        setLocation("/login");
      }, 3000);
    } catch (error: any) {
      toast({
        title: t("password_reset.error_title", "Error"),
        description: error.message || "Failed to reset password",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) {
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex items-center justify-center mb-4">
            <div className="flex items-center justify-center w-16 h-16 bg-primary text-primary-foreground rounded-lg">
              <Brain className="w-8 h-8" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-center">
            {t("password_reset.reset_password", "Reset Password")}
          </CardTitle>
          <CardDescription className="text-center">
            {t("password_reset.reset_description", "Enter your new password below")}
          </CardDescription>
        </CardHeader>

        {!isSuccess ? (
          <>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="newPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("password_reset.new_password", "New Password")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="password"
                              placeholder={t("password_reset.password_placeholder", "Enter new password")}
                              className="pl-10"
                              data-testid="input-new-password"
                              disabled={isLoading}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                        
                        {/* Password requirements */}
                        {password && (
                          <div className="mt-2 space-y-1">
                            {requirements.map((req, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm">
                                {req.met ? (
                                  <CheckCircle2 className="h-4 w-4 text-green-500" data-testid={`check-req-${index}`} />
                                ) : (
                                  <XCircle className="h-4 w-4 text-muted-foreground" data-testid={`x-req-${index}`} />
                                )}
                                <span className={req.met ? "text-green-600 dark:text-green-400" : "text-muted-foreground"}>
                                  {req.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("password_reset.confirm_password", "Confirm Password")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="password"
                              placeholder={t("password_reset.confirm_placeholder", "Confirm new password")}
                              className="pl-10"
                              data-testid="input-confirm-password"
                              disabled={isLoading}
                            />
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={isLoading}
                    data-testid="button-reset-password"
                  >
                    {isLoading
                      ? t("password_reset.resetting", "Resetting...")
                      : t("password_reset.reset_button", "Reset Password")}
                  </Button>
                </form>
              </Form>
            </CardContent>

            <CardFooter className="flex justify-center">
              <Link href="/login">
                <Button variant="ghost" size="sm" data-testid="link-back-to-login">
                  {t("password_reset.back_to_login", "Back to Login")}
                </Button>
              </Link>
            </CardFooter>
          </>
        ) : (
          <>
            <CardContent className="text-center py-6">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold mb-2">
                {t("password_reset.success_title", "Success!")}
              </h3>
              <p className="text-muted-foreground mb-4">
                {t(
                  "password_reset.success_message",
                  "Your password has been reset successfully. You will be redirected to the login page shortly."
                )}
              </p>
            </CardContent>

            <CardFooter className="flex justify-center">
              <Link href="/login">
                <Button variant="default" data-testid="link-go-to-login">
                  {t("password_reset.go_to_login", "Go to Login")}
                </Button>
              </Link>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
