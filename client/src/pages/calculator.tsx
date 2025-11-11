import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTranslation } from "react-i18next";
import { Calculator as CalculatorIcon } from "lucide-react";

export default function Calculator() {
  const { t } = useTranslation();
  const [initialInvestment, setInitialInvestment] = useState<number | string>(10000);
  const [monthlyInvestment, setMonthlyInvestment] = useState<number | string>(1000);
  const [annualReturn, setAnnualReturn] = useState<number | string>(7);
  const [periodYears, setPeriodYears] = useState<number | string>(10);

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-calculator">
      <div className="max-w-lg mx-auto">
        <Card className="border-2 shadow-xl bg-gradient-to-br from-card to-card" data-testid="card-calculator-inputs">
          <CardHeader className="bg-gradient-to-r from-primary via-blue-500 to-purple-500 p-4 lg:p-6">
            <CardTitle className="flex items-center gap-2 text-lg sm:text-xl lg:text-2xl">
              <CalculatorIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              <span className="text-white">{t('calculator.smart_investment_calculator')}</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 lg:p-6">
            <div className="grid grid-cols-1 gap-4 lg:gap-6">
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
    </div>
  );
}
