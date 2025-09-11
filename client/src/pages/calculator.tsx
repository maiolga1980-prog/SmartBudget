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
import { Calculator as CalculatorIcon, Save, Download } from "lucide-react";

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
  const { t } = useTranslation();
  const [initialInvestment, setInitialInvestment] = useState(10000);
  const [monthlyInvestment, setMonthlyInvestment] = useState(1000);
  const [annualReturn, setAnnualReturn] = useState(7);
  const [periodYears, setPeriodYears] = useState(10);
  const [compoundFrequency, setCompoundFrequency] = useState(12);
  const [result, setResult] = useState<CalculationResult | null>(null);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const calculateCompoundInterest = () => {
    const principal = initialInvestment;
    const monthlyContribution = monthlyInvestment;
    const rate = annualReturn / 100;
    const years = periodYears;
    const frequency = compoundFrequency;

    const monthlyRate = rate / frequency;
    const totalPeriods = years * frequency;
    const contributionPeriods = frequency; // contributions per year

    let yearlyBreakdown: CalculationResult['yearlyBreakdown'] = [];
    let currentAmount = principal;
    let totalInvested = principal;

    for (let year = 1; year <= years; year++) {
      const yearStartAmount = currentAmount;
      const yearStartInvested = totalInvested;

      // Calculate compound growth for this year with monthly contributions
      for (let period = 1; period <= frequency; period++) {
        // Add compound interest
        currentAmount = currentAmount * (1 + monthlyRate);
        
        // Add monthly contribution (assuming monthly contributions)
        if (frequency === 12 || (frequency < 12 && period % (12 / frequency) === 0)) {
          const contributionThisPeriod = frequency === 12 ? monthlyContribution : monthlyContribution * (12 / frequency);
          currentAmount += contributionThisPeriod;
          totalInvested += contributionThisPeriod;
        }
      }

      const yearEndInvested = totalInvested;
      const yearGrowth = currentAmount - yearStartAmount - (yearEndInvested - yearStartInvested);

      yearlyBreakdown.push({
        year,
        invested: yearEndInvested - yearStartInvested,
        total: currentAmount,
        growth: yearGrowth,
      });
    }

    const calculationResult: CalculationResult = {
      totalAmount: currentAmount,
      totalInvestment: totalInvested,
      totalInterest: currentAmount - totalInvested,
      yearlyBreakdown,
    };

    setResult(calculationResult);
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
- Initial Investment: ${formatCurrency(initialInvestment)}
- Monthly Investment: ${formatCurrency(monthlyInvestment)}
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
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-calculator-title">
            {t('calculator.title')}
          </h2>
          <div className="bg-gradient-to-r from-primary/10 to-blue-500/10 rounded-lg p-4 mb-4">
            <p className="text-lg font-semibold text-primary text-center" data-testid="text-marketing-slogan">
              כמה תגיע למיליון הראשון שלך? תתחיל עכשיו!
            </p>
          </div>
          <p className="text-muted-foreground" data-testid="text-calculator-subtitle">
            {t('calculator.subtitle')}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Calculator Form */}
          <Card data-testid="card-calculator-form">
            <CardHeader>
              <CardTitle>{t('calculator.investment_calculation')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div>
                  <Label htmlFor="initial-investment" className="block text-sm font-medium text-foreground mb-2">
                    {t('calculator.initial_investment')}
                  </Label>
                  <Input
                    id="initial-investment"
                    type="number"
                    min="0"
                    step="100"
                    value={initialInvestment}
                    onChange={(e) => setInitialInvestment(Number(e.target.value))}
                    className="text-lg"
                    data-testid="input-initial-investment"
                  />
                </div>

                <div>
                  <Label htmlFor="monthly-investment" className="block text-sm font-medium text-foreground mb-2">
                    {t('calculator.monthly_investment')}
                  </Label>
                  <Input
                    id="monthly-investment"
                    type="number"
                    min="0"
                    step="50"
                    value={monthlyInvestment}
                    onChange={(e) => setMonthlyInvestment(Number(e.target.value))}
                    className="text-lg"
                    data-testid="input-monthly-investment"
                  />
                </div>

                <div>
                  <Label htmlFor="annual-return" className="block text-sm font-medium text-foreground mb-2">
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
                      onChange={(e) => setAnnualReturn(Number(e.target.value))}
                      className="text-lg pr-8"
                      data-testid="input-annual-return"
                    />
                    <span className="absolute left-3 rtl:left-auto rtl:right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground">
                      %
                    </span>
                  </div>
                </div>

                <div>
                  <Label htmlFor="period-years" className="block text-sm font-medium text-foreground mb-2">
                    {t('calculator.period_years')}
                  </Label>
                  <Input
                    id="period-years"
                    type="number"
                    min="1"
                    max="50"
                    value={periodYears}
                    onChange={(e) => setPeriodYears(Number(e.target.value))}
                    className="text-lg"
                    data-testid="input-period-years"
                  />
                </div>

                <div>
                  <Label htmlFor="compound-frequency" className="block text-sm font-medium text-foreground mb-2">
                    {t('calculator.compound_frequency')}
                  </Label>
                  <Select
                    value={compoundFrequency.toString()}
                    onValueChange={(value) => setCompoundFrequency(Number(value))}
                    data-testid="select-compound-frequency"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="12">{t('calculator.monthly')}</SelectItem>
                      <SelectItem value="4">{t('calculator.quarterly')}</SelectItem>
                      <SelectItem value="1">{t('calculator.annually')}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button 
                  onClick={calculateCompoundInterest} 
                  className="w-full"
                  data-testid="button-calculate"
                >
                  <CalculatorIcon className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('calculator.calculate_now')}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          <Card data-testid="card-calculation-results">
            <CardHeader>
              <CardTitle>{t('calculator.calculation_results')}</CardTitle>
            </CardHeader>
            <CardContent>
              {result && (
                <div className="space-y-6">
                  {/* Summary Cards */}
                  <div className="space-y-4">
                    <div className="bg-primary/10 rounded-lg p-4">
                      <div className="text-center">
                        <p className="text-sm text-muted-foreground mb-1">
                          {t('calculator.total_end_period')}
                        </p>
                        <p className="text-2xl font-bold text-primary" data-testid="text-total-amount">
                          {formatCurrency(result.totalAmount)}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-green-50 dark:bg-green-950 rounded-lg p-4 text-center">
                        <p className="text-xs text-muted-foreground mb-1">
                          {t('calculator.total_investment')}
                        </p>
                        <p className="text-lg font-bold text-green-600" data-testid="text-total-investment">
                          {formatCurrency(result.totalInvestment)}
                        </p>
                      </div>
                      <div className="bg-blue-50 dark:bg-blue-950 rounded-lg p-4 text-center">
                        <p className="text-xs text-muted-foreground mb-1">
                          {t('calculator.interest_profit')}
                        </p>
                        <p className="text-lg font-bold text-blue-600" data-testid="text-interest-profit">
                          {formatCurrency(result.totalInterest)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Breakdown */}
                  <div className="space-y-4">
                    <h4 className="font-medium text-foreground">{t('calculator.yearly_breakdown')}</h4>
                    <div className="space-y-3 max-h-64 overflow-y-auto">
                      {result.yearlyBreakdown.map((year) => (
                        <div 
                          key={year.year} 
                          className="flex justify-between items-center p-3 bg-muted rounded-lg"
                          data-testid={`item-year-breakdown-${year.year}`}
                        >
                          <div>
                            <p className="text-sm font-medium text-foreground">
                              {t('calculator.year', { number: year.year })}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {t('calculator.investment', { amount: year.invested.toFixed(0) })}
                            </p>
                          </div>
                          <div className="text-left rtl:text-right">
                            <p className="text-sm font-medium text-foreground">
                              {formatCurrency(year.total)}
                            </p>
                            <p className="text-xs text-green-600">
                              +{formatCurrency(year.growth)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Additional Tools */}
                  <div className="pt-6 border-t border-border">
                    <h4 className="font-medium text-foreground mb-3">
                      {t('calculator.additional_tools')}
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleSaveCalculation}
                        data-testid="button-save-calculation"
                      >
                        <Save className="w-4 h-4 mb-1" />
                        <span className="text-xs">{t('calculator.save_calculation')}</span>
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={handleExportPDF}
                        data-testid="button-export-calculation"
                      >
                        <Download className="w-4 h-4 mb-1" />
                        <span className="text-xs">{t('calculator.export_pdf')}</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
