import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { 
  Calculator as CalculatorIcon, 
  Save, 
  Download, 
  TrendingUp, 
  Target, 
  Users, 
  Star, 
  Zap,
  DollarSign,
  PiggyBank,
  Crown,
  Sparkles
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { apiRequest } from "@/lib/queryClient";

interface CalculationResult {
  totalAmount: number;
  totalInvestment: number;
  totalInterest: number;
  yearlyBreakdown: {
    year: number;
    invested: number;
    total: number;
    growth: number;
  }[];
}

export default function Calculator() {
  const { t, i18n } = useTranslation();
  const [initialInvestment, setInitialInvestment] = useState<number | string>(10000);
  const [monthlyInvestment, setMonthlyInvestment] = useState<number | string>(1000);
  const [annualReturn, setAnnualReturn] = useState<number | string>(7);
  const [periodYears, setPeriodYears] = useState<number | string>(10);
  const [compoundFrequency, setCompoundFrequency] = useState(12);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const formatCurrency = (amount: number) => {
    // Dynamic locale based on current language
    const localeMap: { [key: string]: string } = {
      'he': 'he-IL',
      'en': 'en-US',
      'ru': 'ru-RU'
    };
    const currentLocale = localeMap[i18n.language] || 'he-IL';
    
    return new Intl.NumberFormat(currentLocale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateCompoundInterest = () => {
    // Input validation and normalization
    const principal = Math.max(0, Number(initialInvestment) || 0);
    const monthlyContribution = Math.max(0, Number(monthlyInvestment) || 0);
    const annualRate = Math.min(Math.max(0, Number(annualReturn) || 0), 100) / 100; // Clamp between 0-100%
    const years = Math.max(1, Number(periodYears) || 1);
    const frequency = compoundFrequency; // Use selected compound frequency

    // Calculate effective monthly rate from annual rate and compound frequency
    // Formula: effective_monthly_rate = (1 + r/n)^(n/12) - 1
    // where r = annual rate, n = compound frequency per year
    const periodicRate = annualRate / frequency;
    const effectiveMonthlyRate = Math.pow(1 + periodicRate, frequency / 12) - 1;
    
    const totalMonths = years * 12;

    // Handle edge case where rate is 0
    let totalAmount: number;
    if (effectiveMonthlyRate === 0) {
      totalAmount = principal + (monthlyContribution * totalMonths);
    } else {
      // Calculate month by month using effective monthly rate
      // This ensures contributions are correctly weighted for the time they're invested
      let currentValue = principal;
      for (let month = 1; month <= totalMonths; month++) {
        // Apply interest first (on existing balance)
        currentValue = currentValue * (1 + effectiveMonthlyRate);
        // Then add monthly contribution (after interest applied)
        currentValue += monthlyContribution;
      }
      totalAmount = currentValue;
    }

    const totalInvested = principal + (monthlyContribution * totalMonths);
    const totalInterest = totalAmount - totalInvested;

    // Generate yearly breakdown
    let yearlyBreakdown: CalculationResult['yearlyBreakdown'] = [];
    let currentAmount = principal;
    let currentInvested = principal;

    for (let year = 1; year <= years; year++) {
      const yearStartAmount = currentAmount;
      const yearStartInvested = currentInvested;

      // Calculate month by month for this year
      for (let month = 1; month <= 12; month++) {
        // Apply interest first (on existing balance)
        currentAmount = currentAmount * (1 + effectiveMonthlyRate);
        // Then add monthly contribution (after interest applied)
        currentAmount += monthlyContribution;
        currentInvested += monthlyContribution;
      }

      const yearlyInvestment = currentInvested - yearStartInvested;
      const yearlyGrowth = currentAmount - yearStartAmount - yearlyInvestment;

      yearlyBreakdown.push({
        year,
        invested: yearlyInvestment,
        total: currentAmount,
        growth: yearlyGrowth,
      });
    }

    const calculationResult: CalculationResult = {
      totalAmount: Math.round(totalAmount * 100) / 100, // Round to 2 decimal places
      totalInvestment: totalInvested,
      totalInterest: Math.round(totalInterest * 100) / 100,
      yearlyBreakdown,
    };

    setResult(calculationResult);

    // Note: Usage tracking is now handled separately in handleCalculateClick
  };


  const handleCalculateClick = async () => {
    // Skip premium check for calculator for now
    
    try {
      // Track calculator usage BEFORE calculating
      await apiRequest('POST', '/api/calculator/track-usage');
      
      // Only calculate if tracking succeeded
      calculateCompoundInterest();
      
      // Invalidate usage limits to update UI
      // queryClient.invalidateQueries(['usage-limits']);
      
    } catch (error: any) {
      if (error.response?.data?.code === 'LIMIT_REACHED' || error.message?.includes('LIMIT_REACHED')) {
        alert(t('calculator.usage_limit_reached'));
      } else {
        console.error('Error tracking calculator usage:', error);
        alert('Error processing calculation. Please try again.');
      }
    }
  };

  // Real-time calculation when inputs change
  useEffect(() => {
    calculateCompoundInterest();
  }, [initialInvestment, monthlyInvestment, annualReturn, periodYears, compoundFrequency]);

  const handleSaveCalculation = () => {
    if (result) {
      const calculationData = {
        inputs: {
          initialInvestment,
          monthlyInvestment,
          annualReturn,
          periodYears,
          compoundFrequency,
        },
        result,
        timestamp: new Date().toISOString(),
      };
      
      // Save to localStorage for now
      const saved = JSON.parse(localStorage.getItem('savedCalculations') || '[]');
      saved.push(calculationData);
      localStorage.setItem('savedCalculations', JSON.stringify(saved));
      
      // Could show a toast notification here
      console.log('Calculation saved successfully');
    }
  };

  const handleExportPDF = () => {
    // For now, we'll create a simple text export
    // In a real application, you'd use a PDF generation library
    if (result) {
      const exportData = `
SmartBudget - Investment Calculation Report
==========================================

Input Parameters:
- Initial Investment: ${formatCurrency(Number(initialInvestment) || 0)}
- Monthly Investment: ${formatCurrency(Number(monthlyInvestment) || 0)}
- Annual Return: ${annualReturn}%
- Period: ${periodYears} years
- Compound Frequency: ${compoundFrequency === 12 ? 'Monthly' : compoundFrequency === 4 ? 'Quarterly' : 'Annually'}

Results:
- Total Amount: ${formatCurrency(result.totalAmount)}
- Total Investment: ${formatCurrency(result.totalInvestment)}
- Interest Profit: ${formatCurrency(result.totalInterest)}

Yearly Breakdown:
${result.yearlyBreakdown.map(year => 
  `Year ${year.year}: Investment: ${formatCurrency(year.invested)}, Total: ${formatCurrency(year.total)}, Growth: ${formatCurrency(year.growth)}`
).join('\n')}

Generated on: ${new Date().toLocaleDateString('he-IL')}
      `;

      const blob = new Blob([exportData], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `investment-calculation-${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-calculator">
      <div className="max-w-6xl mx-auto">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <div className="flex justify-center items-center mb-4">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-4 py-2 rounded-full text-sm font-medium">
              <Crown className="w-4 h-4" />
              {t('calculator.financial_freedom_calculator')}
            </div>
            <div className="ml-4">
              <CompactUpgradeButton />
            </div>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4" data-testid="text-calculator-title">
            {t('calculator.how_much_first_million')}
          </h1>
          <p className="text-xl text-muted-foreground mb-6 max-w-2xl mx-auto">
            {t('calculator.discover_compound_power')}
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground mb-8">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-500" />
              {t('calculator.accurate_calculation')}
            </div>
            <div className="flex items-center gap-1">
              <Zap className="w-4 h-4 text-blue-500" />
              {t('calculator.immediate_results')}
            </div>
            <div className="flex items-center gap-1">
              <Target className="w-4 h-4 text-green-500" />
              {t('calculator.smart_planning')}
            </div>
          </div>
        </div>

        {/* Calculator Form */}
        <div className="max-w-lg mx-auto">
          <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-calculator-inputs">
            <CardHeader className="bg-gradient-to-r from-primary via-blue-500 to-purple-500 p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl lg:text-2xl">
                <CalculatorIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                <span className="text-white">{t('calculator.smart_investment_calculator')}</span>
              </CardTitle>
              <p className="text-sm text-white/80">
                {t('calculator.enter_data_see_future')}
              </p>
            </CardHeader>
            <CardContent className="p-4 lg:p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                <div>
                  <Label htmlFor="initial-investment" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                    {t('calculator.initial_investment')}
                  </Label>
                  <Input
                    id="initial-investment"
                    type="number"
                    min="0"
                    step="100"
                    value={initialInvestment}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : e.target.value;
                      setInitialInvestment(val);
                    }}
                    onFocus={(e) => e.target.select()}
                    className="text-sm sm:text-base lg:text-lg"
                    data-testid="input-initial-investment"
                  />
                </div>

                <div>
                  <Label htmlFor="monthly-investment" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                    {t('calculator.monthly_investment')}
                  </Label>
                  <Input
                    id="monthly-investment"
                    type="number"
                    min="0"
                    step="50"
                    value={monthlyInvestment}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : e.target.value;
                      setMonthlyInvestment(val);
                    }}
                    onFocus={(e) => e.target.select()}
                    className="text-sm sm:text-base lg:text-lg"
                    data-testid="input-monthly-investment"
                  />
                </div>

                <div>
                  <Label htmlFor="annual-return" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                    {t('calculator.annual_return')}
                  </Label>
                  <div className="relative">
                    <Input
                      id="annual-return"
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={annualReturn}
                      onChange={(e) => {
                        const val = e.target.value === '' ? '' : e.target.value;
                        setAnnualReturn(val);
                      }}
                      onFocus={(e) => e.target.select()}
                      className="text-sm sm:text-base lg:text-lg pr-8"
                      data-testid="input-annual-return"
                    />
                    <span className="absolute right-3 rtl:right-auto rtl:left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="period-years" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                    {t('calculator.period_years')}
                  </Label>
                  <Input
                    id="period-years"
                    type="number"
                    min="1"
                    max="50"
                    value={periodYears}
                    onChange={(e) => {
                      const val = e.target.value === '' ? '' : e.target.value;
                      setPeriodYears(val);
                    }}
                    onFocus={(e) => e.target.select()}
                    className="text-sm sm:text-base lg:text-lg"
                    data-testid="input-period-years"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Growth Chart - Full Width Below */}
        {result && (
          <div className="mt-6 lg:mt-8">
            <Card className="border-2 shadow-xl" data-testid="card-growth-chart">
              <CardHeader className="p-4 lg:p-6">
                <CardTitle className="text-lg sm:text-xl lg:text-2xl">{t('calculator.growth_chart')}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 lg:p-6">
                <div className="h-64 sm:h-80 lg:h-96 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={result.yearlyBreakdown}
                      margin={{
                        top: 5,
                        right: 10,
                        left: 0,
                        bottom: 5,
                      }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="year" 
                        tick={{ fontSize: 10 }}
                        tickFormatter={(value) => `${t('calculator.year_short')} ${value}`}
                      />
                      <YAxis 
                        tick={{ fontSize: 10 }}
                        tickFormatter={(value) => formatCurrency(value)}
                      />
                      <Tooltip
                        formatter={(value: any, name: string) => [
                          formatCurrency(value),
                          name === 'total' ? t('calculator.total_value') : t('calculator.invested_amount')
                        ]}
                        labelFormatter={(label) => `${t('calculator.year')} ${label}`}
                        contentStyle={{
                          backgroundColor: 'var(--background)',
                          border: '1px solid var(--border)',
                          borderRadius: '8px'
                        }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="invested" 
                        stroke="#8B5CF6" 
                        strokeWidth={2}
                        dot={{ fill: '#8B5CF6', strokeWidth: 2, r: 4 }}
                        name="invested"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="total" 
                        stroke="#10B981" 
                        strokeWidth={3}
                        dot={{ fill: '#10B981', strokeWidth: 2, r: 5 }}
                        name="total"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Expert CTA */}
        <div className="mt-6 lg:mt-8">
          <Card className="border-2 shadow-xl bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-200 dark:border-green-800">
            <CardContent className="p-4 lg:p-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="flex-shrink-0">
                  <Users className="w-12 h-12 sm:w-16 sm:h-16 text-green-600 dark:text-green-400" />
                </div>
                <div className="flex-1 text-center sm:text-right">
                  <h3 className="text-lg sm:text-xl font-semibold text-green-800 dark:text-green-200 mb-2">
                    {t('calculator.want_to_reach')}
                  </h3>
                  <p className="text-sm sm:text-base text-green-700 dark:text-green-300 mb-2">
                    {t('calculator.get_help')}
                  </p>
                  <p className="text-xs sm:text-sm text-green-600 dark:text-green-400 font-medium">
                    {t('calculator.personal_consultation_text')}
                  </p>
                </div>
                <Link to="/about-expert">
                  <Button 
                    className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-3"
                    data-testid="button-contact-expert"
                  >
                    <Sparkles className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                    {t('calculator.learn_and_start')}
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
