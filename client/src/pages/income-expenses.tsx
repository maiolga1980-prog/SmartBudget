import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { TransactionForm } from "@/components/transaction-form";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  Plus, Edit, Trash2, Paperclip, 
  Utensils, Car, Gamepad2, Heart, ShoppingBag, 
  Zap, GraduationCap, Shield, Home, Smartphone,
  Package, Megaphone, Building, Truck, Receipt,
  DollarSign, Briefcase, TrendingUp, Gift, CreditCard,
  Store, Users, BarChart3, Handshake, Wallet,
  Coffee, Scissors, Dumbbell, Paintbrush, Plane, 
  Fuel, Wrench, Pill, PawPrint, Coins, HousePlus, 
  Calculator, Presentation, Globe, Bitcoin, 
  Dice6, ShoppingCart, FileImage, Stethoscope
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function IncomeExpenses() {
  const { t } = useTranslation();
  const { data: transactions, isLoading } = useTransactions();
  const deleteTransaction = useDeleteTransaction();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [selectedView, setSelectedView] = useState<'all' | 'income' | 'expense'>('all');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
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
      "שירותים ייעוץ": "consulting",
      "רווחי מסחר": "trading_profits",
      "עמלות ומתווכות": "commissions",
      "הכנסות אחרות": "other_income"
    };
    return nameToKeyMap[categoryName] || categoryName;
  };

  const getCategoryIcon = (categoryName: string) => {
    const iconMap: { [key: string]: any } = {
      // הוצאות בסיסיות
      "מזון ומשקאות": Utensils,
      "תחבורה": Car,
      "בידור ופנאי": Gamepad2,
      "בריאות ותרופות": Stethoscope,
      "קניות ביגוד": ShoppingBag,
      "חשבונות (חשמל, מים, גז)": Zap,
      "חינוך וילדים": GraduationCap,
      "ביטוחים": Shield,
      "משכנתא/שכירות": Home,
      "תקשורת (טלפון, אינטרנט)": Smartphone,
      
      // הוצאות חיים נוספות
      "חיות מחמד": PawPrint,
      "בית קפה ומסעדות": Coffee,
      "טיפוח ויופי": Scissors,
      "ספורט וכושר": Dumbbell,
      "תחביבים": Paintbrush,
      "מתנות לאחרים": Gift,
      "טיולים ונופש": Plane,
      "דלק וחניה": Fuel,
      "תחזוקת רכב": Wrench,
      "הלוואות והחזרים": CreditCard,
      "תרומות וצדקה": Heart,
      "ויטמינים ותוספי תזונה": Pill,
      
      // הוצאות עסק
      "רכישת סחורה": Package,
      "הוצאות שיווק ופרסום": Megaphone,
      "הוצאות משרד": Building,
      "הוצאות תחבורה עסקית": Truck,
      "עמלות ועלויות": Receipt,
      
      // הכנסות בסיסיות
      "משכורת": DollarSign,
      "פרילנס/עבודה עצמאית": Briefcase,
      "השקעות ודיבידנדים": TrendingUp,
      "קצבאות וביטוח לאומי": Gift,
      "מתנות ומענקים": CreditCard,
      
      // הכנסות נוספות
      "הכנסות משכירות": HousePlus,
      "מכירת חפצים": ShoppingCart,
      "מענק ממשלתי": FileImage,
      "פיצויים ביטוח": Shield,
      "החזרי מס": Calculator,
      "הכנסות פסיביות": Coins,
      "שכר הרצאות/הדרכות": Presentation,
      "מכירות באינטרנט": Globe,
      "הכנסות קריפטו": Bitcoin,
      "הכנסות מהימורים/לוטו": Dice6,
      
      // הכנסות עסק
      "מכירות מוצרים": Store,
      "שירותים ייעוץ": Users,
      "רווחי מסחר": BarChart3,
      "עמלות ומתווכות": Handshake,
      "הכנסות אחרות": Wallet
    };
    return iconMap[categoryName] || Wallet;
  };

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteTransaction.mutate(id);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingTransaction(null);
  };

  // Group transactions by category
  const groupTransactionsByCategory = (txns: any[]) => {
    const grouped: { [key: string]: any[] } = {};
    txns.forEach(txn => {
      if (!grouped[txn.category]) {
        grouped[txn.category] = [];
      }
      grouped[txn.category].push(txn);
    });
    return grouped;
  };

  // Filter transactions based on selected view
  const filteredTransactions = transactions?.filter(txn => {
    if (selectedView === 'all') return true;
    return txn.type === selectedView;
  }) || [];

  const groupedTransactions = groupTransactionsByCategory(filteredTransactions);

  // Calculate category totals
  const getCategoryTotal = (categoryTransactions: any[]) => {
    return categoryTransactions.reduce((sum, txn) => sum + Math.abs(parseFloat(txn.amount)), 0);
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 fade-in" data-testid="page-income-expenses">
        <div className="max-w-7xl mx-auto">
          <Skeleton className="h-8 w-64 mb-2" />
          <Skeleton className="h-4 w-96 mb-8" />
          <Skeleton className="h-64 mb-6" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-income-expenses">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-transactions-title">
              {t('transactions.title')}
            </h2>
            <p className="text-muted-foreground" data-testid="text-transactions-subtitle">
              {t('transactions.subtitle')}
            </p>
          </div>
          <Button 
            onClick={() => setShowForm(true)}
            data-testid="button-add-transaction"
          >
            <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {t('transactions.add_transaction')}
          </Button>
        </div>

        {/* Add Transaction Form */}
        {showForm && (
          <Card className="mb-6" data-testid="card-transaction-form">
            <CardHeader>
              <CardTitle>
                {editingTransaction ? t('actions.edit') : t('transactions.new_transaction')}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TransactionForm
                transaction={editingTransaction}
                onSuccess={handleFormClose}
                onCancel={handleFormClose}
              />
            </CardContent>
          </Card>
        )}

        {/* View Selection */}
        <div className="flex justify-center mb-6">
          <div className="flex bg-muted rounded-lg p-1" data-testid="toggle-view-type">
            <Button
              variant={selectedView === 'all' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('all')}
              className={`px-6 ${selectedView === 'all' ? 'bg-primary text-primary-foreground' : ''}`}
              data-testid="button-view-all"
            >
              {t('transactions.all_transactions')}
            </Button>
            <Button
              variant={selectedView === 'income' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('income')}
              className={`px-6 ${selectedView === 'income' ? 'bg-green-500 text-white hover:bg-green-600' : ''}`}
              data-testid="button-view-income"
            >
              {t('transactions.income')}
            </Button>
            <Button
              variant={selectedView === 'expense' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('expense')}
              className={`px-6 ${selectedView === 'expense' ? 'bg-red-500 text-white hover:bg-red-600' : ''}`}
              data-testid="button-view-expense"
            >
              {t('transactions.expense')}
            </Button>
          </div>
        </div>

        {/* Transactions by Categories */}
        {!transactions || transactions.length === 0 ? (
          <Card data-testid="card-no-transactions">
            <CardContent className="text-center py-12">
              <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-lg text-muted-foreground mb-2">{t('transactions.no_transactions')}</p>
              <p className="text-sm text-muted-foreground">{t('transactions.start_first_transaction')}</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {Object.entries(groupedTransactions).map(([category, categoryTransactions]) => {
              const IconComponent = getCategoryIcon(category);
              const totalAmount = getCategoryTotal(categoryTransactions);
              const isIncome = categoryTransactions[0]?.type === 'income';
              
              return (
                <Card key={category} className="overflow-hidden" data-testid={`card-category-${category}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3 rtl:space-x-reverse">
                        <div className={`p-3 rounded-lg ${
                          isIncome 
                            ? 'bg-green-100 dark:bg-green-900/20' 
                            : 'bg-red-100 dark:bg-red-900/20'
                        }`}>
                          <IconComponent className={`w-6 h-6 ${
                            isIncome ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                          }`} />
                        </div>
                        <div>
                          <h3 className="text-lg font-semibold text-foreground">
                            {t(`categories.${getCategoryTranslationKey(category)}`)}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {categoryTransactions.length} עסקאות
                          </p>
                        </div>
                      </div>
                      <div className="text-left">
                        <p className={`text-2xl font-bold ${
                          isIncome ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {isIncome ? '+' : '-'}{formatCurrency(totalAmount)}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      {categoryTransactions.map((transaction: any) => (
                        <div key={transaction.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors" data-testid={`transaction-${transaction.id}`}>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 rtl:space-x-reverse mb-1">
                              <p className="text-sm font-medium text-foreground">{transaction.description}</p>
                              {transaction.attachments && transaction.attachments.length > 0 && (
                                <Paperclip className="w-3 h-3 text-muted-foreground" />
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {new Date(transaction.date).toLocaleDateString('he-IL')}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <span className={`text-sm font-medium ${
                              transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}>
                              {transaction.type === 'income' ? '+' : '-'}
                              {formatCurrency(Math.abs(parseFloat(transaction.amount)))}
                            </span>
                            <div className="flex items-center space-x-1 rtl:space-x-reverse">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEdit(transaction)}
                                className="h-8 w-8 p-0"
                                data-testid={`button-edit-${transaction.id}`}
                              >
                                <Edit className="w-3 h-3" />
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    data-testid={`button-delete-${transaction.id}`}
                                  >
                                    <Trash2 className="w-3 h-3 text-destructive" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>מחיקת עסקה</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      האם אתה בטוח שברצונך למחוק את העסקה הזו? פעולה זו לא ניתנת לביטול.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>ביטול</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(transaction.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                    >
                                      מחק
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
