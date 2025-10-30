import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Link } from "wouter";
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
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Brain, Mail, ArrowLeft } from "lucide-react";

const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

type ForgotPasswordForm = z.infer<typeof forgotPasswordSchema>;

export default function ForgotPassword() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const form = useForm<ForgotPasswordForm>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: ForgotPasswordForm) => {
    setIsLoading(true);
    try {
      const response = await apiRequest({
        url: "/api/forgot-password",
        method: "POST",
        data,
      });

      const responseData = await response.json();

      setIsSuccess(true);
      toast({
        title: t("password_reset.success_title", "Email Sent"),
        description: responseData.message,
      });

      // Log reset link in development
      if (responseData.resetLink) {
        console.log("🔐 Password Reset Link:", responseData.resetLink);
      }
    } catch (error: any) {
      toast({
        title: t("password_reset.error_title", "Error"),
        description: error.message || "Failed to send reset email",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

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
            {t("password_reset.forgot_password", "Forgot Password?")}
          </CardTitle>
          <CardDescription className="text-center">
            {t(
              "password_reset.forgot_description",
              "Enter your email address and we'll send you a link to reset your password."
            )}
          </CardDescription>
        </CardHeader>

        {!isSuccess ? (
          <>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("password_reset.email_label", "Email Address")}</FormLabel>
                        <FormControl>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                            <Input
                              {...field}
                              type="email"
                              placeholder={t(
                                "password_reset.email_placeholder",
                                "Enter your email"
                              )}
                              className="pl-10"
                              data-testid="input-email"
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
                    data-testid="button-send-reset-link"
                  >
                    {isLoading
                      ? t("password_reset.sending", "Sending...")
                      : t("password_reset.send_reset_link", "Send Reset Link")}
                  </Button>
                </form>
              </Form>
            </CardContent>

            <CardFooter className="flex justify-center">
              <Link href="/login">
                <Button variant="ghost" size="sm" data-testid="link-back-to-login">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t("password_reset.back_to_login", "Back to Login")}
                </Button>
              </Link>
            </CardFooter>
          </>
        ) : (
          <>
            <CardContent className="text-center py-6">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900/20 text-green-600 dark:text-green-400 rounded-full mx-auto mb-4">
                <Mail className="w-8 h-8" />
              </div>
              <p className="text-muted-foreground mb-4">
                {t(
                  "password_reset.check_email",
                  "Check your email for a link to reset your password. If it doesn't appear within a few minutes, check your spam folder."
                )}
              </p>
            </CardContent>

            <CardFooter className="flex justify-center">
              <Link href="/login">
                <Button variant="default" data-testid="link-return-to-login">
                  {t("password_reset.return_to_login", "Return to Login")}
                </Button>
              </Link>
            </CardFooter>
          </>
        )}
      </Card>
    </div>
  );
}
