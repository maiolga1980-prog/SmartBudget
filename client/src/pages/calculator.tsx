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
  Sparkles,
  ArrowUpRight,
  ArrowDownRight,
  Wallet
} from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { apiRequest } from "@/lib/queryClient";
import { useQuery } from "@tanstack/react-query";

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

  // Fetch real user financial data
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery<{
    monthlyIncome: number;
    monthlyExpenses: number;
    totalBalance: number;
    totalSavings: number;
  }>({
    queryKey: ['/api/dashboard/summary'],
  });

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

    // Calculate rate per period based on selected frequency
    const periodicRate = annualRate / frequency;
    const totalPeriods = years * frequency;
    
    // For monthly contributions, we need to calculate how many contributions per compound period
    const monthlyRate = annualRate / 12;
    const totalMonths = years * 12;

    // Handle edge case where rate is 0
    let totalAmount: number;
    if (periodicRate === 0) {
      totalAmount = principal + (monthlyContribution * totalMonths);
    } else {
      // Future Value formula for compound interest with regular payments
      // Since contributions are monthly but compounding may vary, we calculate month by month
      let currentValue = principal;
      for (let month = 1; month <= totalMonths; month++) {
        // Add monthly contribution
        currentValue += monthlyContribution;
        
        // Apply compound interest at the appropriate frequency
        // Check if this month marks a compound period
        if (frequency === 12 || // Monthly: compound every month
            (frequency === 4 && month % 3 === 0) || // Quarterly: every 3 months
            (frequency === 1 && month % 12 === 0)) { // Annually: every 12 months
          currentValue = currentValue * (1 + periodicRate);
        }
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
        // Add monthly contribution first
        currentAmount += monthlyContribution;
        currentInvested += monthlyContribution;
        
        // Apply compound interest at the appropriate frequency
        const totalMonthsSoFar = (year - 1) * 12 + month;
        if (frequency === 12 || // Monthly: compound every month
            (frequency === 4 && totalMonthsSoFar % 3 === 0) || // Quarterly: every 3 months
            (frequency === 1 && totalMonthsSoFar % 12 === 0)) { // Annually: every 12 months
          currentAmount = currentAmount * (1 + periodicRate);
        }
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

  // Update calculator inputs with real data when dashboard data loads
  useEffect(() => {
    if (dashboardData && !isDashboardLoading) {
      // Set monthly investment based on net cashflow (income - expenses)
      const netCashflow = dashboardData.monthlyIncome - dashboardData.monthlyExpenses;
      if (netCashflow > 0) {
        setMonthlyInvestment(Math.round(netCashflow * 0.3)); // Suggest saving 30% of net income
      }
      
      // Set initial investment based on current savings
      if (dashboardData.totalSavings > 0) {
        setInitialInvestment(Math.round(dashboardData.totalSavings));
      }
    }
  }, [dashboardData, isDashboardLoading]);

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

        {/* Mobile: Two columns layout */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:gap-8">
          {/* Left Column: Real Financial Data */}
          <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-real-data">
            <CardHeader className="p-3 sm:p-4 lg:p-6 bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
              <CardTitle className="flex items-center gap-1 sm:gap-2 text-sm sm:text-lg lg:text-2xl">
                <Wallet className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-green-600" />
                <span className="hidden sm:inline">{t('calculator.your_data')}</span>
                <span className="sm:hidden">{t('calculator.data')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6 space-y-3 sm:space-y-4">
              {isDashboardLoading ? (
                <div className="text-center text-muted-foreground py-8">
                  <div className="animate-spin w-6 h-6 sm:w-8 sm:h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                  <p className="text-xs sm:text-sm">{t('common.loading')}</p>
                </div>
              ) : dashboardData ? (
                <>
                  {/* Monthly Income */}
                  <div className="bg-green-50 dark:bg-green-950 rounded-lg p-2 sm:p-3 lg:p-4" data-testid="card-monthly-income">
                    <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
                      <ArrowUpRight className="w-3 h-3 sm:w-4 sm:h-4 text-green-600" />
                      <p className="text-[10px] sm:text-xs lg:text-sm text-green-700 dark:text-green-300 font-medium">
                        {t('calculator.monthly_income')}
                      </p>
                    </div>
                    <p className="text-sm sm:text-lg lg:text-2xl font-bold text-green-600" data-testid="text-real-income">
                      {formatCurrency(dashboardData.monthlyIncome)}
                    </p>
                  </div>

                  {/* Monthly Expenses */}
                  <div className="bg-red-50 dark:bg-red-950 rounded-lg p-2 sm:p-3 lg:p-4" data-testid="card-monthly-expenses">
                    <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
                      <ArrowDownRight className="w-3 h-3 sm:w-4 sm:h-4 text-red-600" />
                      <p className="text-[10px] sm:text-xs lg:text-sm text-red-700 dark:text-red-300 font-medium">
                        {t('calculator.monthly_expenses')}
                      </p>
                    </div>
                    <p className="text-sm sm:text-lg lg:text-2xl font-bold text-red-600" data-testid="text-real-expenses">
                      {formatCurrency(dashboardData.monthlyExpenses)}
                    </p>
                  </div>

                  {/* Net Cashflow */}
                  <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-2 sm:p-3 lg:p-4" data-testid="card-net-cashflow">
                    <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
                      <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                      <p className="text-[10px] sm:text-xs lg:text-sm text-blue-700 dark:text-blue-300 font-medium">
                        {t('calculator.net_cashflow')}
                      </p>
                    </div>
                    <p className="text-sm sm:text-lg lg:text-2xl font-bold text-blue-600" data-testid="text-net-cashflow">
                      {formatCurrency(dashboardData.monthlyIncome - dashboardData.monthlyExpenses)}
                    </p>
                  </div>

                  {/* Total Savings */}
                  <div className="bg-purple-50 dark:bg-purple-950 rounded-lg p-2 sm:p-3 lg:p-4" data-testid="card-total-savings">
                    <div className="flex items-center gap-1 sm:gap-2 mb-1 sm:mb-2">
                      <PiggyBank className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
                      <p className="text-[10px] sm:text-xs lg:text-sm text-purple-700 dark:text-purple-300 font-medium">
                        {t('calculator.total_savings')}
                      </p>
                    </div>
                    <p className="text-sm sm:text-lg lg:text-2xl font-bold text-purple-600" data-testid="text-real-savings">
                      {formatCurrency(dashboardData.totalSavings)}
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center text-muted-foreground py-8">
                  <Wallet className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-xs sm:text-sm">{t('calculator.no_data_yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Column: Calculator Results */}
          <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-calculator-form">
            <CardHeader className="p-3 sm:p-4 lg:p-6 bg-gradient-to-r from-green-50 via-blue-50 to-purple-50 dark:from-green-950 dark:via-blue-950 dark:to-purple-950">
              <CardTitle className="flex items-center gap-1 sm:gap-2 text-sm sm:text-lg lg:text-2xl">
                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6 text-green-600" />
                <span className="hidden sm:inline">{t('calculator.your_results')}</span>
                <span className="sm:hidden">{t('calculator.results')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-3 sm:p-4 lg:p-6">
              {result ? (
                <div className="space-y-3 sm:space-y-4 lg:space-y-6">
                  {/* Summary Cards */}
                  <div className="space-y-2 sm:space-y-3 lg:space-y-4">
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-lg sm:rounded-xl p-3 sm:p-4 lg:p-6 shadow-lg">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 sm:gap-2 mb-1 sm:mb-2">
                          <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 lg:w-6 lg:h-6" />
                          <p className="text-[10px] sm:text-xs lg:text-sm font-medium">
                            {t('calculator.total_end_period')}
                          </p>
                        </div>
                        <p className="text-lg sm:text-2xl lg:text-3xl font-bold mb-1 sm:mb-2" data-testid="text-total-amount">
                          {formatCurrency(result.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 sm:gap-3 lg:gap-4">
                      <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-blue-950 dark:to-indigo-950 border border-blue-200 dark:border-blue-800 rounded-lg sm:rounded-xl p-2 sm:p-3 lg:p-4 text-center">
                        <div className="flex items-center justify-center gap-1 mb-1 sm:mb-2">
                          <PiggyBank className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600" />
                          <p className="text-[8px] sm:text-[10px] lg:text-xs text-blue-700 dark:text-blue-300 font-medium">
                            {t('calculator.total_investment')}
                          </p>
                        </div>
                        <p className="text-xs sm:text-lg lg:text-xl font-bold text-blue-600" data-testid="text-total-investment">
                          {formatCurrency(result.totalInvestment)}
                        </p>
                      </div>
                      <div className="bg-gradient-to-br from-purple-50 to-violet-100 dark:from-purple-950 dark:to-violet-950 border border-purple-200 dark:border-purple-800 rounded-lg sm:rounded-xl p-2 sm:p-3 lg:p-4 text-center">
                        <div className="flex items-center justify-center gap-1 mb-1 sm:mb-2">
                          <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 text-purple-600" />
                          <p className="text-[8px] sm:text-[10px] lg:text-xs text-purple-700 dark:text-purple-300 font-medium">
                            {t('calculator.interest_profit')}
                          </p>
                        </div>
                        <p className="text-xs sm:text-lg lg:text-xl font-bold text-purple-600" data-testid="text-interest-profit">
                          {formatCurrency(result.totalInterest)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center text-muted-foreground py-8 sm:py-12">
                  <CalculatorIcon className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2 opacity-50" />
                  <p className="text-xs sm:text-sm">{t('calculator.no_calculation_yet')}</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Full Width Calculator Form (below the two columns) */}
        <div className="mt-6 lg:mt-8">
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

                <div>
                  <Label htmlFor="compound-frequency" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                    {t('calculator.compound_frequency')}
                  </Label>
                  <Select
                    value={compoundFrequency.toString()}
                    onValueChange={(value) => setCompoundFrequency(Number(value))}
                    data-testid="select-compound-frequency"
                  >
                    <SelectTrigger className="text-sm sm:text-base">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">{t('calculator.monthly')}</SelectItem>
                      <SelectItem value="4">{t('calculator.quarterly')}</SelectItem>
                      <SelectItem value="1">{t('calculator.annually')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-end">
                  <Button 
                    onClick={handleCalculateClick} 
                    disabled={false}
                    className="w-full bg-gradient-to-r from-primary to-blue-600 hover:from-primary hover:to-blue-700 text-white font-medium py-2 sm:py-3 text-sm sm:text-base lg:text-lg shadow-lg hover:shadow-xl transition-all duration-200 disabled:cursor-not-allowed"
                    data-testid="button-calculate"
                  >
                    <CalculatorIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                    {t('calculator.calculate_now_button')}
                  </Button>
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
