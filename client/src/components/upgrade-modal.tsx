import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import {
  Crown,
  Check,
  Gift,
  Sparkles,
  Star,
  CreditCard,
  Shield
} from "lucide-react";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface PlanOption {
  id: "monthly" | "yearly";
  name: string;
  price: number;
  originalPrice: number;
  interval: string;
  popular?: boolean;
  features: string[];
}


export function UpgradeModal({ open, onOpenChange }: UpgradeModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [selectedPlan, setSelectedPlan] = useState<"monthly" | "yearly">("monthly");
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  const plans: PlanOption[] = [
    {
      id: "monthly",
      name: t('upgrade.monthly_plan'),
      price: 13.9,
      originalPrice: 13.9,
      interval: "month",
      features: [
        "מעקב תקציב ללא הגבלה",
        "מעקב יעדי חיסכון ללא הגבלה", 
        "מחשבון פיננסי ללא הגבלה",
        "יעוץ מומחה אישי",
        "תמיכה רב-לשונית",
        "אנליטיקס בזמן אמת"
      ]
    },
    {
      id: "yearly",
      name: t('upgrade.yearly_plan'),
      price: 99,
      originalPrice: 166.8, // 13.9 * 12 
      interval: "year",
      popular: true,
      features: [
        "כל התכונות של התכנית החודשית",
        "חיסכון של $67.8 (40%)",
        "תמיכה עדיפות",
        "דוחות מתקדמים",
        "גיבוי אוטומטי",
        "אינטגרציה עם בנקים"
      ]
    }
  ];

  const currentPlan = plans.find(p => p.id === selectedPlan)!;
  const finalPrice = currentPlan.price;

  const handleSubscribe = async () => {
    setIsProcessingPayment(true);
    try {
      const response = await apiRequest("POST", "/api/create-subscription", {
        planId: selectedPlan,
        interval: selectedPlan === "monthly" ? "month" : "year"
      });
      
      const result = await response.json();
      
      if (result.success) {
        toast({
          title: "🎉 ברוכים הבאים ל-Premium!",
          description: "המנוי שלך הופעל בהצלחה",
          duration: 5000,
        });
        onOpenChange(false);
        window.location.reload(); // Refresh to show premium status
      }
    } catch (error) {
      toast({
        title: "שגיאה בתשלום",
        description: "אירעה שגיאה במהלך עיבוד התשלום",
        variant: "destructive",
      });
    } finally {
      setIsProcessingPayment(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto" data-testid="modal-upgrade">
        <DialogHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Crown className="w-8 h-8 text-yellow-500" />
            <Sparkles className="w-6 h-6 text-purple-500" />
          </div>
          <DialogTitle className="text-3xl font-bold bg-gradient-to-r from-yellow-500 via-orange-500 to-red-500 bg-clip-text text-transparent">
            {t('upgrade.unlock_full_potential')}
          </DialogTitle>
          <DialogDescription className="text-lg text-muted-foreground">
            {t('upgrade.choose_plan')}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Plan Selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => (
              <Card 
                key={plan.id}
                className={`relative cursor-pointer transition-all duration-300 hover:shadow-lg ${
                  selectedPlan === plan.id 
                    ? 'ring-2 ring-primary border-primary shadow-lg' 
                    : 'hover:border-primary/50'
                } ${plan.popular ? 'border-yellow-400 shadow-yellow-100' : ''}`}
                onClick={() => setSelectedPlan(plan.id)}
                data-testid={`plan-${plan.id}`}
              >
                {plan.popular && (
                  <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-yellow-400 to-orange-500 text-black">
                    <Star className="w-3 h-3 mr-1" />
                    פופולרי ביותר
                  </Badge>
                )}
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="space-y-2">
                    <div className="text-3xl font-bold">
                      ${plan.price}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      /{plan.interval === "month" ? "חודש" : "שנה"}
                    </div>
                    {plan.id === "yearly" && (
                      <div className="text-sm text-green-600 font-medium">
                        חיסכון של $67.8 (40%)
                      </div>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm">
                        <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ))}
          </div>


          {/* Payment Summary */}
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                סיכום התשלום
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span>{currentPlan.name}</span>
                <span>${currentPlan.price}</span>
              </div>
              
              <hr />
              
              <div className="flex justify-between items-center text-lg font-bold">
                <span>סך הכל</span>
                <span>${finalPrice}</span>
              </div>

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Shield className="w-4 h-4" />
                {t('upgrade.payment_secure')}
              </div>

              <Button
                onClick={handleSubscribe}
                disabled={isProcessingPayment}
                className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white font-bold py-3 text-lg"
                data-testid="button-start-subscription"
              >
                {isProcessingPayment ? (
                  <span className="flex items-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent" />
                    {t('upgrade.processing_payment')}
                  </span>
                ) : (
                  t('upgrade.start_subscription')
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
}