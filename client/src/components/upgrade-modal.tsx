import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Check, X, Star, Sparkles, Crown, Zap } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";

interface UpgradeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  featureName?: string;
}

export function UpgradeModal({ open, onOpenChange, featureName }: UpgradeModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [selectedInterval, setSelectedInterval] = useState<"monthly" | "yearly">("yearly");
  const [isLoading, setIsLoading] = useState(false);

  const plans = [
    {
      id: "monthly",
      name: "תוכנית חודשית",
      price: 13.9,
      originalPrice: null,
      interval: "month",
      popular: false,
      icon: Zap,
      description: "מושלם לבדיקה ראשונית",
      features: [
        "מעקב הוצאות והכנסות ללא הגבלה",
        "מעקב יעדי חיסכון ללא הגבלה", 
        "מעקב השקעות ללא הגבלה",
        "מעקב יעדים אישיים ללא הגבלה",
        "דו\"חות פיננסיים מתקדמים",
        "תמיכה בעברית, אנגלית ורוסית",
        "ייעוץ מומחה עם יועץ פיננסי מוסמך",
        "סינכרון בין מכשירים"
      ]
    },
    {
      id: "yearly",
      name: "תוכנית שנתית",
      price: 99,
      originalPrice: 166.8,
      interval: "year", 
      popular: true,
      icon: Crown,
      description: "הבחירה החכמה ביותר",
      badge: "הכי פופולרי",
      savings: "$67.8",
      savingsPercent: "40%",
      features: [
        "כל מה שיש בתוכנית החודשית",
        "תמיכה עדיפות במייל וצ'אט",
        "דו\"חות מתקדמים נוספים",
        "ניתוח מגמות פיננסיות",
        "התראות חכמות",
        "גישה מוקדמת לפיצ'רים חדשים",
        "חיסכון של $67.8 בשנה!"
      ]
    }
  ];

  const currentPlan = plans.find(p => p.id === selectedInterval) || plans[1];

  const handleUpgrade = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("POST", "/api/create-subscription", {
        planId: selectedInterval,
        interval: currentPlan.interval === "month" ? "monthly" : "yearly"
      });

      if (response.ok) {
        const data = await response.json();
        
        // Close modal and redirect to subscription page with client secret
        onOpenChange(false);
        
        // Navigate to subscription page with plan details
        const searchParams = new URLSearchParams({
          planId: selectedInterval,
          interval: currentPlan.interval === "month" ? "monthly" : "yearly",
          clientSecret: data.clientSecret || '',
          amount: data.amount?.toString() || currentPlan.price.toString()
        });
        
        setLocation(`/subscription?${searchParams.toString()}`);
        
        toast({
          title: "הועבר לתשלום 💳",
          description: "הזן את פרטי האשראי שלך להשלמת השדרוג",
        });
      }
    } catch (error: any) {
      toast({
        title: "אופס! משהו השתבש",
        description: error.message || "נסה שוב מאוחר יותר",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto bg-gradient-to-br from-white via-blue-50 to-indigo-100 dark:from-background dark:via-background dark:to-background border-2 border-blue-200 dark:border-border">
        <DialogHeader className="text-center space-y-4 pb-6">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-400 to-purple-500 rounded-full blur-lg opacity-50"></div>
              <div className="relative bg-gradient-to-r from-blue-500 to-purple-600 rounded-full p-4">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
          
          <DialogTitle className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            שדרג ל-SmartBudget Pro
          </DialogTitle>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            פתח את כל הפוטנציאל של הניהול הפיננסי החכם שלך
          </p>

          {featureName && (
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-950 dark:to-orange-950 text-amber-800 dark:text-amber-200 px-4 py-2 rounded-full text-sm font-medium border border-amber-300 dark:border-amber-800">
              <Star className="w-4 h-4" />
              רוצה לגשת ל{featureName}? שדרג עכשיו!
            </div>
          )}
        </DialogHeader>

        <div className="space-y-8">
          {/* Plan Selection Tabs */}
          <div className="flex justify-center">
            <Tabs value={selectedInterval} onValueChange={(value) => setSelectedInterval(value as "monthly" | "yearly")} className="w-full max-w-md">
              <TabsList className="grid w-full grid-cols-2 h-14 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                <TabsTrigger 
                  value="monthly" 
                  className="text-base font-medium py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm"
                  data-testid="tab-monthly"
                >
                  תשלום חודשי
                </TabsTrigger>
                <TabsTrigger 
                  value="yearly" 
                  className="text-base font-medium py-3 rounded-lg data-[state=active]:bg-white data-[state=active]:text-blue-600 data-[state=active]:shadow-sm relative"
                  data-testid="tab-yearly"
                >
                  תשלום שנתי
                  <Badge className="absolute -top-2 -right-2 bg-green-500 text-white text-xs px-2">
                    חסוך 40%
                  </Badge>
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </div>

          {/* Selected Plan Display */}
          <div className="flex justify-center">
            <Card className={`w-full max-w-lg relative transition-all duration-300 shadow-2xl ${
              currentPlan.popular 
                ? 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-300 ring-2 ring-blue-500' 
                : 'bg-white dark:bg-card border-gray-200'
            }`}>
              {currentPlan.popular && (
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm px-4 py-1 shadow-lg">
                  <Crown className="w-4 h-4 mr-1" />
                  {currentPlan.badge}
                </Badge>
              )}
              
              <CardHeader className="text-center pb-4 relative">
                <div className="flex justify-center mb-4">
                  <div className={`p-3 rounded-full ${currentPlan.popular ? 'bg-gradient-to-r from-blue-500 to-purple-500' : 'bg-gray-100 dark:bg-gray-800'}`}>
                    <currentPlan.icon className={`w-8 h-8 ${currentPlan.popular ? 'text-white' : 'text-gray-600 dark:text-gray-300'}`} />
                  </div>
                </div>
                
                <CardTitle className="text-3xl font-bold">{currentPlan.name}</CardTitle>
                <p className="text-muted-foreground">{currentPlan.description}</p>
                
                <div className="space-y-3 mt-6">
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-5xl font-bold text-blue-600">${currentPlan.price}</span>
                    {currentPlan.originalPrice && (
                      <span className="text-2xl text-muted-foreground line-through">${currentPlan.originalPrice}</span>
                    )}
                  </div>
                  <div className="text-lg text-muted-foreground">
                    /{currentPlan.interval === "month" ? "חודש" : "שנה"}
                  </div>
                  {currentPlan.savings && (
                    <div className="bg-green-500 text-white px-4 py-2 rounded-full text-base font-bold inline-block">
                      חסוך {currentPlan.savings} ({currentPlan.savingsPercent})
                    </div>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {currentPlan.features.map((feature, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-base leading-relaxed">{feature}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Separator className="my-8" />

          {/* Payment Summary */}
          <Card className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 border-green-200 dark:border-green-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-800 dark:text-green-200">
                <Sparkles className="w-5 h-5" />
                סיכום ההזמנה שלך
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center text-lg">
                <span className="font-medium">{currentPlan.name}</span>
                <div className="flex items-center gap-2">
                  {currentPlan.originalPrice && (
                    <span className="text-muted-foreground line-through">${currentPlan.originalPrice}</span>
                  )}
                  <span className="font-bold text-2xl text-green-600">${currentPlan.price}</span>
                </div>
              </div>
              
              {currentPlan.savings && (
                <div className="text-center bg-white dark:bg-card p-3 rounded-lg border-2 border-green-200 dark:border-green-800">
                  <p className="text-green-600 font-bold text-lg">
                    🎉 אתה חוסך {currentPlan.savings} השנה!
                  </p>
                </div>
              )}
              
              <Button 
                onClick={handleUpgrade} 
                disabled={isLoading}
                className="w-full h-14 text-lg font-bold bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
                data-testid="button-upgrade-now"
              >
                {isLoading ? "מעבד..." : `שדרג עכשיו ב-$${currentPlan.price}`}
              </Button>
              
              <div className="text-center text-sm text-muted-foreground">
                <p>💳 תשלום מאובטח | 🛡️ ביטול בכל עת | 🔄 החזר כספי 30 יום</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center pt-4">
          <Button 
            variant="ghost" 
            onClick={() => onOpenChange(false)}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-close-modal"
          >
            אולי מאוחר יותר
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}