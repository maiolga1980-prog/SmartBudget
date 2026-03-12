import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useTranslation } from "react-i18next";
import { Calculator as CalculatorIcon, TrendingUp, DollarSign, Target, Sparkles, Download, Save } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

type CompoundFrequency = 'monthly' | 'quarterly' | 'annual';

interface YearlyData {
  year: number;
  totalValue: number;
  contributions: number;
  interest: number;
}

export default function Calculator() {
  const { t, i18n } = useTranslation();
  const { toast } = useToast();
  const [initialInvestment, setInitialInvestment] = useState<number | string>(10000);
  const [monthlyInvestment, setMonthlyInvestment] = useState<number | string>(1000);
  const [annualReturn, setAnnualReturn] = useState<number | string>(7);
  const [periodYears, setPeriodYears] = useState<number | string>(10);
  const [compoundFrequency, setCompoundFrequency] = useState<CompoundFrequency>('monthly');
  const [results, setResults] = useState<YearlyData[] | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [calculationName, setCalculationName] = useState("");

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

  const saveCalculationMutation = useMutation({
    mutationFn: async (name: string) => {
      if (!finalResults) throw new Error("No calculation results");
      
      return apiRequest("/api/saved-calculations", "POST", {
        name,
        initialInvestment: Number(initialInvestment).toString(),
        monthlyInvestment: Number(monthlyInvestment).toString(),
        annualReturn: Number(annualReturn).toString(),
        periodYears: Number(periodYears),
        compoundFrequency,
        finalValue: finalResults.totalValue.toString(),
        totalContributions: finalResults.contributions.toString(),
        interestEarned: finalResults.interest.toString(),
      });
    },
    onSuccess: () => {
      toast({
        title: t('calculator.save_calculation'),
        description: t('calculator.calculation_saved_success') || 'Calculation saved successfully!',
      });
      setSaveDialogOpen(false);
      setCalculationName("");
    },
    onError: () => {
      toast({
        title: t('calculator.error'),
        description: t('calculator.save_failed') || 'Failed to save calculation',
        variant: "destructive",
      });
    },
  });

  const handleContactExpert = () => {
    const phoneNumber = '972528028352';
    const message = encodeURIComponent(t('calculator.talk_expert'));
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, '_blank');
  };

  const handleSaveCalculation = () => {
    if (!results || results.length === 0) {
      toast({
        title: t('calculator.error'),
        description: t('calculator.no_results_to_save') || 'No calculation results to save',
        variant: "destructive",
      });
      return;
    }
    setSaveDialogOpen(true);
  };

  const confirmSaveCalculation = () => {
    if (!calculationName.trim()) {
      toast({
        title: t('calculator.error'),
        description: t('calculator.enter_name') || 'Please enter a name for the calculation',
        variant: "destructive",
      });
      return;
    }
    saveCalculationMutation.mutate(calculationName);
  };

  const handleExportPDF = async () => {
    if (!results || results.length === 0) {
      toast({
        title: t('calculator.error'),
        description: t('calculator.no_results_to_export') || 'No calculation results to export',
        variant: "destructive",
      });
      return;
    }

    try {
      const chartElement = document.querySelector('[data-testid="card-growth-chart"]') as HTMLElement;
      const resultsElement = document.querySelector('[data-testid="card-results"]') as HTMLElement;
      
      if (!chartElement || !resultsElement) {
        throw new Error("Elements not found");
      }

      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let yOffset = 15;

      // Add title
      pdf.setFontSize(20);
      pdf.text(t('calculator.smart_investment_calculator'), pageWidth / 2, yOffset, { align: 'center' });
      yOffset += 15;

      // Capture results card
      const resultsCanvas = await html2canvas(resultsElement, { scale: 2 });
      const resultsImgData = resultsCanvas.toDataURL('image/png');
      const resultsImgWidth = pageWidth - 20;
      const resultsImgHeight = (resultsCanvas.height * resultsImgWidth) / resultsCanvas.width;
      pdf.addImage(resultsImgData, 'PNG', 10, yOffset, resultsImgWidth, resultsImgHeight);
      yOffset += resultsImgHeight + 10;

      // Add new page if needed
      if (yOffset > pageHeight - 100) {
        pdf.addPage();
        yOffset = 15;
      }

      // Capture chart
      const chartCanvas = await html2canvas(chartElement, { scale: 2 });
      const chartImgData = chartCanvas.toDataURL('image/png');
      const chartImgWidth = pageWidth - 20;
      const chartImgHeight = (chartCanvas.height * chartImgWidth) / chartCanvas.width;
      
      // Add new page if chart doesn't fit
      if (yOffset + chartImgHeight > pageHeight - 10) {
        pdf.addPage();
        yOffset = 15;
      }
      
      pdf.addImage(chartImgData, 'PNG', 10, yOffset, chartImgWidth, chartImgHeight);

      // Save PDF
      pdf.save(`investment-calculation-${Date.now()}.pdf`);
      
      toast({
        title: t('calculator.export_pdf'),
        description: t('calculator.pdf_exported_success') || 'PDF exported successfully!',
      });
    } catch (error) {
      console.error('PDF export error:', error);
      toast({
        title: t('calculator.error'),
        description: t('calculator.export_failed') || 'Failed to export PDF',
        variant: "destructive",
      });
    }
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
          <Card className="border-2 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20" data-testid="card-results">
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

        {/* Share + Try Free CTA */}
        {results && finalResults && (
          <Card className="border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-6">
              <div className="text-center space-y-4">
                <div className="flex items-center justify-center gap-2">
                  <Sparkles className="w-5 h-5 text-primary" />
                  <h3 className="font-bold text-lg">
                    {i18n.language === 'he'
                      ? 'שתפי את התוצאות וניהלי את הכסף שלך'
                      : i18n.language === 'ru'
                      ? 'Поделитесь результатами и управляйте деньгами'
                      : 'Share your results & start managing your money'}
                  </h3>
                </div>

                {/* Share buttons */}
                <div className="flex flex-wrap justify-center gap-3">
                  <Button
                    variant="outline"
                    onClick={() => {
                      const msg = i18n.language === 'he'
                        ? `חישבתי שאם אחסוך כל חודש אגיע ל-$${formatCurrency(finalResults.totalValue)} תוך ${periodYears} שנים! נסי גם: https://smartbudgetglobal.com`
                        : i18n.language === 'ru'
                        ? `Я посчитал(а): через ${periodYears} лет накоплю $${formatCurrency(finalResults.totalValue)}! Попробуй: https://smartbudgetglobal.com`
                        : `I calculated that in ${periodYears} years I'll reach $${formatCurrency(finalResults.totalValue)}! Try it: https://smartbudgetglobal.com`;
                      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
                    }}
                    className="gap-2 border-green-500 text-green-700 dark:text-green-400"
                    data-testid="button-share-whatsapp"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-green-500"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.124.555 4.122 1.528 5.857L.057 23.882a.5.5 0 00.61.61l6.025-1.471A11.935 11.935 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22a9.956 9.956 0 01-5.073-1.39l-.363-.217-3.773.921.938-3.676-.236-.376A9.955 9.955 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
                    WhatsApp
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      const url = 'https://smartbudgetglobal.com';
                      const text = i18n.language === 'he'
                        ? `SmartBudget - מחשבון השקעות חינמי שיראה לך איך הכסף שלך יגדל!`
                        : 'SmartBudget - Free Investment Calculator';
                      window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}&quote=${encodeURIComponent(text)}`, '_blank');
                    }}
                    className="gap-2 border-blue-500 text-blue-700 dark:text-blue-400"
                    data-testid="button-share-facebook"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-blue-600"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                    Facebook
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      navigator.clipboard.writeText('https://smartbudgetglobal.com');
                      toast({ title: i18n.language === 'he' ? 'הקישור הועתק!' : i18n.language === 'ru' ? 'Ссылка скопирована!' : 'Link copied!' });
                    }}
                    className="gap-2"
                    data-testid="button-copy-link"
                  >
                    <Target className="w-4 h-4" />
                    {i18n.language === 'he' ? 'העתק קישור' : i18n.language === 'ru' ? 'Копировать ссылку' : 'Copy Link'}
                  </Button>
                </div>

                {/* Try Free CTA */}
                <div className="bg-white dark:bg-gray-900 border border-primary/20 rounded-lg p-4 mt-2">
                  <p className="text-sm text-muted-foreground mb-3">
                    {i18n.language === 'he'
                      ? 'רוצה לעקוב אחרי ההשקעות שלך, לנהל הוצאות ולהגיע ליעד? SmartBudget עושה את זה בשבילך.'
                      : i18n.language === 'ru'
                      ? 'Хотите отслеживать инвестиции и управлять бюджетом? SmartBudget поможет вам.'
                      : 'Want to track your investments, manage expenses and reach your goal? SmartBudget does it for you.'}
                  </p>
                  <Button className="w-full gap-2" size="lg" onClick={() => window.location.href = '/auth'} data-testid="button-try-free-cta">
                    <Sparkles className="w-4 h-4" />
                    {i18n.language === 'he' ? 'נסה חינם 7 ימים — ללא כרטיס אשראי' : i18n.language === 'ru' ? 'Попробовать бесплатно 7 дней' : 'Try Free for 7 Days — No Credit Card'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Save Calculation Dialog */}
      <Dialog open={saveDialogOpen} onOpenChange={setSaveDialogOpen}>
        <DialogContent className="bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle>{t('calculator.save_calculation')}</DialogTitle>
            <DialogDescription>
              {t('calculator.enter_calculation_name') || 'Enter a name for this calculation'}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="calculation-name">{t('calculator.calculation_name') || 'Calculation Name'}</Label>
            <Input
              id="calculation-name"
              value={calculationName}
              onChange={(e) => setCalculationName(e.target.value)}
              placeholder={t('calculator.calculation_name_placeholder') || 'My Investment Plan'}
              className="mt-2"
              data-testid="input-calculation-name"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSaveDialogOpen(false)}>
              {t('calculator.cancel') || 'Cancel'}
            </Button>
            <Button 
              onClick={confirmSaveCalculation}
              disabled={saveCalculationMutation.isPending}
              data-testid="button-confirm-save"
            >
              {saveCalculationMutation.isPending ? (t('calculator.saving') || 'Saving...') : (t('calculator.save') || 'Save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
