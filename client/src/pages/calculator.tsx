import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useTranslation } from "react-i18next";
import { Calculator as CalculatorIcon, TrendingUp, DollarSign, Target, Sparkles, Download, Save } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToast } from "@/hooks/use-toast";

type CompoundFrequency = 'monthly' | 'quarterly' | 'annual';

interface YearlyData {
  year: number;
  totalValue: number;
  contributions: number;
  interest: number;
}

export default function Calculator() {
  const { t } = useTranslation();
  const { toast } = useToast();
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

  // Auto-calculate when inputs change
  useEffect(() => {
    calculateInvestment();
  }, [initialInvestment, monthlyInvestment, annualReturn, periodYears, compoundFrequency]);

  const finalResults = results?.[results.length - 1];

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const handleContactExpert = () => {
    const phoneNumber = '972528028352';
    const message = encodeURIComponent(t('calculator.talk_expert'));
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  const handleSaveCalculation = () => {
    toast({
      title: t('calculator.save_calculation'),
      description: t('calculator.feature_coming_soon') || 'This feature is coming soon!',
    });
  };

  const handleExportPDF = () => {
    toast({
      title: t('calculator.export_pdf'),
      description: t('calculator.feature_coming_soon') || 'This feature is coming soon!',
    });
  };

  return (
    <div className="min-h-screen bg-background" data-testid="page-calculator">
      {/* Hero Section - Mobile Optimized */}
      <div className="bg-gradient-to-br from-amber-400 via-orange-400 to-amber-500 dark:from-amber-600 dark:via-orange-600 dark:to-amber-700 px-4 py-6 sm:py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-white" />
            <span className="text-white font-medium text-sm sm:text-base">
              {t('calculator.financial_freedom_calculator')}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-white mb-3 leading-tight">
            {t('calculator.how_much_first_million')}
          </h1>
          <p className="text-white/90 text-center text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            {t('calculator.discover_compound_power')}
          </p>
          
          {/* Feature Pills */}
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="text-lg">⭐</span>
              <span className="text-white text-xs sm:text-sm font-medium">{t('calculator.accurate_calculation')}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="text-lg">⚡</span>
              <span className="text-white text-xs sm:text-sm font-medium">{t('calculator.immediate_results')}</span>
            </div>
            <div className="bg-white/20 backdrop-blur-sm px-3 py-1.5 rounded-full flex items-center gap-1.5">
              <span className="text-lg">🎯</span>
              <span className="text-white text-xs sm:text-sm font-medium">{t('calculator.smart_planning')}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6 max-w-4xl mx-auto space-y-6">
        {/* Input Card - Mobile First */}
        <Card className="border-2 shadow-lg" data-testid="card-calculator-inputs">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
              <CalculatorIcon className="w-5 h-5" />
              {t('calculator.smart_investment_calculator')}
            </CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {t('calculator.enter_data_see_future')}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Initial Investment */}
            <div>
              <Label htmlFor="initial-investment" className="text-sm font-medium mb-2 block">
                {t('calculator.initial_investment')}
              </Label>
              <Input
                id="initial-investment"
                type="number"
                min="0"
                step="100"
                value={initialInvestment}
                onChange={(e) => setInitialInvestment(e.target.value === '' ? '' : e.target.value)}
                onFocus={(e) => e.target.select()}
                className="text-base h-12"
                data-testid="input-initial-investment"
              />
            </div>

            {/* Monthly Investment */}
            <div>
              <Label htmlFor="monthly-investment" className="text-sm font-medium mb-2 block">
                {t('calculator.monthly_investment')}
              </Label>
              <Input
                id="monthly-investment"
                type="number"
                min="0"
                step="50"
                value={monthlyInvestment}
                onChange={(e) => setMonthlyInvestment(e.target.value === '' ? '' : e.target.value)}
                onFocus={(e) => e.target.select()}
                className="text-base h-12"
                data-testid="input-monthly-investment"
              />
            </div>

            {/* Annual Return */}
            <div>
              <Label htmlFor="annual-return" className="text-sm font-medium mb-2 block">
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
                  onChange={(e) => setAnnualReturn(e.target.value === '' ? '' : e.target.value)}
                  onFocus={(e) => e.target.select()}
                  className="text-base h-12 pr-10"
                  data-testid="input-annual-return"
                />
                <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground text-base">
                  %
                </span>
              </div>
            </div>

            {/* Period */}
            <div>
              <Label htmlFor="period-years" className="text-sm font-medium mb-2 block">
                {t('calculator.period_years')}
              </Label>
              <Input
                id="period-years"
                type="number"
                min="1"
                max="50"
                value={periodYears}
                onChange={(e) => setPeriodYears(e.target.value === '' ? '' : e.target.value)}
                onFocus={(e) => e.target.select()}
                className="text-base h-12"
                data-testid="input-period-years"
              />
            </div>

            {/* Compound Frequency */}
            <div>
              <Label htmlFor="compound-frequency" className="text-sm font-medium mb-2 block">
                {t('calculator.compound_frequency')}
              </Label>
              <Select value={compoundFrequency} onValueChange={(value) => setCompoundFrequency(value as CompoundFrequency)}>
                <SelectTrigger id="compound-frequency" className="h-12 text-base" data-testid="select-compound-frequency">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="monthly">{t('calculator.monthly')}</SelectItem>
                  <SelectItem value="quarterly">{t('calculator.quarterly')}</SelectItem>
                  <SelectItem value="annual">{t('calculator.annual')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* CTA Card - Before Results */}
        {!results && (
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 border-green-200 dark:border-green-800">
            <CardContent className="p-6 text-center">
              <p className="text-green-700 dark:text-green-300 text-sm mb-4">
                {t('calculator.personal_consultation_text')}
              </p>
              <Button 
                className="bg-green-600 hover:bg-green-700 text-white"
                data-testid="button-expert-contact"
              >
                {t('calculator.learn_and_start')}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results Card - Mobile Optimized */}
        {results && finalResults && (
          <Card className="border-2 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20" data-testid="card-calculator-results">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl text-green-700 dark:text-green-300">
                <TrendingUp className="w-5 h-5" />
                {t('calculator.your_results')}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t('calculator.see_how_investment_grows')}
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Main Result - Big and Bold */}
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 dark:from-green-600 dark:to-emerald-700 p-6 rounded-xl text-white shadow-lg">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5" />
                  <p className="text-sm font-medium">{t('calculator.total_end_period')}</p>
                </div>
                <p className="text-4xl sm:text-5xl font-bold text-center mb-3" data-testid="text-final-value">
                  {formatCurrency(finalResults.totalValue)}
                </p>
                <div className="w-full bg-white/30 rounded-full h-2">
                  <div 
                    className="bg-white rounded-full h-2 transition-all duration-500"
                    style={{ width: `${Math.min((finalResults.interest / finalResults.totalValue) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Secondary Results - Side by Side */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-blue-50 dark:bg-blue-950/30 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center gap-1.5 mb-2">
                    <Target className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    <p className="text-xs text-muted-foreground">{t('calculator.total_investment')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-total-contributions">
                    {formatCurrency(finalResults.contributions)}
                  </p>
                </div>

                <div className="bg-purple-50 dark:bg-purple-950/30 p-4 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center gap-1.5 mb-2">
                    <TrendingUp className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    <p className="text-xs text-muted-foreground">{t('calculator.interest_profit')}</p>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400" data-testid="text-interest-earned">
                    {formatCurrency(finalResults.interest)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Professional Consultation CTA - After Results */}
        {results && finalResults && (
          <Card className="border-2 shadow-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 dark:from-amber-950/30 dark:via-orange-950/30 dark:to-amber-950/30 border-amber-200 dark:border-amber-700">
            <CardContent className="p-6 sm:p-8">
              <div className="text-center space-y-4">
                {/* Eye-catching headline */}
                <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/50 px-4 py-2 rounded-full">
                  <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                  <span className="text-amber-900 dark:text-amber-200 font-semibold text-sm">
                    💰 {t('calculator.this_could_be_yours')}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white px-2">
                  {t('calculator.want_to_reach')}
                </h3>
                
                <p className="text-sm sm:text-base md:text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed px-2">
                  {t('calculator.get_help')}
                </p>

                {/* Success proof */}
                <div className="bg-white/60 dark:bg-gray-900/40 rounded-lg p-3 sm:p-4 max-w-md mx-auto">
                  <p className="text-xs sm:text-sm text-center text-gray-600 dark:text-gray-400 mb-3 leading-relaxed px-2">
                    ✨ {t('calculator.cost_info')}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs">
                    <span className="text-gray-500 dark:text-gray-500">🎯 {t('calculator.professional_guidance')}</span>
                    <span className="text-gray-500 dark:text-gray-500">📈 {t('calculator.custom_plan')}</span>
                    <span className="text-gray-500 dark:text-gray-500">💪 {t('calculator.proven_results')}</span>
                  </div>
                </div>

                {/* CTA Button */}
                <div className="pt-2 flex flex-col items-center gap-3">
                  <Button 
                    onClick={handleContactExpert}
                    className="bg-gradient-to-r from-green-600 via-emerald-600 to-green-600 hover:from-green-700 hover:via-emerald-700 hover:to-green-700 text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all"
                    data-testid="button-contact-expert"
                  >
                    <span className="ltr:mr-2 rtl:ml-2">📞</span>
                    {t('calculator.talk_expert')}
                  </Button>
                  <p className="text-xs text-gray-500 dark:text-gray-500 text-center">
                    💬 WhatsApp: 0528028352 | 📧 finolga10@gmail.com
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Growth Chart */}
        {results && results.length > 0 && (
          <Card className="border-2 shadow-lg" data-testid="card-growth-chart">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">{t('calculator.growth_chart')}</CardTitle>
            </CardHeader>
            <CardContent className="p-2 sm:p-6">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={results}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis 
                    dataKey="year" 
                    tick={{ fontSize: 12 }}
                    label={{ value: t('calculator.year_short'), position: 'insideBottom', offset: -5, fontSize: 12 }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `${(value / 1000).toFixed(0)}K`}
                  />
                  <Tooltip 
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => `${t('calculator.year_short')} ${label}`}
                    contentStyle={{ fontSize: 12 }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <Line 
                    type="monotone" 
                    dataKey="totalValue" 
                    stroke="#10b981" 
                    strokeWidth={3}
                    name={t('calculator.total_value')}
                    dot={{ r: 4, fill: '#10b981' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="contributions" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name={t('calculator.contributions')}
                    dot={{ r: 3, fill: '#3b82f6' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="interest" 
                    stroke="#a855f7" 
                    strokeWidth={2}
                    name={t('calculator.interest')}
                    dot={{ r: 3, fill: '#a855f7' }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Additional Tools - Only show after calculation */}
        {results && (
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="text-lg sm:text-xl">{t('calculator.additional_tools')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Button onClick={handleSaveCalculation} variant="outline" className="h-11" data-testid="button-save-calculation">
                  <Save className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                  {t('calculator.save_calculation')}
                </Button>
                <Button onClick={handleExportPDF} variant="outline" className="h-11" data-testid="button-export-pdf">
                  <Download className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                  {t('calculator.export_pdf')}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
