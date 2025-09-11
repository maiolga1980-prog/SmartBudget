import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';
import { Link } from 'wouter';
import { 
  TrendingUp, 
  TrendingDown,
  Target,
  AlertTriangle,
  CheckCircle,
  MessageCircle,
  LineChart,
  DollarSign
} from 'lucide-react';

interface Investment {
  id: string;
  name: string;
  type: string;
  currentValue: number;
  targetValue: number;
  annualReturn: number;
  description: string;
  timeFrame: 'short' | 'long';
}

export default function Investments() {
  const { t } = useTranslation();

  const [investments] = useState<Investment[]>([
    {
      id: '1',
      name: 'Bank Savings Account',
      type: 'Short Term',
      currentValue: 52000,
      targetValue: 60000,
      annualReturn: 4.0,
      description: 'Short term savings account with low returns',
      timeFrame: 'short'
    },
    {
      id: '2', 
      name: 'Long Term Equity Fund',
      type: 'Long Term',
      currentValue: 148500,
      targetValue: 150000,
      annualReturn: 12.5,
      description: 'Long term equity fund investment',
      timeFrame: 'long'
    },
    {
      id: '3',
      name: 'Aggressive Stock Portfolio',
      type: 'Long Term', 
      currentValue: 85000,
      targetValue: 100000,
      annualReturn: 8.2,
      description: 'High return stock portfolio with selected growth stocks',
      timeFrame: 'long'
    },
    {
      id: '4',
      name: 'Conservative Bonds',
      type: 'Medium Term',
      currentValue: 25000,
      targetValue: 30000,
      annualReturn: 3.5,
      description: 'Safe government and corporate bonds',
      timeFrame: 'short'
    },
    {
      id: '5',
      name: 'Tech Growth Fund',
      type: 'Long Term',
      currentValue: 67000,
      targetValue: 80000,
      annualReturn: 15.8,
      description: 'Technology sector focused growth fund',
      timeFrame: 'long'
    }
  ]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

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

  const totalInvestments = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const averageReturn = investments.reduce((sum, inv) => sum + inv.annualReturn, 0) / investments.length;
  const underperformingCount = investments.filter(inv => inv.annualReturn < 5).length;

  return (
    <div className="container mx-auto px-4 py-6 max-w-7xl">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2" data-testid="text-investments-title">
              {t('investments.title')}
            </h1>
            <p className="text-muted-foreground">
              {t('investments.subtitle')}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-muted-foreground">{t('investments.total_value')}</div>
            <div className="text-2xl font-bold text-foreground">₪{formatCurrency(totalInvestments)}</div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <LineChart className="w-8 h-8 text-blue-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {averageReturn.toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">{t('investments.average_return')}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <Target className="w-8 h-8 text-green-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {investments.length}
              </div>
              <div className="text-sm text-muted-foreground">{t('investments.active_investments')}</div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-3" />
              <div className="text-2xl font-bold text-foreground mb-1">
                {underperformingCount}
              </div>
              <div className="text-sm text-muted-foreground">{t('investments.underperforming')}</div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Investment Cards */}
      <div className="space-y-4 mb-8">
        {investments.map((investment) => (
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
        ))}
      </div>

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
                <span>{t('investments.underperforming_investments')}: {underperformingCount}</span>
              </div>
              <div className="flex items-center space-x-2 rtl:space-x-reverse">
                <DollarSign className="w-4 h-4 text-green-600" />
                <span>{t('investments.improvement_potential')}</span>
              </div>
            </div>
          </div>

          <Link to="/about-expert">
            <Button 
              className="w-full sm:w-auto bg-orange-600 hover:bg-orange-700 text-white font-medium py-4 px-8 text-base md:text-lg"
              data-testid="button-investment-expert"
            >
              <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('investments.get_expert_help')}
            </Button>
          </Link>
          
          <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mt-3">
            {t('investments.expert_specialization')}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}