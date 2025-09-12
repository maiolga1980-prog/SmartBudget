import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";
import { useSavingsGoals, useInvestments } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { PiggyBank, TrendingUp, TrendingDown, Trophy, Plus, BarChart3, AlertTriangle, CheckCircle, Mail, MessageCircle, DollarSign } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AddSavingsDialog } from "@/components/add-savings-dialog";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";

export default function Savings() {
  const { t } = useTranslation();
  const { data: savingsGoals, isLoading: loadingSavings } = useSavingsGoals();
  const { data: investments, isLoading: loadingInvestments } = useInvestments();
  const { checkLimit } = usePremiumLimits();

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
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-savings-title">
                {t('savings.title')}
              </h2>
              <p className="text-muted-foreground" data-testid="text-savings-subtitle">
                {t('savings.subtitle')}
              </p>
            </div>
            <PremiumGate
              isBlocked={checkLimit('savingsGoals', savingsGoals?.length || 0).isBlocked}
              currentCount={savingsGoals?.length || 0}
              limit={checkLimit('savingsGoals', 0).limit || 3}
              featureName={t('savings.feature_name')}
            >
              <AddSavingsDialog />
            </PremiumGate>
          </div>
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
                      currentValue: 67000,
                      targetValue: 80000,
                      annualReturn: 15.8,
                      description: t('savings.tech_growth_desc'),
                      timeFrame: 'long'
                    }
                  ].map((investment, index) => {
                    const getReturnStatusColor = (returnRate: number) => {
                      if (returnRate < 5) {
                        return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800';
                      }
                      return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800';
                    };

                    const getReturnIcon = (returnRate: number) => {
                      return returnRate < 5 ? 
                        <TrendingDown className="w-4 h-4" /> : 
                        <TrendingUp className="w-4 h-4" />;
                    };

                    const getStatusBadge = (returnRate: number) => {
                      if (returnRate < 5) {
                        return (
                          <Badge className="bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-300">
                            <AlertTriangle className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                            {t('investments.needs_improvement')}
                          </Badge>
                        );
                      } else if (returnRate >= 5 && returnRate < 10) {
                        return (
                          <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-300">
                            <CheckCircle className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                            {t('investments.good')}
                          </Badge>
                        );
                      } else {
                        return (
                          <Badge className="bg-green-100 text-green-800 dark:bg-green-950/30 dark:text-green-300">
                            <CheckCircle className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                            {t('investments.excellent')}
                          </Badge>
                        );
                      }
                    };

                    const calculateProgress = (current: number, target: number) => {
                      return Math.min((current / target) * 100, 100);
                    };

                    return (
                      <Card key={investment.id} className="border-2 shadow-sm">
                        <CardHeader className="pb-3">
                          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <CardTitle className="text-lg font-semibold">
                                  {investment.name}
                                </CardTitle>
                                {getStatusBadge(investment.annualReturn)}
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {investment.description}
                              </p>
                            </div>
                            <div className="text-right sm:ml-4">
                              <div className="text-sm text-muted-foreground">{investment.type}</div>
                            </div>
                          </div>
                        </CardHeader>
                        
                        <CardContent className="pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                              <div className="text-sm text-muted-foreground mb-1">{t('investments.current_value')}</div>
                              <div className="text-xl font-bold text-foreground">
                                ₪{formatCurrency(investment.currentValue)}
                              </div>
                            </div>
                            
                            <div className="text-center p-4 bg-muted/50 rounded-lg">
                              <div className="text-sm text-muted-foreground mb-1">{t('investments.target_value')}</div>
                              <div className="text-xl font-bold text-foreground">
                                ₪{formatCurrency(investment.targetValue)}
                              </div>
                            </div>
                            
                            <div className={`text-center p-4 rounded-lg border ${getReturnStatusColor(investment.annualReturn)}`}>
                              <div className="text-sm text-muted-foreground mb-1">{t('investments.annual_return')}</div>
                              <div className="flex items-center justify-center space-x-2 rtl:space-x-reverse">
                                {getReturnIcon(investment.annualReturn)}
                                <span className="text-xl font-bold">
                                  {investment.annualReturn.toFixed(1)}%
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Progress Bar */}
                          <div className="mb-4">
                            <div className="flex justify-between text-sm text-muted-foreground mb-2">
                              <span>{t('investments.progress_to_target')}</span>
                              <span>{calculateProgress(investment.currentValue, investment.targetValue).toFixed(1)}%</span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                              <div 
                                className="bg-primary rounded-full h-2 transition-all duration-300" 
                                style={{ 
                                  width: `${Math.min(calculateProgress(investment.currentValue, investment.targetValue), 100)}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  
                  {/* Expert Consultation CTA */}
                  <Card className="border-2 shadow-xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20">
                    <CardHeader className="text-center">
                      <CardTitle className="flex items-center justify-center gap-2 text-xl md:text-2xl text-orange-800 dark:text-orange-200">
                        <TrendingUp className="w-6 h-6" />
                        {t('investments.expert_help_title')}
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="text-center p-6 md:p-8">
                      <p className="text-base md:text-lg text-orange-700 dark:text-orange-300 mb-6">
                        {t('investments.expert_help_subtitle')}
                      </p>
                      
                      <div className="bg-white dark:bg-card rounded-lg p-4 mb-6 border">
                        <div className="flex items-center justify-center space-x-4 rtl:space-x-reverse text-sm">
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                            <span>{t('investments.underperforming_investments')}: 2</span>
                          </div>
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <DollarSign className="w-4 h-4 text-green-600" />
                            <span>{t('investments.improvement_potential')}</span>
                          </div>
                        </div>
                      </div>

                      <Button 
                        className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-medium py-4 px-8 text-base md:text-lg"
                        onClick={() => window.location.href = '/about-expert'}
                        data-testid="button-investment-expert"
                      >
                        <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                        {t('investments.get_expert_help')}
                      </Button>
                      
                      {/* Additional expert consultation options */}
                      <div className="flex flex-col sm:flex-row gap-2 mt-4">
                        <Button 
                          onClick={handleContactExpert}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2"
                          data-testid="button-contact-email-consultation"
                        >
                          <Mail className="w-4 h-4" />
                          {t('savings.email')}
                        </Button>
                        <Button 
                          onClick={handleContactWhatsApp}
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-2"
                          data-testid="button-contact-whatsapp-consultation"
                        >
                          <span className="w-4 h-4">📱</span>
                          {t('savings.whatsapp')}
                        </Button>
                      </div>
                      
                      <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mt-3">
                        {t('investments.expert_specialization')}
                      </p>
                    </CardContent>
                  </Card>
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
                          
                          {/* Current Value Display with Color Coding */}
                          <div className={`rounded-lg p-3 mb-2 border ${returnRate < 5 ? 'bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800'}`}>
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-muted-foreground">
                                {t('savings.current_value')}
                              </span>
                              <span className="text-lg font-bold text-foreground">
                                {formatCurrency(currentAmount)}
                              </span>
                            </div>
                            
                            {/* Performance indicator with color coding */}
                            <div className="flex items-center gap-2 mt-2">
                              <PerformanceIcon 
                                className={`w-4 h-4 ${returnRate < 5 ? 'text-red-600' : 'text-green-600'}`}
                              />
                              <Badge 
                                variant={returnRate < 5 ? 'destructive' : 'default'}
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
              
              {/* Expert Consultation CTA for existing users */}
              {investments && investments.length > 0 && (
                <Card className="border-2 shadow-xl bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-950/20 dark:to-red-950/20" data-testid="card-expert-consultation-existing">
                  <CardHeader className="text-center">
                    <CardTitle className="flex items-center justify-center gap-2 text-xl md:text-2xl text-orange-800 dark:text-orange-200">
                      <TrendingUp className="w-6 h-6" />
                      {t('investments.expert_help_title')}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-center p-6 md:p-8">
                    <p className="text-base md:text-lg text-orange-700 dark:text-orange-300 mb-6">
                      {t('investments.expert_help_subtitle')}
                    </p>
                    
                    <div className="bg-white dark:bg-card rounded-lg p-4 mb-6 border">
                      <div className="flex items-center justify-center space-x-4 rtl:space-x-reverse text-sm">
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                          <span>{t('investments.underperforming_investments')}: {investments.filter(inv => parseFloat(inv.annualReturn) < 5).length}</span>
                        </div>
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <DollarSign className="w-4 h-4 text-green-600" />
                          <span>{t('investments.improvement_potential')}</span>
                        </div>
                      </div>
                    </div>

                    <Button 
                      className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-medium py-4 px-8 text-base md:text-lg"
                      onClick={() => window.location.href = '/about-expert'}
                      data-testid="button-investment-expert-existing"
                    >
                      <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('investments.get_expert_help')}
                    </Button>
                    
                    <div className="flex flex-col sm:flex-row gap-2 mt-4">
                      <Button 
                        onClick={handleContactExpert}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                        data-testid="button-contact-email-consultation-existing"
                      >
                        <Mail className="w-4 h-4" />
                        {t('savings.email')}
                      </Button>
                      <Button 
                        onClick={handleContactWhatsApp}
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2"
                        data-testid="button-contact-whatsapp-consultation-existing"
                      >
                        <span className="w-4 h-4">📱</span>
                        {t('savings.whatsapp')}
                      </Button>
                    </div>
                    
                    <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mt-3">
                      {t('investments.expert_specialization')}
                    </p>
                  </CardContent>
                </Card>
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
