import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useSavingsGoals } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { PiggyBank, TrendingUp, Trophy, Plus } from "lucide-react";
import { Progress } from "@/components/ui/progress";

export default function Savings() {
  const { t } = useTranslation();
  const { data: savingsGoals, isLoading } = useSavingsGoals();

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  if (isLoading) {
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

  const totalSavings = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.currentAmount), 0) || 0;
  const totalTarget = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.targetAmount), 0) || 0;
  const achievedPercentage = totalTarget > 0 ? (totalSavings / totalTarget) * 100 : 0;

  // Calculate average monthly savings (simplified calculation)
  const monthlySavings = totalSavings / 12; // This should be calculated based on actual monthly data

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

        {/* Savings Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card data-testid="card-total-savings">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PiggyBank className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {t('savings.total_savings')}
                </h3>
                <p className="text-3xl font-bold text-green-600" data-testid="text-total-savings-amount">
                  {formatCurrency(totalSavings)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-monthly-savings">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {t('savings.monthly_savings')}
                </h3>
                <p className="text-3xl font-bold text-blue-600" data-testid="text-monthly-savings-amount">
                  {formatCurrency(monthlySavings)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-goal-achieved">
            <CardContent className="p-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-amber-600" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {t('savings.goal_achieved')}
                </h3>
                <p className="text-3xl font-bold text-amber-600" data-testid="text-goal-achieved-percentage">
                  {achievedPercentage.toFixed(1)}%
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Savings Goals */}
        <Card data-testid="card-savings-goals">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('savings.savings_goals')}</CardTitle>
              <Button data-testid="button-add-savings-goal">
                <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {t('savings.add_goal')}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {!savingsGoals || savingsGoals.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No savings goals yet</p>
                </div>
              ) : (
                savingsGoals.map((goal, index) => {
                  const currentAmount = parseFloat(goal.currentAmount);
                  const targetAmount = parseFloat(goal.targetAmount);
                  const percentage = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
                  
                  // Calculate months remaining (simplified)
                  const monthsRemaining = Math.max(0, Math.ceil((targetAmount - currentAmount) / (monthlySavings || 1)));
                  const monthlyNeeded = monthsRemaining > 0 ? (targetAmount - currentAmount) / monthsRemaining : 0;

                  return (
                    <div key={goal.id} className="border border-border rounded-lg p-4" data-testid={`item-savings-goal-${index}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="font-semibold text-foreground">{goal.name}</h4>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                        </div>
                        <div className="text-left rtl:text-right">
                          <p className="text-lg font-bold text-foreground">
                            <span>{formatCurrency(currentAmount)}</span>
                            <span className="text-sm text-muted-foreground"> / </span>
                            <span>{formatCurrency(targetAmount)}</span>
                          </p>
                          <p className="text-sm text-muted-foreground">{percentage.toFixed(1)}% {t('savings.completed')}</p>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mb-4">
                        <Progress value={percentage} className="h-3" />
                      </div>
                      
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{t('savings.months_remaining', { count: monthsRemaining })}</span>
                        <span>{t('savings.monthly_needed', { amount: monthlyNeeded.toFixed(0) })}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
