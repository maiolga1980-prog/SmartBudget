import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useTranslation } from "react-i18next";
import { useDashboardSummary } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Wallet, TrendingUp, TrendingDown, Target, Paperclip } from "lucide-react";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { t } = useTranslation();
  const { data: summary, isLoading } = useDashboardSummary();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 fade-in" data-testid="page-dashboard">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const expenseCategories = (summary as any)?.expensesByCategory || {};
  const recentTransactions = (summary as any)?.recentTransactions || [];

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-dashboard">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-3xl font-bold text-foreground mb-3" data-testid="text-dashboard-title">
                {t('dashboard.title')}
              </h2>
              <p className="text-lg text-muted-foreground" data-testid="text-dashboard-subtitle">
                {t('dashboard.subtitle')}
              </p>
            </div>
            <CompactUpgradeButton />
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Balance Card */}
          <Card 
            data-testid="card-total-balance"
            className="cursor-pointer hover-elevate transition-colors"
            onClick={() => setLocation('/income-expenses')}
          >
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-muted-foreground">{t('dashboard.total_balance')}</p>
                  <p className="text-3xl font-bold text-foreground" data-testid="text-total-balance">
                    {formatCurrency((summary as any)?.totalBalance || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-primary" />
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
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-muted-foreground">{t('dashboard.monthly_income')}</p>
                  <p className="text-3xl font-bold text-financial-income" data-testid="text-monthly-income">
                    {formatCurrency((summary as any)?.monthlyIncome || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-green-600" />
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
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-muted-foreground">{t('dashboard.monthly_expenses')}</p>
                  <p className="text-3xl font-bold text-financial-expense" data-testid="text-monthly-expenses">
                    {formatCurrency((summary as any)?.monthlyExpenses || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                  <TrendingDown className="w-6 h-6 text-red-600" />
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
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-medium text-muted-foreground">{t('savings.total_savings')}</p>
                  <p className="text-3xl font-bold text-financial-savings" data-testid="text-total-savings">
                    {formatCurrency((summary as any)?.totalSavings || 0)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                  <Target className="w-6 h-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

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
                  <p className="text-muted-foreground text-center py-8 text-lg">
                    {t('dashboard.no_expense_data')}
                  </p>
                ) : (
                  Object.entries(expenseCategories).map(([category, amount], index) => (
                    <div key={category} className="flex items-center justify-between" data-testid={`item-expense-category-${index}`}>
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <div className={`w-4 h-4 rounded-full bg-chart-${(index % 5) + 1}`}></div>
                        <span className="text-sm text-foreground">{category}</span>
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
                  <p className="text-muted-foreground text-center py-4">
                    No recent transactions
                  </p>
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
  );
}
