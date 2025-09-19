import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";
import { useSavingsGoals, useInvestments } from "@/hooks/use-financial-data";
import { useExpertContact } from "@/hooks/use-expert-contact";
import { Skeleton } from "@/components/ui/skeleton";
import { PiggyBank, TrendingUp, TrendingDown, Trophy, Plus, BarChart3, AlertTriangle, CheckCircle, Mail, MessageCircle, DollarSign } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AddSavingsDialog } from "@/components/add-savings-dialog";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";
import { CompactUpgradeButton } from "@/components/upgrade-button";

export default function Savings() {
  const { t } = useTranslation();
  const { data: savingsGoals, isLoading: loadingSavings } = useSavingsGoals();
  const { data: investments, isLoading: loadingInvestments } = useInvestments();
  const { checkLimit } = usePremiumLimits();
  const { contactViaEmail, contactViaWhatsApp } = useExpertContact();

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  if (loadingSavings || loadingInvestments) {
    return (
      <div className="p-4 lg:p-8 fade-in" data-testid="page-savings">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96 mb-8" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-48" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-savings">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-savings-title">
            {t('savings.title')}
          </h2>
          <p className="text-muted-foreground" data-testid="text-savings-subtitle">
            {t('savings.subtitle')}
          </p>
        </div>

        <Card data-testid="card-basic-test">
          <CardHeader>
            <CardTitle>Test Card</CardTitle>
          </CardHeader>
          <CardContent>
            <p>This is a test to ensure basic JSX structure works.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}