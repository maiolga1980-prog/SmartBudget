import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { useDashboardSummary, useTransactions, useSavingsGoals } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, TrendingUp, TrendingDown, Target, Paperclip, Lightbulb, AlertTriangle, CheckCircle2, ChevronRight, Info } from "lucide-react";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { UsageLimitWarning } from "@/components/usage-limit-warning";
import { useLocation } from "wouter";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip as ChartTooltip, Legend, ResponsiveContainer } from "recharts";
import { format, startOfYear, endOfYear, eachMonthOfInterval, startOfMonth, endOfMonth, subMonths } from "date-fns";
import { he, ru, enUS } from "date-fns/locale";
import { useAuth } from "@/hooks/use-auth";
import { WelcomeModal } from "@/components/welcome-modal";

type Tip = {
  id: string;
  type: 'warning' | 'success' | 'info';
  message: string;
  action?: { label: string; path: string };
};

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { data: summary, isLoading } = useDashboardSummary();
  const { data: transactions } = useTransactions();
  const { data: savingsGoals } = useSavingsGoals();
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  const storageKey = `smartbudget_welcomed_${user?.id}`;
  const nameKey    = `smartbudget_name_${user?.id}`;

  const [showWelcome, setShowWelcome] = useState(() => {
    if (typeof window === "undefined") return false;
    return !localStorage.getItem(storageKey);
  });

  const [displayName, setDisplayName] = useState(() => {
    if (typeof window === "undefined") return "";
    return localStorage.getItem(nameKey) || user?.username || "";
  });

  const handleWelcomeComplete = (data: { displayName: string; mainExpense: string; goal: string }) => {
    localStorage.setItem(storageKey, "done");
    localStorage.setItem(nameKey, data.displayName);
    setDisplayName(data.displayName);
    setShowWelcome(false);
  };

  const getGreeting = () => {
    const name = displayName || user?.username || "";
    const hour = new Date().getHours();
    const isHe = i18n.language === "he";
    const isRu = i18n.language === "ru";
    const part = hour < 12
      ? (isHe ? "בוקר טוב" : isRu ? "Доброе утро" : "Good morning")
      : hour < 17
      ? (isHe ? "צהריים טובים" : isRu ? "Добрый день" : "Good afternoon")
      : (isHe ? "ערב טוב" : isRu ? "Добрый вечер" : "Good evening");
    return name ? `${part}, ${name}!` : t('dashboard.title');
  };

  if (isLoading) {
    return (
      <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-dashboard">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 sm:mb-8">
            <Skeleton className="h-7 sm:h-8 w-48 sm:w-64 mb-2" />
            <Skeleton className="h-4 w-64 sm:w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 sm:h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'decimal',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getCategoryTranslationKey = (categoryName: string) => {
    const nameToKeyMap: { [key: string]: string } = {
      "מזון ומשקאות": "food_drinks",
      "תחבורה": "transportation",
      "בידור ופנאי": "entertainment",
      "בריאות ותרופות": "health",
      "קניות ביגוד": "shopping",
      "חשבונות (חשמל, מים, גז)": "utilities",
      "חינוך וילדים": "education",
      "ביטוחים": "insurance",
      "משכנתא/שכירות": "mortgage_rent",
      "תקשורת (טלפון, אינטרנט)": "communication",
      "חיות מחמד": "pets",
      "בית קפה ומסעדות": "cafe_restaurants",
      "טיפוח ויופי": "beauty_care",
      "ספורט וכושר": "sports_fitness",
      "תחביבים": "hobbies",
      "מתנות לאחרים": "gifts_others",
      "ימי הולדת ואירועים משפחתיים": "birthdays_family_events",
      "טיולים ונופש": "travel_vacation",
      "דלק וחניה": "fuel_parking",
      "תחזוקת רכב": "car_maintenance",
      "הלוואות והחזרים": "loans_repayments",
      "תרומות וצדקה": "donations_charity",
      "ויטמינים ותוספי תזונה": "vitamins_supplements",
      "רכישת סחורה": "business_inventory",
      "הוצאות שיווק ופרסום": "marketing",
      "הוצאות משרד": "office_expenses",
      "הוצאות תחבורה עסקית": "business_transport",
      "עמלות ועלויות": "fees_costs",
      "משכורת": "salary",
      "פרילנס/עבודה עצמאית": "freelance",
      "השקעות ודיבידנדים": "investments",
      "קצבאות וביטוח לאומי": "benefits",
      "מתנות ומענקים": "gifts",
      "הכנסות משכירות": "rental_income",
      "מכירת חפצים": "selling_items",
      "מענק ממשלתי": "government_grant",
      "פיצויים ביטוח": "insurance_compensation",
      "החזרי מס": "tax_refunds",
      "הכנסות פסיביות": "passive_income",
      "שכר הרצאות/הדרכות": "lecture_income",
      "מכירות באינטרנט": "online_sales",
      "הכנסות קריפטו": "crypto_income",
      "הכנסות מהימורים/לוטו": "gambling_lottery",
      "מכירות מוצרים": "product_sales",
      "שירותי ליווי מקצועי": "consulting",
      "רווחי מסחר": "trading_profits",
      "עמלות ומתווכות": "commissions",
      "הכנסות אחרות": "other_income"
    };
    return nameToKeyMap[categoryName] || categoryName;
  };

  const expenseCategories = (summary as any)?.expensesByCategory || {};
  const recentTransactions = (summary as any)?.recentTransactions || [];

  // Generate financial tips based on real data
  const generateTips = (): Tip[] => {
    const tips: Tip[] = [];
    const now = new Date();
    const monthStart = startOfMonth(now);
    const monthEnd = endOfMonth(now);

    const monthTx = (transactions || []).filter(tx => {
      const d = new Date(tx.date);
      return d >= monthStart && d <= monthEnd;
    });

    const monthIncome = monthTx.filter(t => t.type === 'income').reduce((s, t) => s + parseFloat(t.amount), 0);
    const monthExpenses = monthTx.filter(t => t.type === 'expense').reduce((s, t) => s + parseFloat(t.amount), 0);

    // Tip: no transactions this month
    if (monthTx.length === 0) {
      tips.push({ id: 'no_tx', type: 'info', message: t('dashboard.tip_no_transactions'), action: { label: t('tabs.income_expenses'), path: '/income-expenses' } });
      return tips;
    }

    // Tip: negative balance (expenses > income)
    if (monthIncome > 0 && monthExpenses > monthIncome) {
      tips.push({ id: 'negative', type: 'warning', message: t('dashboard.tip_negative_balance'), action: { label: t('tabs.income_expenses'), path: '/income-expenses' } });
    }

    // Tip: high expense ratio (70-100% of income)
    if (monthIncome > 0 && monthExpenses <= monthIncome) {
      const ratio = Math.round((monthExpenses / monthIncome) * 100);
      if (ratio > 70) {
        tips.push({ id: 'high_exp', type: 'warning', message: t('dashboard.tip_high_expenses', { percent: ratio }) });
      } else {
        const savedPct = Math.round(((monthIncome - monthExpenses) / monthIncome) * 100);
        tips.push({ id: 'great_savings', type: 'success', message: t('dashboard.tip_great_savings', { percent: savedPct }) });
      }
    }

    // Tip: top expense category
    const topCategory = Object.entries(expenseCategories).sort((a, b) => (b[1] as number) - (a[1] as number))[0];
    if (topCategory) {
      const [catName, catAmount] = topCategory;
      const translatedCat = t(`categories.${getCategoryTranslationKey(catName)}`, catName);
      tips.push({
        id: 'top_cat',
        type: 'info',
        message: t('dashboard.tip_top_category', { category: translatedCat, amount: formatCurrency(catAmount as number) }),
        action: { label: t('tabs.income_expenses'), path: '/income-expenses' }
      });
    }

    // Tip: food/restaurant spending
    const foodKeywords = ['מסעדות', 'אוכל', 'בית קפה', 'cafe', 'restaurant', 'food', 'dining', 'ресторан', 'питание', 'кафе'];
    const foodExpenses = monthTx.filter(tx =>
      tx.type === 'expense' && foodKeywords.some(kw => tx.category?.toLowerCase().includes(kw.toLowerCase()))
    ).reduce((s, t) => s + parseFloat(t.amount), 0);
    if (monthExpenses > 0 && foodExpenses > 0) {
      const foodPct = Math.round((foodExpenses / monthExpenses) * 100);
      if (foodPct > 25) {
        tips.push({ id: 'food', type: 'info', message: t('dashboard.tip_high_food', { percent: foodPct }) });
      }
    }

    // Tip: no savings goals
    if (!savingsGoals || savingsGoals.length === 0) {
      tips.push({ id: 'no_goal', type: 'info', message: t('dashboard.tip_no_savings_goal'), action: { label: t('dashboard.tip_set_goal'), path: '/savings' } });
    }

    return tips.slice(0, 4);
  };

  const financialTips = generateTips();

  // ── KPI sub-label derivations (Tier 1.4 + Tier 2.1) ──────────────────────
  const kpiNow          = new Date();
  const monthlyIncome   = (summary as any)?.monthlyIncome   || 0;
  const monthlyExpenses = (summary as any)?.monthlyExpenses || 0;
  const totalSavings    = (summary as any)?.totalSavings    || 0;
  const totalBalance    = (summary as any)?.totalBalance    || 0;

  // Expense ratio and savings rate (current month)
  const expenseRatio = monthlyIncome > 0
    ? Math.round((monthlyExpenses / monthlyIncome) * 100) : null;
  const savingsRate = monthlyIncome > 0
    ? Math.round(((monthlyIncome - monthlyExpenses) / monthlyIncome) * 100) : null;

  // Month-over-month: compute previous month totals from cached transactions
  const prevMonthStart = startOfMonth(subMonths(kpiNow, 1));
  const prevMonthEnd   = endOfMonth(subMonths(kpiNow, 1));
  const prevMonthTx    = (transactions || []).filter(tx => {
    const d = new Date(tx.date);
    return d >= prevMonthStart && d <= prevMonthEnd;
  });
  const hasPrevData  = prevMonthTx.length > 0;
  const prevIncome   = prevMonthTx
    .filter(tx => tx.type === 'income')
    .reduce((s, tx) => s + parseFloat(tx.amount), 0);
  const prevExpenses = prevMonthTx
    .filter(tx => tx.type === 'expense')
    .reduce((s, tx) => s + parseFloat(tx.amount), 0);
  const incomeDelta   = monthlyIncome - prevIncome;
  const expensesDelta = monthlyExpenses - prevExpenses;

  // CSS colour classes for sub-labels
  const balanceClass = totalBalance >= 0 ? 'good' : 'warning';
  const expenseClass = expenseRatio === null ? 'neutral'
    : expenseRatio > 80 ? 'warning' : expenseRatio > 50 ? 'neutral' : 'good';
  const savingsClass = savingsRate === null ? 'neutral'
    : savingsRate >= 20 ? 'good' : savingsRate >= 10 ? 'neutral' : 'warning';

  // Get yearly chart data
  const getYearlyChartData = () => {
    if (!transactions || transactions.length === 0) return [];
    
    const currentYear = new Date().getFullYear();
    const yearStart = startOfYear(new Date(currentYear, 0, 1));
    const yearEnd = endOfYear(new Date(currentYear, 11, 31));
    
    const months = eachMonthOfInterval({ start: yearStart, end: yearEnd });
    const locale = i18n.language === 'he' ? he : i18n.language === 'ru' ? ru : enUS;
    
    return months.map(month => {
      const monthTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getMonth() === month.getMonth() && 
               transactionDate.getFullYear() === month.getFullYear();
      });
      
      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      return {
        month: format(month, 'MMM', { locale }),
        income,
        expenses,
      };
    });
  };

  return (
    <>
      {showWelcome && user && (
        <WelcomeModal
          username={user.username}
          onComplete={handleWelcomeComplete}
        />
      )}
    <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-dashboard">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-foreground mb-1 sm:mb-3" data-testid="text-dashboard-title">
                {getGreeting()}
              </h2>
              <p className="text-sm sm:text-lg text-muted-foreground" data-testid="text-dashboard-subtitle">
                {t('dashboard.subtitle')}
              </p>
            </div>
            <CompactUpgradeButton />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Total Balance Card */}
          <Card 
            data-testid="card-total-balance"
            className="cursor-pointer hover-elevate transition-colors"
            onClick={() => setLocation('/income-expenses')}
          >
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-base font-medium text-muted-foreground">{t('dashboard.total_balance')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-foreground" data-testid="text-total-balance">
                    {formatCurrency(totalBalance)}
                  </p>
                  <p className={`kpi-sublabel ${balanceClass}`}>
                    {totalBalance >= 0 ? t('dashboard.kpi_balance_positive') : t('dashboard.kpi_balance_negative')}
                  </p>
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Income Card */}
          <Card 
            data-testid="card-monthly-income"
            className="cursor-pointer hover-elevate transition-colors"
            onClick={() => setLocation('/income-expenses')}
          >
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-base font-medium text-muted-foreground">{t('dashboard.monthly_income')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-financial-income" data-testid="text-monthly-income">
                    {formatCurrency(monthlyIncome)}
                  </p>
                  {hasPrevData ? (
                    <p className={`kpi-sublabel ${incomeDelta >= 0 ? 'good' : 'warning'}`}>
                      {incomeDelta >= 0 ? '+' : '-'}{formatCurrency(Math.abs(incomeDelta))} {t('dashboard.vs_last_month')}
                    </p>
                  ) : savingsRate !== null ? (
                    <p className={`kpi-sublabel ${savingsClass}`}>
                      {savingsRate}% {t('dashboard.kpi_savings_rate')}
                    </p>
                  ) : null}
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6 text-green-600 dark:text-green-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Monthly Expenses Card */}
          <Card 
            data-testid="card-monthly-expenses"
            className="cursor-pointer hover-elevate transition-colors"
            onClick={() => setLocation('/income-expenses')}
          >
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-base font-medium text-muted-foreground">{t('dashboard.monthly_expenses')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-financial-expense" data-testid="text-monthly-expenses">
                    {formatCurrency(monthlyExpenses)}
                  </p>
                  {expenseRatio !== null && (
                    <p className={`kpi-sublabel ${expenseClass}`}>
                      {expenseRatio}% {t('dashboard.kpi_of_income')}
                    </p>
                  )}
                  {hasPrevData && (
                    <p className={`kpi-sublabel ${expensesDelta <= 0 ? 'good' : 'warning'}`}>
                      {expensesDelta >= 0 ? '+' : '-'}{formatCurrency(Math.abs(expensesDelta))} {t('dashboard.vs_last_month')}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-red-100 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-5 h-5 sm:w-6 sm:h-6 text-red-600 dark:text-red-400" />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Total Savings Card */}
          <Card 
            data-testid="card-total-savings"
            className="cursor-pointer hover-elevate transition-colors"
            onClick={() => setLocation('/savings')}
          >
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-base font-medium text-muted-foreground">{t('savings.total_savings')}</p>
                  <p className="text-2xl sm:text-3xl font-bold text-financial-savings" data-testid="text-total-savings">
                    {formatCurrency(totalSavings)}
                  </p>
                  {savingsRate !== null && (
                    <p className={`kpi-sublabel ${savingsClass}`}>
                      {savingsRate}% {t('dashboard.kpi_savings_rate')}
                    </p>
                  )}
                </div>
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-100 dark:bg-amber-900/20 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Usage Limit Warning */}
        <UsageLimitWarning feature="transactions" />

        {/* Financial Tips */}
        {financialTips.length > 0 && (
          <Card className="mb-6">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                {t('dashboard.financial_tips_title')}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {financialTips.map(tip => (
                <div
                  key={tip.id}
                  className={`flex gap-3 p-3 rounded-lg ${
                    tip.type === 'warning' ? 'bg-red-50 dark:bg-red-900/15' :
                    tip.type === 'success' ? 'bg-green-50 dark:bg-green-900/15' :
                    'bg-blue-50 dark:bg-blue-900/15'
                  }`}
                >
                  <div className="shrink-0 mt-0.5">
                    {tip.type === 'warning' && <AlertTriangle className="w-4 h-4 text-red-500" />}
                    {tip.type === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                    {tip.type === 'info' && <Info className="w-4 h-4 text-blue-500" />}
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col gap-1">
                    <p className={`text-sm ${
                      tip.type === 'warning' ? 'text-red-800 dark:text-red-300' :
                      tip.type === 'success' ? 'text-green-800 dark:text-green-300' :
                      'text-blue-800 dark:text-blue-300'
                    }`}>
                      {tip.message}
                    </p>
                    {tip.action && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="self-start h-7 px-2 text-xs"
                        onClick={() => setLocation(tip.action!.path)}
                      >
                        {tip.action.label}
                        <ChevronRight className="w-3 h-3 ltr:ml-1 rtl:mr-1 rtl:rotate-180" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        {/* Yearly Chart */}
        {transactions && transactions.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>{t('transactions.yearly_overview')}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={getYearlyChartData()}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <ChartTooltip />
                  <Legend />
                  <Bar dataKey="income" fill="#10b981" name={t('transactions.income')} />
                  <Bar dataKey="expenses" fill="#ef4444" name={t('transactions.expense')} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}

        {/* Charts and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Expense Categories Chart */}
          <Card data-testid="card-expense-categories">
            <CardHeader>
              <CardTitle>{t('dashboard.expense_categories')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(expenseCategories).length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-8 text-center">
                    <p className="text-muted-foreground">{t('dashboard.no_expense_data')}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation('/income-expenses')}
                      data-testid="button-add-first-expense"
                    >
                      <TrendingDown className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                      {t('dashboard.add_first_transaction')}
                    </Button>
                  </div>
                ) : (
                  Object.entries(expenseCategories).map(([category, amount], index) => (
                    <div key={category} className="flex items-center justify-between" data-testid={`item-expense-category-${index}`}>
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <div className={`w-4 h-4 rounded-full bg-chart-${(index % 5) + 1}`}></div>
                        <span className="text-sm text-foreground">{t(`categories.${getCategoryTranslationKey(category)}`)}</span>
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {formatCurrency(amount as number)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Transactions */}
          <Card data-testid="card-recent-transactions">
            <CardHeader>
              <CardTitle>{t('dashboard.recent_transactions')}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentTransactions.length === 0 ? (
                  <div className="flex flex-col items-center gap-3 py-8 text-center">
                    <p className="text-muted-foreground">{t('dashboard.no_recent_transactions')}</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setLocation('/income-expenses')}
                      data-testid="button-add-first-transaction"
                    >
                      <TrendingUp className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
                      {t('dashboard.add_first_transaction')}
                    </Button>
                  </div>
                ) : (
                  recentTransactions.map((transaction: any, index: number) => (
                    <div key={transaction.id} className="flex items-center justify-between" data-testid={`item-recent-transaction-${index}`}>
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                          {transaction.type === 'income' ? (
                            <TrendingUp className="w-4 h-4 text-green-600" />
                          ) : (
                            <TrendingDown className="w-4 h-4 text-red-600" />
                          )}
                        </div>
                        <div>
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <p className="text-sm font-medium text-foreground">{transaction.description}</p>
                            {transaction.attachments && transaction.attachments.length > 0 && (
                              <Paperclip className="w-3 h-3 text-muted-foreground" />
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString('he-IL')}
                          </p>
                        </div>
                      </div>
                      <span className={`text-sm font-medium ${
                        transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {transaction.type === 'income' ? '+' : '-'}{formatCurrency(Math.abs(parseFloat(transaction.amount)))}
                      </span>
                    </div>
                  ))
                )}
                
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
    </>
  );
}
