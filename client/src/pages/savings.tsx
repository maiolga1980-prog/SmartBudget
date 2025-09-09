import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";
import { useSavingsGoals, useInvestments } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { PiggyBank, TrendingUp, Trophy, Plus, BarChart3, AlertTriangle, CheckCircle, Mail } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

export default function Savings() {
  const { t } = useTranslation();
  const { data: savingsGoals, isLoading: loadingSavings } = useSavingsGoals();
  const { data: investments, isLoading: loadingInvestments } = useInvestments();

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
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

  // mailto link for expert consultation
  const handleContactExpert = () => {
    const subject = encodeURIComponent(t('savings.expert_consultation') + " - " + t('savings.investments'));
    
    // Get current language to determine greeting
    const currentLang = i18n.language;
    const greeting = currentLang === 'he' ? 'שלום,' : 
                    currentLang === 'ru' ? 'Здравствуйте,' : 'Hello,';
    
    const needHelp = currentLang === 'he' ? 'אני זקוק לייעוץ פיננסי בנוגע להשקעות שלי.' :
                    currentLang === 'ru' ? 'Мне нужна финансовая консультация по моим инвестициям.' :
                    'I need financial consultation regarding my investments.';
    
    const currentDetails = currentLang === 'he' ? 'פרטי ההשקעות הנוכחיים:' :
                          currentLang === 'ru' ? 'Текущие детали инвестиций:' :
                          'Current investment details:';
    
    const totalInvestments = currentLang === 'he' ? 'סך השקעות:' :
                            currentLang === 'ru' ? 'Общая сумма инвестиций:' :
                            'Total investments:';
    
    const targetInvestments = currentLang === 'he' ? 'יעד השקעות:' :
                             currentLang === 'ru' ? 'Цель инвестиций:' :
                             'Investment target:';
    
    const numberOfAccounts = currentLang === 'he' ? 'מספר חשבונות:' :
                            currentLang === 'ru' ? 'Количество счетов:' :
                            'Number of accounts:';
    
    const meetingRequest = currentLang === 'he' ? 'אשמח לקבוע פגישה לייעוץ.' :
                          currentLang === 'ru' ? 'Буду рад назначить встречу для консультации.' :
                          'I would like to schedule a consultation meeting.';
    
    const thanks = currentLang === 'he' ? 'תודה' :
                  currentLang === 'ru' ? 'Спасибо' :
                  'Thank you';

    const body = encodeURIComponent(`${greeting}

${needHelp}

${currentDetails}
- ${totalInvestments} ${formatCurrency(totalInvestmentValue)}
- ${targetInvestments} ${formatCurrency(totalInvestmentTarget)}
- ${numberOfAccounts} ${investments?.length || 0}

${meetingRequest}

${thanks}`);
    
    window.open(`mailto:finolga10@gmail.com?subject=${subject}&body=${body}`, '_blank');
  };

  // WhatsApp contact function
  const handleContactWhatsApp = () => {
    const currentLang = i18n.language;
    
    const greeting = currentLang === 'he' ? 'שלום!' : 
                    currentLang === 'ru' ? 'Здравствуйте!' : 'Hello!';
    
    const needHelp = currentLang === 'he' ? 'אני זקוק לייעוץ פיננסי בנוגע להשקעות שלי.' :
                    currentLang === 'ru' ? 'Мне нужна финансовая консультация по моим инвестициям.' :
                    'I need financial consultation regarding my investments.';
    
    const currentDetails = currentLang === 'he' ? '📊 פרטי ההשקעות שלי:' :
                          currentLang === 'ru' ? '📊 Мои инвестиционные данные:' :
                          '📊 My investment details:';
    
    const totalInvestments = currentLang === 'he' ? '💰 סך השקעות:' :
                            currentLang === 'ru' ? '💰 Общая сумма инвестиций:' :
                            '💰 Total investments:';
    
    const targetInvestments = currentLang === 'he' ? '🎯 יעד השקעות:' :
                             currentLang === 'ru' ? '🎯 Цель инвестиций:' :
                             '🎯 Investment target:';
    
    const numberOfAccounts = currentLang === 'he' ? '📈 מספר חשבונות:' :
                            currentLang === 'ru' ? '📈 Количество счетов:' :
                            '📈 Number of accounts:';
    
    const meetingRequest = currentLang === 'he' ? 'אשמח לקבוע פגישה לייעוץ מקצועי 📅' :
                          currentLang === 'ru' ? 'Буду рад назначить встречу для профессиональной консультации 📅' :
                          'I would like to schedule a professional consultation meeting 📅';

    const whatsappMessage = encodeURIComponent(`${greeting}

${needHelp}

${currentDetails}
${totalInvestments} ${formatCurrency(totalInvestmentValue)}
${targetInvestments} ${formatCurrency(totalInvestmentTarget)}
${numberOfAccounts} ${investments?.length || 0}

${meetingRequest}`);
    
    // WhatsApp business number
    const phoneNumber = "972528028352";
    window.open(`https://wa.me/${phoneNumber}?text=${whatsappMessage}`, '_blank');
  };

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

        {/* Investment Tracking */}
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
                <div className="text-center py-8">
                  <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                    <div className="flex items-center justify-center mb-4">
                      <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                        <BarChart3 className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      {t('savings.expert_consultation')}
                    </h3>
                    <p className="text-muted-foreground mb-6">{t('savings.need_help')}</p>
                    <div className="flex flex-col sm:flex-row gap-3 justify-center">
                      <Button 
                        onClick={handleContactExpert}
                        className="flex items-center gap-2"
                        data-testid="button-contact-email"
                      >
                        <Mail className="w-4 h-4" />
                        {t('savings.contact_via_email')}
                      </Button>
                      <Button 
                        onClick={handleContactWhatsApp}
                        variant="outline"
                        className="flex items-center gap-2"
                        data-testid="button-contact-whatsapp"
                      >
                        <span className="w-4 h-4">📱</span>
                        {t('savings.contact_via_whatsapp')}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                investments.map((investment, index) => {
                  const currentAmount = parseFloat(investment.currentAmount);
                  const initialAmount = parseFloat(investment.initialAmount);
                  const targetAmount = parseFloat(investment.targetAmount || "0");
                  const returnRate = parseFloat(investment.annualReturn);
                  
                  const performance = getPerformanceStatus(returnRate);
                  const PerformanceIcon = performance.icon;
                  
                  const profitLoss = currentAmount - initialAmount;
                  const profitLossPercentage = initialAmount > 0 ? (profitLoss / initialAmount) * 100 : 0;

                  return (
                    <div key={investment.id} className="border border-border rounded-lg p-4" data-testid={`item-investment-${index}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-foreground">{investment.name}</h4>
                            <Badge 
                              variant={investment.accountType === 'long_term' ? 'default' : 'secondary'}
                              data-testid={`badge-account-type-${index}`}
                            >
                              {t(`savings.${investment.accountType}`)}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{investment.description}</p>
                          
                          {/* Current Value Display */}
                          <div className="bg-muted/30 rounded-lg p-3 mb-2">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-muted-foreground">
                                {t('savings.current_value')}
                              </span>
                              <span className="text-lg font-bold text-foreground">
                                {formatCurrency(currentAmount)}
                              </span>
                            </div>
                            
                            {/* Performance indicator */}
                            <div className="flex items-center gap-2 mt-2">
                              <PerformanceIcon 
                                className={`w-4 h-4 text-${performance.color}-500`}
                              />
                              <Badge 
                                variant={performance.color === 'green' ? 'default' : performance.color === 'red' ? 'destructive' : 'secondary'}
                                data-testid={`badge-performance-${index}`}
                              >
                                {returnRate.toFixed(1)}% {t(`savings.${performance.status}`)}
                              </Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Investment Progress */}
                      {targetAmount > 0 && (
                        <div className="mb-4">
                          <div className="flex justify-between text-sm text-muted-foreground mb-2">
                            <span>{t('savings.current_value')}</span>
                            <span>{t('savings.target_value')}: {formatCurrency(targetAmount)}</span>
                          </div>
                          <Progress 
                            value={targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0} 
                            className="h-3" 
                          />
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className={`flex items-center gap-1 ${profitLoss >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          <span>{profitLoss >= 0 ? '+' : ''}{formatCurrency(profitLoss)}</span>
                          <span>({profitLossPercentage >= 0 ? '+' : ''}{profitLossPercentage.toFixed(1)}%)</span>
                        </div>
                        <span className="text-muted-foreground">
                          {t('savings.annual_return')}: {returnRate.toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
              
              {/* Expert Consultation Section - Always visible when there are investments */}
              {investments && investments.length > 0 && (
                <div className="mt-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-6 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground mb-2 flex items-center gap-2">
                        <Mail className="w-5 h-5 text-blue-600" />
                        {t('savings.expert_consultation')}
                      </h3>
                      <p className="text-muted-foreground">{t('savings.get_professional_advice')}</p>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <Button 
                        onClick={handleContactExpert}
                        size="sm"
                        className="flex items-center gap-2"
                        data-testid="button-contact-email-investments"
                      >
                        <Mail className="w-4 h-4" />
                        {t('savings.email')}
                      </Button>
                      <Button 
                        onClick={handleContactWhatsApp}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                        data-testid="button-contact-whatsapp-investments"
                      >
                        <span className="w-4 h-4">📱</span>
                        {t('savings.whatsapp')}
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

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
