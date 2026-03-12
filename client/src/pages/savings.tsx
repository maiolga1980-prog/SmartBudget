import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import i18n from "@/lib/i18n";
import { useSavingsGoals, useInvestments, useUpdateInvestment, useDeleteInvestment } from "@/hooks/use-financial-data";
import { useExpertContact } from "@/hooks/use-expert-contact";
import { Skeleton } from "@/components/ui/skeleton";
import { PiggyBank, TrendingUp, TrendingDown, Trophy, Plus, BarChart3, AlertTriangle, CheckCircle, Mail, MessageCircle, DollarSign, Edit, Trash2, Sparkles, Target } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AddSavingsDialog } from "@/components/add-savings-dialog";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

export default function Savings() {
  const { t } = useTranslation();
  const { data: savingsGoals, isLoading: loadingSavings } = useSavingsGoals();
  const { data: investments, isLoading: loadingInvestments } = useInvestments();
  const { checkLimit } = usePremiumLimits();
  const { contactViaEmail, contactViaWhatsApp } = useExpertContact();
  const deleteInvestment = useDeleteInvestment();
  const [editingInvestment, setEditingInvestment] = useState<any>(null);
  const [deletingInvestmentId, setDeletingInvestmentId] = useState<string | null>(null);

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

  // Calculate totals for overview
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

  // Contact expert via email - now includes complete financial profile
  const handleContactExpert = () => {
    contactViaEmail();
  };

  // Contact expert via WhatsApp with comprehensive data
  const handleContactWhatsApp = () => {
    contactViaWhatsApp();
  };

  return (
    <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-savings">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 sm:mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-1 sm:mb-2" data-testid="text-savings-title">
            {t('savings.title')}
          </h2>
          <p className="text-sm sm:text-base text-muted-foreground" data-testid="text-savings-subtitle">
            {t('savings.subtitle')}
          </p>
        </div>

        {/* Savings Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card data-testid="card-total-savings">
            <CardContent className="p-4 sm:p-6">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <PiggyBank className="w-6 h-6 sm:w-8 sm:h-8 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                  {t('savings.total_savings')}
                </h3>
                <p className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400" data-testid="text-total-savings-amount">
                  {formatCurrency(totalSavings)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-monthly-savings">
            <CardContent className="p-4 sm:p-6">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-blue-100 dark:bg-blue-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <TrendingUp className="w-6 h-6 sm:w-8 sm:h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-foreground mb-1 sm:mb-2">
                  {t('savings.monthly_savings')}
                </h3>
                <p className="text-2xl sm:text-3xl font-bold text-blue-600 dark:text-blue-400" data-testid="text-monthly-savings-amount">
                  {formatCurrency(monthlySavings)}
                </p>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-goal-achieved">
            <CardContent className="p-4 sm:p-6">
              <div className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-amber-600 dark:text-amber-400" />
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
              <AddSavingsDialog 
                trigger={
                  <Button
                    size="icon"
                    className="bg-green-500 hover:bg-green-600 text-white rounded-full w-9 h-9 sm:w-10 sm:h-10 shrink-0"
                    data-testid="button-add-investment"
                  >
                    <Plus className="w-4 h-4 sm:w-5 sm:h-5" />
                  </Button>
                }
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {investments && investments.length > 0 ? (
                // Display real investment data
                investments.map((investment, index) => {
                  const currentAmount = parseFloat(investment.currentAmount);
                  const initialAmount = parseFloat(investment.initialAmount);
                  const targetAmount = parseFloat(investment.targetAmount || "0");
                  const annualReturn = parseFloat(investment.annualReturn);
                  const performance = getPerformanceStatus(annualReturn);
                  const PerformanceIcon = performance.icon;

                  return (
                    <div key={investment.id} className="border border-border rounded-lg p-4" data-testid={`item-real-investment-${index}`}>
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold text-foreground">{investment.name}</h4>
                            <Badge variant={investment.accountType === 'long_term' ? 'default' : 'secondary'}>
                              {investment.accountType === 'long_term' ? t('savings.long_term') : t('savings.short_term')}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{investment.description}</p>
                          <div className="flex items-center gap-2">
                            <Badge variant={performance.color === 'green' ? 'default' : performance.color === 'red' ? 'destructive' : 'secondary'}>
                              <PerformanceIcon className="w-3 h-3 mr-1 rtl:mr-0 rtl:ml-1" />
                              {annualReturn}% {t('savings.annual_return')}
                            </Badge>
                            <span className="text-xs text-muted-foreground">
                              {t(`savings.${performance.status}`)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-8 w-8 shrink-0 border-2"
                            onClick={() => setEditingInvestment(investment)}
                            data-testid={`button-edit-investment-${index}`}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            size="icon"
                            variant="outline"
                            className="h-8 w-8 shrink-0 border-2 hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => setDeletingInvestmentId(investment.id)}
                            data-testid={`button-delete-investment-${index}`}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Current Value Only */}
                      <div className="text-center mt-4">
                        <div className="text-muted-foreground text-sm mb-1">{t('savings.current_value')}</div>
                        <div className="font-bold text-2xl">{formatCurrency(currentAmount)}</div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="text-center py-8">
                  <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">{t('savings.no_investments_yet')}</p>
                </div>
              )}
            </div>
            
            {/* Expert Consultation Call to Action */}
            <div className="mt-8 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border border-blue-200 dark:border-blue-800 rounded-xl">
              <div className="flex items-center gap-4 mb-4">
                <div className="flex-shrink-0">
                  <DollarSign className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">
                    {t('savings.expert_consultation')}
                  </h3>
                  <p className="text-sm text-blue-700 dark:text-blue-300 mb-3">
                    {t('savings.need_help')}
                  </p>
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                    {t('savings.get_professional_guidance')}
                  </p>
                </div>
              </div>
              
              {/* Contact Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={handleContactWhatsApp}
                  className="flex-1"
                  data-testid="button-contact-whatsapp"
                >
                  <MessageCircle className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('savings.contact_via_whatsapp')}
                </Button>
                <Button 
                  onClick={handleContactExpert}
                  variant="outline"
                  className="flex-1"
                  data-testid="button-contact-email"
                >
                  <Mail className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('savings.contact_via_email')}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Savings Goals */}
        <Card data-testid="card-savings-goals">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{t('savings.savings_goals')}</CardTitle>
              <PremiumGate
                isBlocked={checkLimit('savingsGoals', savingsGoals?.length || 0).isBlocked}
                currentCount={savingsGoals?.length || 0}
                limit={checkLimit('savingsGoals', 0).limit || 3}
                featureName={t('savings.feature_name')}
              >
                <AddSavingsDialog 
                  trigger={
                    <Button data-testid="button-add-savings-goal">
                      <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('savings.add_investment')}
                    </Button>
                  }
                />
              </PremiumGate>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {!savingsGoals || savingsGoals.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon green">
                    <PiggyBank className="w-7 h-7 text-green-600 dark:text-green-400" />
                  </div>
                  <h3>{t('savings.no_goals_title', 'עוד לא הגדרת יעד חיסכון')}</h3>
                  <p>{t('savings.no_goals_desc', 'הגדר יעד — חופשה, רכב, קרן חירום — ותראה כמה קרוב אתה מדי חודש')}</p>
                </div>
              ) : (
                savingsGoals.map((goal, index) => {
                  const currentAmount = parseFloat(goal.currentAmount);
                  const targetAmount = parseFloat(goal.targetAmount || "0");
                  const pct = targetAmount > 0
                    ? Math.min(100, Math.round((currentAmount / targetAmount) * 100))
                    : 0;

                  return (
                    <div key={goal.id} className="savings-goal-card" data-testid={`item-savings-goal-${index}`}>
                      <div className="savings-goal-header">
                        <div>
                          <div className="savings-goal-name">{goal.name}</div>
                          {goal.description && (
                            <div className="savings-goal-target">{goal.description}</div>
                          )}
                          {targetAmount > 0 && (
                            <div className="savings-goal-target">
                              {t('savings.target', 'יעד')}: {formatCurrency(targetAmount)}
                            </div>
                          )}
                        </div>
                        {targetAmount > 0 && (
                          <div className="savings-goal-pct">{pct}%</div>
                        )}
                      </div>

                      {targetAmount > 0 && (
                        <>
                          <div className="savings-progress-bar-track">
                            <div
                              className="savings-progress-bar-fill"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <div className="savings-goal-footer">
                            <span>{formatCurrency(currentAmount)} {t('savings.saved', 'נחסכו')}</span>
                            <span>{formatCurrency(Math.max(0, targetAmount - currentAmount))} {t('savings.remaining', 'נותרו')}</span>
                          </div>
                        </>
                      )}

                      {targetAmount === 0 && (
                        <div className="text-center mt-2">
                          <div className="text-muted-foreground text-sm mb-1">{t('savings.current_value')}</div>
                          <div className="font-bold text-2xl">{formatCurrency(currentAmount)}</div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </CardContent>
        </Card>

        {/* Professional Consultation CTA - Marketing Section */}
        <Card className="mt-8 border-2 shadow-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-amber-50 dark:from-amber-950/30 dark:via-orange-950/30 dark:to-amber-950/30 border-amber-200 dark:border-amber-700">
          <CardContent className="p-6 sm:p-8">
            <div className="text-center space-y-4">
              {/* Eye-catching headline */}
              <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/50 px-4 py-2 rounded-full">
                <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <span className="text-amber-900 dark:text-amber-200 font-semibold text-sm">
                  {t('savings.maximize_your_savings')}
                </span>
              </div>

              <h3 className="text-xl sm:text-2xl md:text-3xl font-bold text-gray-900 dark:text-white px-2">
                {t('savings.ready_to_grow')}
              </h3>
              
              <p className="text-sm sm:text-base md:text-lg text-gray-700 dark:text-gray-300 max-w-2xl mx-auto leading-relaxed px-2">
                {t('savings.expert_help_description')}
              </p>

              {/* Success proof */}
              <div className="bg-white/60 dark:bg-gray-900/40 rounded-lg p-3 sm:p-4 max-w-md mx-auto">
                <p className="text-xs sm:text-sm text-center text-gray-600 dark:text-gray-400 mb-3 leading-relaxed px-2 flex items-center justify-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  {t('savings.success_stories')}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-center text-xs">
                  <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-gray-500">
                    <Target className="w-3 h-3" />
                    {t('savings.personalized_strategy')}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-gray-500">
                    <TrendingUp className="w-3 h-3" />
                    {t('savings.wealth_building')}
                  </div>
                  <div className="flex items-center justify-center gap-1 text-gray-500 dark:text-gray-500">
                    <Trophy className="w-3 h-3" />
                    {t('savings.proven_success')}
                  </div>
                </div>
              </div>

              {/* CTA Button */}
              <div className="pt-2 flex flex-col items-center gap-3">
                <Button 
                  onClick={handleContactWhatsApp}
                  size="lg"
                  className="bg-green-600 dark:bg-green-700 text-white font-semibold"
                  data-testid="button-expert-consultation-cta"
                >
                  <MessageCircle className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                  {t('savings.contact_expert_now')}
                </Button>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-500">
                  <span className="flex items-center gap-1">
                    <MessageCircle className="w-3 h-3" />
                    0528028352
                  </span>
                  <span>|</span>
                  <span className="flex items-center gap-1">
                    <Mail className="w-3 h-3" />
                    finolga10@gmail.com
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bottom Upgrade CTA */}
        <div className="mt-8">
          <CompactUpgradeButton />
        </div>
      </div>

      {/* Edit Investment Dialog */}
      {editingInvestment && (
        <AddSavingsDialog
          open={!!editingInvestment}
          onOpenChange={(open) => !open && setEditingInvestment(null)}
          existingInvestment={editingInvestment}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deletingInvestmentId} onOpenChange={(open) => !open && setDeletingInvestmentId(null)}>
        <AlertDialogContent className="bg-white dark:bg-gray-900">
          <AlertDialogHeader>
            <AlertDialogTitle>{t('common.confirm_delete')}</AlertDialogTitle>
            <AlertDialogDescription>
              {t('savings.delete_investment_confirmation')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete" onClick={() => setDeletingInvestmentId(null)}>
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              data-testid="button-confirm-delete"
              onClick={() => {
                if (deletingInvestmentId) {
                  deleteInvestment.mutate(deletingInvestmentId, {
                    onSuccess: () => {
                      setDeletingInvestmentId(null);
                    },
                  });
                }
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t('common.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
