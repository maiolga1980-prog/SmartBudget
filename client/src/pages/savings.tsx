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

  // Calculate totals for overview
  const totalSavings = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.currentAmount), 0) || 0;
  const totalTarget = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.targetAmount), 0) || 0;
  const achievedPercentage = totalTarget > 0 ? (totalSavings / totalTarget) * 100 : 0;

  // Calculate investment totals
  const totalInvestmentValue = investments?.reduce((sum, investment) => sum + parseFloat(investment.currentAmount), 0) || 0;
  const totalInvestmentTarget = investments?.reduce((sum, investment) => sum + parseFloat(investment.targetAmount || "0"), 0) || 0;
  
  // Calculate average monthly savings (simplified calculation)
  const monthlySavings = totalSavings / 12; // This should be calculated based on actual monthly data
  
  // Performance analysis helper
  const getPerformanceStatus = (returnRate: number) => {
    if (returnRate < 5) return { status: 'needs_improvement', color: 'red', icon: AlertTriangle };
    if (returnRate >= 10) return { status: 'excellent', color: 'green', icon: CheckCircle };
    return { status: 'good', color: 'blue', icon: TrendingUp };
  };

  // Contact expert via email - now includes complete financial profile
  const handleContactExpert = () => {
    contactViaEmail();
  };

  // Contact expert via WhatsApp with comprehensive data
  const handleContactWhatsApp = () => {
    contactViaWhatsApp();
  };

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-savings">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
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

        {/* Investment Tracking with Enhanced Features */}
        <Card data-testid="card-investments">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                {t('savings.investment_tracking')}
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {!investments || investments.length === 0 ? (
                // Demo investment data with enhanced styling and color coding
                <div className="space-y-4">
                  {[
                    {
                      id: '1',
                      name: t('savings.bank_savings_account'),
                      type: t('savings.short_term'),
                      currentValue: 52000,
                      targetValue: 60000,
                      annualReturn: 4.0,
                      description: t('savings.short_term_savings_desc'),
                      timeFrame: 'short'
                    },
                    {
                      id: '2', 
                      name: t('savings.long_term_equity_fund'),
                      type: t('savings.long_term'),
                      currentValue: 148500,
                      targetValue: 150000,
                      annualReturn: 12.5,
                      description: t('savings.long_term_equity_desc'),
                      timeFrame: 'long'
                    },
                    {
                      id: '3',
                      name: t('savings.aggressive_stock_portfolio'),
                      type: t('savings.long_term'), 
                      currentValue: 85000,
                      targetValue: 100000,
                      annualReturn: 8.2,
                      description: t('savings.aggressive_stock_desc'),
                      timeFrame: 'long'
                    },
                    {
                      id: '4',
                      name: t('savings.conservative_bonds'),
                      type: t('savings.medium_term'),
                      currentValue: 25000,
                      targetValue: 30000,
                      annualReturn: 3.5,
                      description: t('savings.conservative_bonds_desc'),
                      timeFrame: 'short'
                    },
                    {
                      id: '5',
                      name: t('savings.tech_growth_fund'),
                      type: t('savings.long_term'),
                      currentValue: 195000,
                      targetValue: 200000,
                      annualReturn: 15.8,
                      description: t('savings.tech_growth_desc'),
                      timeFrame: 'long'
                    }
                  ].map((investment, index) => {
                    const progress = investment.targetValue > 0 ? (investment.currentValue / investment.targetValue) * 100 : 0;
                    const performance = getPerformanceStatus(investment.annualReturn);
                    const PerformanceIcon = performance.icon;
                    
                    // Calculate profit/loss from initial investment (demo data - using 90% of current as initial)
                    const initialInvestment = investment.currentValue * 0.9; // Simplified for demo
                    const profitLoss = investment.currentValue - initialInvestment;
                    const profitLossPercent = initialInvestment > 0 ? ((profitLoss / initialInvestment) * 100) : 0;

                    return (
                      <div key={investment.id} className="border border-border rounded-lg p-4" data-testid={`item-investment-${index}`}>
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h4 className="font-semibold text-foreground">{investment.name}</h4>
                              <Badge 
                                variant={investment.timeFrame === 'long' ? 'default' : investment.timeFrame === 'short' ? 'secondary' : 'outline'}
                                data-testid={`badge-investment-type-${index}`}
                              >
                                {investment.type}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{investment.description}</p>
                            <div className="flex items-center gap-2">
                              <Badge variant={performance.color === 'green' ? 'default' : performance.color === 'red' ? 'destructive' : 'secondary'}>
                                <PerformanceIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                                {investment.annualReturn}% {t('savings.annual_return')}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {t(`savings.${performance.status}`)}
                              </span>
                            </div>
                          </div>
                          <div className="text-left rtl:text-right">
                            <p className="text-lg font-bold text-foreground">
                              <span>{formatCurrency(investment.currentValue)}</span>
                              {investment.targetValue > 0 && (
                                <>
                                  <span className="text-sm text-muted-foreground"> / </span>
                                  <span>{formatCurrency(investment.targetValue)}</span>
                                </>
                              )}
                            </p>
                            {investment.targetValue > 0 && (
                              <p className="text-sm text-muted-foreground">{progress.toFixed(1)}% {t('savings.completed')}</p>
                            )}
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        {investment.targetValue > 0 && (
                          <div className="mb-3">
                            <Progress value={Math.min(progress, 100)} className="h-2" />
                          </div>
                        )}
                        
                        {/* Enhanced Performance and Return Analysis */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                          <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                            <div className="text-muted-foreground text-xs mb-1">{t('savings.current_value')}</div>
                            <div className="font-bold text-lg">{formatCurrency(investment.currentValue)}</div>
                          </div>
                          
                          <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                            <div className="text-muted-foreground text-xs mb-1">{t('savings.total_return')}</div>
                            <div className={`font-bold text-lg flex items-center gap-1 ${
                              profitLoss >= 0 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {profitLoss >= 0 ? '+' : ''}{formatCurrency(profitLoss)}
                              <span className="text-xs">({profitLossPercent >= 0 ? '+' : ''}{profitLossPercent.toFixed(1)}%)</span>
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                            <div className="text-muted-foreground text-xs mb-1">{t('savings.annual_return')}</div>
                            <div className={`font-bold text-lg flex items-center gap-2 ${
                              investment.annualReturn >= 5 ? 'text-green-600' : 'text-red-600'
                            }`}>
                              <PerformanceIcon className="w-4 h-4" />
                              {investment.annualReturn}%
                            </div>
                          </div>
                          
                          <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                            <div className="text-muted-foreground text-xs mb-1">{t('savings.performance_status')}</div>
                            <div className={`font-bold text-sm flex items-center gap-1 ${
                              performance.color === 'green' ? 'text-green-600' :
                              performance.color === 'red' ? 'text-red-600' : 'text-blue-600'
                            }`}>
                              <PerformanceIcon className="w-3 h-3" />
                              {t(`savings.${performance.status}`)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                // Display real investment data
                investments.map((investment, index) => {
                  const currentAmount = parseFloat(investment.currentAmount);
                  const initialAmount = parseFloat(investment.initialAmount);
                  const targetAmount = parseFloat(investment.targetAmount || "0");
                  const progress = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
                  const annualReturn = parseFloat(investment.annualReturn);
                  const performance = getPerformanceStatus(annualReturn);
                  const PerformanceIcon = performance.icon;
                  
                  // Calculate actual profit/loss from real data
                  const profitLoss = currentAmount - initialAmount;
                  const profitLossPercent = initialAmount > 0 ? ((profitLoss / initialAmount) * 100) : 0;

                  return (
                    <div key={investment.id} className="border border-border rounded-lg p-4" data-testid={`item-real-investment-${index}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-foreground">{investment.name}</h4>
                            <Badge variant={investment.accountType === 'long_term' ? 'default' : 'secondary'}>
                              {investment.accountType === 'long_term' ? t('savings.long_term') : t('savings.short_term')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{investment.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant={performance.color === 'green' ? 'default' : performance.color === 'red' ? 'destructive' : 'secondary'}>
                              <PerformanceIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                              {annualReturn}% {t('savings.annual_return')}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {t(`savings.${performance.status}`)}
                            </span>
                          </div>
                        </div>
                        <div className="text-left rtl:text-right">
                          <p className="text-lg font-bold text-foreground">
                            <span>{formatCurrency(currentAmount)}</span>
                            {targetAmount > 0 && (
                              <>
                                <span className="text-sm text-muted-foreground"> / </span>
                                <span>{formatCurrency(targetAmount)}</span>
                              </>
                            )}
                          </p>
                          {targetAmount > 0 && (
                            <p className="text-sm text-muted-foreground">{progress.toFixed(1)}% {t('savings.completed')}</p>
                          )}
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      {targetAmount > 0 && (
                        <div className="mb-3">
                          <Progress value={Math.min(progress, 100)} className="h-2" />
                        </div>
                      )}
                      
                      {/* Enhanced Performance Analysis for Real Data */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                          <div className="text-muted-foreground text-xs mb-1">{t('savings.current_value')}</div>
                          <div className="font-bold text-lg">{formatCurrency(currentAmount)}</div>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                          <div className="text-muted-foreground text-xs mb-1">{t('savings.total_return')}</div>
                          <div className={`font-bold text-lg flex items-center gap-1 ${
                            profitLoss >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {profitLoss >= 0 ? '+' : ''}{formatCurrency(profitLoss)}
                            <span className="text-xs">({profitLossPercent >= 0 ? '+' : ''}{profitLossPercent.toFixed(1)}%)</span>
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                          <div className="text-muted-foreground text-xs mb-1">{t('savings.annual_return')}</div>
                          <div className={`font-bold text-lg flex items-center gap-2 ${
                            annualReturn >= 5 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            <PerformanceIcon className="w-4 h-4" />
                            {annualReturn}%
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-lg">
                          <div className="text-muted-foreground text-xs mb-1">{t('savings.performance_status')}</div>
                          <div className={`font-bold text-sm flex items-center gap-1 ${
                            performance.color === 'green' ? 'text-green-600' :
                            performance.color === 'red' ? 'text-red-600' : 'text-blue-600'
                          }`}>
                            <PerformanceIcon className="w-3 h-3" />
                            {t(`savings.${performance.status}`)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            
            {/* Expert Consultation Call to Action */}
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border border-blue-200 dark:border-blue-800 rounded-xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0">
                  <DollarSign className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    {t('savings.expert_consultation')}
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                    {t('savings.need_help')}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    {t('savings.get_professional_advice')}
                  </p>
                </div>
              </div>
              
              {/* Contact Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleContactWhatsApp}
                  className="flex-1"
                  data-testid="button-contact-whatsapp"
                >
                  <MessageCircle className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('savings.contact_via_whatsapp')}
                </Button>
                <Button 
                  onClick={handleContactExpert}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-contact-email"
                >
                  <Mail className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('savings.contact_via_email')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Savings Goals */}
        <Card data-testid="card-savings-goals">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('savings.savings_goals')}</CardTitle>
              <PremiumGate
                isBlocked={checkLimit('savingsGoals', savingsGoals?.length || 0).isBlocked}
                currentCount={savingsGoals?.length || 0}
                limit={checkLimit('savingsGoals', 0).limit || 3}
                featureName={t('savings.feature_name')}
              >
                <AddSavingsDialog 
                  trigger={
                    <Button data-testid="button-add-savings-goal">
                      <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('savings.add_goal')}
                    </Button>
                  }
                />
              </PremiumGate>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {!savingsGoals || savingsGoals.length === 0 ? (
                <div className="text-center py-8">
                  <PiggyBank className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">{t('savings.no_savings_goals_yet')}</p>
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
                        <Progress value={Math.min(percentage, 100)} className="h-3" />
                      </div>
                      
                      {/* Additional Info */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {monthsRemaining > 0 && (
                          <div>
                            <span className="text-muted-foreground">{t('savings.months_remaining')}: </span>
                            <span className="font-medium">{monthsRemaining}</span>
                          </div>
                        )}
                        {monthlyNeeded > 0 && (
                          <div>
                            <span className="text-muted-foreground">{t('savings.monthly_needed')}: </span>
                            <span className="font-medium">{formatCurrency(monthlyNeeded)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Bottom Upgrade CTA */}
        <div className="mt-8">
          <CompactUpgradeButton />
        </div>
      </div>
    </div>
  );
}