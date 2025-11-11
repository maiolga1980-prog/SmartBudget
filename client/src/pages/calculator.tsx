import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { Calculator as CalculatorIcon, TrendingUp, DollarSign, Percent, Target } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

type CompoundFrequency = 'monthly' | 'quarterly' | 'annual';

interface YearlyData {
  year: number;
  totalValue: number;
  contributions: number;
  interest: number;
}

export default function Calculator() {
  const { t } = useTranslation();
  const [initialInvestment, setInitialInvestment] = useState<number | string>(10000);
  const [monthlyInvestment, setMonthlyInvestment] = useState<number | string>(1000);
  const [annualReturn, setAnnualReturn] = useState<number | string>(7);
  const [periodYears, setPeriodYears] = useState<number | string>(10);
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>('monthly');
  const [results, setResults] = useState<YearlyData[] | null>(null);

  const calculateInvestment = () => {
    const P = Number(initialInvestment) || 0;
    const PMT = Number(monthlyInvestment) || 0;
    const r = (Number(annualReturn) || 0) / 100;
    const t = Number(periodYears) || 0;

    if (t <= 0 || r < 0) {
      return;
    }

    const yearlyData: YearlyData[] = [];
    
    // Calculate compound frequency factor
    let n: number;
    switch (compoundFrequency) {
      case 'monthly':
        n = 12;
        break;
      case 'quarterly':
        n = 4;
        break;
      case 'annual':
        n = 1;
        break;
    }

    // CRITICAL: Use effective monthly rate for accurate compound interest calculation
    // Formula: (1 + r/n)^(n/12) - 1
    const effectiveMonthlyRate = Math.pow(1 + r / n, n / 12) - 1;

    for (let year = 1; year <= t; year++) {
      const months = year * 12;
      
      // Future value of initial investment
      const FV_initial = P * Math.pow(1 + effectiveMonthlyRate, months);
      
      // Future value of monthly contributions (annuity formula)
      const FV_contributions = PMT * ((Math.pow(1 + effectiveMonthlyRate, months) - 1) / effectiveMonthlyRate);
      
      const totalValue = FV_initial + FV_contributions;
      const contributions = P + (PMT * months);
      const interest = totalValue - contributions;

      yearlyData.push({
        year,
        totalValue: Math.round(totalValue * 100) / 100,
        contributions: Math.round(contributions * 100) / 100,
        interest: Math.round(interest * 100) / 100,
      });
    }

    setResults(yearlyData);
  };

  const finalResults = results?.[results.length - 1];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-calculator">
      {/* Hero Section */}
      <div className="text-center mb-8 lg:mb-12">
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-3 lg:mb-4 bg-gradient-to-r from-primary via-blue-500 to-purple-500 bg-clip-text text-transparent">
          {t('calculator.smart_investment_calculator')}
        </h1>
        <p className="text-sm sm:text-base lg:text-lg text-muted-foreground max-w-2xl mx-auto px-4">
          {t('calculator.plan_your_financial_future')}
        </p>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
        {/* Input Card */}
        <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-calculator-inputs">
          <CardHeader className="bg-gradient-to-r from-primary via-blue-500 to-purple-500 p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl lg:text-2xl">
              <CalculatorIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              <span className="text-white">{t('calculator.investment_parameters')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 lg:p-6">
            <div className="grid grid-cols-1 gap-4 lg:gap-6">
              {/* Initial Investment */}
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

              {/* Monthly Investment */}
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

              {/* Annual Return */}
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

              {/* Period */}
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

              {/* Compound Frequency */}
              <div>
                <Label htmlFor="compound-frequency" className="block text-xs sm:text-sm font-medium text-foreground mb-2">
                  {t('calculator.compound_frequency')}
                </Label>
                <Select value={compoundFrequency} onValueChange={(value) => setCompoundFrequency(value as CompoundFrequency)}>
                  <SelectTrigger id="compound-frequency" className="text-sm sm:text-base" data-testid="select-compound-frequency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">{t('calculator.monthly')}</SelectItem>
                    <SelectItem value="quarterly">{t('calculator.quarterly')}</SelectItem>
                    <SelectItem value="annual">{t('calculator.annual')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Calculate Button */}
              <Button 
                onClick={calculateInvestment} 
                className="w-full text-base sm:text-lg py-5 lg:py-6 bg-gradient-to-r from-primary via-blue-500 to-purple-500 hover:opacity-90 transition-opacity"
                data-testid="button-calculate"
              >
                <CalculatorIcon className="w-4 h-4 sm:w-5 sm:h-5 ltr:mr-2 rtl:ml-2" />
                {t('calculator.calculate_now')}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Card */}
        {results && finalResults && (
          <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-calculator-results">
            <CardHeader className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 p-4 lg:p-6">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl lg:text-2xl text-white">
                <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                {t('calculator.investment_results')}
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 lg:p-6">
              <div className="grid grid-cols-1 gap-4 lg:gap-6">
                {/* Final Value */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 p-4 lg:p-6 rounded-lg border-2 border-green-200 dark:border-green-800">
                  <div className="flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />
                    <p className="text-xs sm:text-sm text-muted-foreground">{t('calculator.final_value')}</p>
                  </div>
                  <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-green-600 dark:text-green-400" data-testid="text-final-value">
                    {formatCurrency(finalResults.totalValue)}
                  </p>
                </div>

                {/* Total Contributions */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 p-4 lg:p-6 rounded-lg border-2 border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                    <p className="text-xs sm:text-sm text-muted-foreground">{t('calculator.total_contributions')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-total-contributions">
                    {formatCurrency(finalResults.contributions)}
                  </p>
                </div>

                {/* Interest Earned */}
                <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950 dark:to-pink-950 p-4 lg:p-6 rounded-lg border-2 border-purple-200 dark:border-purple-800">
                  <div className="flex items-center gap-2 mb-2">
                    <Percent className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 dark:text-purple-400" />
                    <p className="text-xs sm:text-sm text-muted-foreground">{t('calculator.interest_earned')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl lg:text-3xl font-bold text-purple-600 dark:text-purple-400" data-testid="text-interest-earned">
                    {formatCurrency(finalResults.interest)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Growth Chart */}
      {results && results.length > 0 && (
        <Card className="mt-6 lg:mt-8 max-w-6xl mx-auto border-2 shadow-xl" data-testid="card-growth-chart">
          <CardHeader className="p-4 lg:p-6">
            <CardTitle className="text-lg sm:text-xl lg:text-2xl">{t('calculator.growth_over_time')}</CardTitle>
          </CardHeader>
          <CardContent className="p-2 sm:p-4 lg:p-6">
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={results}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis 
                  dataKey="year" 
                  label={{ value: t('calculator.year'), position: 'insideBottom', offset: -5 }}
                />
                <YAxis 
                  tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                />
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value)}
                  labelFormatter={(label) => `${t('calculator.year')} ${label}`}
                />
                <Legend />
                <Line 
                  type="monotone" 
                  dataKey="totalValue" 
                  stroke="#10b981" 
                  strokeWidth={3}
                  name={t('calculator.total_value')}
                  dot={{ r: 4 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="contributions" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  name={t('calculator.contributions')}
                  dot={{ r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="interest" 
                  stroke="#a855f7" 
                  strokeWidth={2}
                  name={t('calculator.interest')}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {/* CTA Section */}
      <div className="mt-8 lg:mt-12 text-center max-w-3xl mx-auto bg-gradient-to-r from-primary/10 via-blue-500/10 to-purple-500/10 p-6 lg:p-8 rounded-lg border-2 border-primary/20">
        <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold mb-3 lg:mb-4">
          {t('calculator.start_investing_today')}
        </h2>
        <p className="text-sm sm:text-base lg:text-lg text-muted-foreground mb-4 lg:mb-6 px-4">
          {t('calculator.use_smartbudget_to_track')}
        </p>
        <Button 
          size="lg" 
          className="text-base sm:text-lg px-6 lg:px-8 py-5 lg:py-6 bg-gradient-to-r from-primary via-blue-500 to-purple-500 hover:opacity-90 transition-opacity"
          data-testid="button-get-started"
        >
          {t('calculator.get_started_now')}
        </Button>
      </div>
    </div>
  );
}
