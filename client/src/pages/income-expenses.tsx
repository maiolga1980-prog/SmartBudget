import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { TransactionForm } from "@/components/transaction-form";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
// PremiumGate removed - now using UsageLimitWarning and useCanCreateFeature
import { UsageLimitWarning, useCanCreateFeature } from "@/components/usage-limit-warning";
import { useExpertContact } from "@/hooks/use-expert-contact";
import { useToast } from "@/hooks/use-toast";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { RecurringTransactionsList } from "@/components/recurring-transactions-list";
import { 
  Plus, Edit, Trash2, Paperclip, MessageCircle, Mail,
  Utensils, Car, Gamepad2, Heart, ShoppingBag, 
  Zap, GraduationCap, Shield, Home, Smartphone,
  Package, Megaphone, Building, Truck, Receipt,
  DollarSign, Briefcase, TrendingUp, Gift, CreditCard,
  Store, Users, BarChart3, Handshake, Wallet,
  Coffee, Scissors, Dumbbell, Paintbrush, Plane, 
  Fuel, Wrench, Pill, PawPrint, Coins, HousePlus, 
  Calculator, Presentation, Globe, Bitcoin, 
  Dice6, ShoppingCart, FileImage, Stethoscope, ArrowUpRight, ArrowDownRight, Share2, Download, Calendar as CalendarIcon, RefreshCw
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { format, startOfMonth, endOfMonth, startOfYear, endOfYear, eachMonthOfInterval } from "date-fns";
import { he, enUS, ru } from 'date-fns/locale';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis, Tooltip as ChartTooltip, Legend, ResponsiveContainer } from "recharts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function IncomeExpenses() {
  const { t, i18n } = useGenderedTranslation();
  const { data: transactions, isLoading } = useTransactions();
  const deleteTransaction = useDeleteTransaction();
  const { canCreate, shouldShowUpgrade } = useCanCreateFeature('transactions');
  const { contactViaEmail, contactViaWhatsApp } = useExpertContact();
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [selectedView, setSelectedView] = useState<'all' | 'income' | 'expense'>('all');
  const [preselectedType, setPreselectedType] = useState<'income' | 'expense' | null>(null);
  const [showTypeSelector, setShowTypeSelector] = useState(false);
  const [openDialogId, setOpenDialogId] = useState<string | null>(null);
  const [viewAttachmentsId, setViewAttachmentsId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Set default month to current month
  const getCurrentMonth = () => {
    const now = new Date();
    const year = now.getUTCFullYear();
    const month = String(now.getUTCMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  };
  
  const [selectedMonth, setSelectedMonth] = useState<string>(getCurrentMonth());
  const [showRecurringDialog, setShowRecurringDialog] = useState(false);
  const [showYearlyExportDialog, setShowYearlyExportDialog] = useState(false);
  const [selectedExportYear, setSelectedExportYear] = useState<string>(new Date().getFullYear().toString());
  const [exportType, setExportType] = useState<'all' | 'income' | 'expense'>('all');
  const formRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to form when it opens
  useEffect(() => {
    if (showForm && formRef.current) {
      setTimeout(() => {
        formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  }, [showForm]);

  // Download attachment function
  const downloadAttachment = (attachment: any) => {
    try {
      const attachmentData = typeof attachment === 'string' ? JSON.parse(attachment) : attachment;
      const link = document.createElement('a');
      link.href = attachmentData.data;
      link.download = attachmentData.name || 'attachment';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading attachment:', error);
    }
  };

  // Share attachment function
  const shareAttachment = async (attachment: any) => {
    try {
      const attachmentData = typeof attachment === 'string' ? JSON.parse(attachment) : attachment;
      
      // Convert base64 to blob
      const base64Data = attachmentData.data.split(',')[1];
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: attachmentData.type });
      const file = new File([blob], attachmentData.name, { type: attachmentData.type });

      // Check if Web Share API is supported
      if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: attachmentData.name,
          text: t('transactions.share_attachment_text')
        });
      } else {
        // Fallback: copy data URL to clipboard
        await navigator.clipboard.writeText(attachmentData.data);
        toast({
          title: t('transactions.link_copied'),
          description: t('transactions.link_copied_description'),
        });
      }
    } catch (error) {
      console.error('Error sharing attachment:', error);
      toast({
        variant: "destructive",
        title: t('messages.error'),
        description: t('transactions.share_error'),
      });
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date: string | Date) => {
    const locale = i18n.language === 'he' ? 'he-IL' : i18n.language === 'ru' ? 'ru-RU' : 'en-US';
    return new Date(date).toLocaleDateString(locale);
  };

  // Contact expert handlers - now with complete financial data
  const handleContactExpert = () => {
    contactViaEmail();
  };

  const handleContactWhatsApp = () => {
    contactViaWhatsApp();
  };

  // Calculate financial overview
  const calculateOverview = () => {
    if (!transactions) return { totalIncome: 0, totalExpenses: 0, netBalance: 0 };
    
    // Filter transactions by selected month for income/expenses
    let monthFilteredTransactions = transactions;
    if (selectedMonth !== 'all') {
      const [year, month] = selectedMonth.split('-');
      monthFilteredTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getUTCFullYear() === parseInt(year) && 
               transactionDate.getUTCMonth() === parseInt(month) - 1;
      });
    }
    
    // Calculate totals based on filtered transactions
    const totalIncome = monthFilteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    const totalExpenses = monthFilteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    // Net balance is calculated from the SAME filtered transactions
    // to ensure consistency with displayed totals
    const netBalance = totalIncome - totalExpenses;
    
    return {
      totalIncome,
      totalExpenses,
      netBalance
    };
  };

  const overview = calculateOverview();

  // Get formatted month name for display
  const getSelectedMonthLabel = () => {
    if (selectedMonth === 'all') return null;
    
    const [year, monthNum] = selectedMonth.split('-');
    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
    const locale = i18n.language === 'he' ? he : i18n.language === 'ru' ? ru : enUS;
    return format(date, 'MMMM yyyy', { locale });
  };

  const selectedMonthLabel = getSelectedMonthLabel();

  // Filter transactions by selected month
  const getFilteredTransactions = () => {
    if (!transactions) return [];
    
    let filtered = transactions;
    
    // Filter by month if selected
    if (selectedMonth !== 'all') {
      const [year, month] = selectedMonth.split('-');
      filtered = filtered.filter(t => {
        const transactionDate = new Date(t.date);
        // Use UTC to match how months are extracted
        return transactionDate.getUTCFullYear() === parseInt(year) && 
               transactionDate.getUTCMonth() === parseInt(month) - 1;
      });
    }
    
    // Filter by type
    if (selectedView !== 'all') {
      filtered = filtered.filter(t => t.type === selectedView);
    }

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(t =>
        (t.description?.toLowerCase().includes(q)) ||
        (t.category?.toLowerCase().includes(q))
      );
    }
    
    return filtered;
  };

  // Get available months from transactions
  const getAvailableMonths = () => {
    if (!transactions || transactions.length === 0) return [];
    
    const months = new Set<string>();
    transactions.forEach(t => {
      const date = new Date(t.date);
      // Use UTC to avoid timezone issues
      const monthKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
      months.add(monthKey);
    });
    
    return Array.from(months).sort().reverse();
  };

  // Export transactions to CSV
  const exportToCSV = () => {
    const dataToExport = getFilteredTransactions();
    
    if (dataToExport.length === 0) {
      toast({
        variant: "destructive",
        title: t('messages.error'),
        description: t('transactions.no_transactions'),
      });
      return;
    }
    
    // CSV headers
    const headers = [
      t('transactions.date'),
      t('transactions.type'),
      t('transactions.category'),
      t('transactions.description'),
      t('transactions.amount')
    ].join(',');
    
    // CSV rows
    const rows = dataToExport.map(transaction => {
      const categoryKey = getCategoryTranslationKey(transaction.category);
      return [
        formatDate(transaction.date),
        t(`transactions.${transaction.type}`),
        t(`categories.${categoryKey}`),
        `"${transaction.description || ''}"`,
        transaction.amount
      ].join(',');
    });
    
    const csvContent = [headers, ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    const monthLabel = selectedMonth === 'all' ? 'all' : selectedMonth;
    link.setAttribute('href', url);
    link.setAttribute('download', `SmartBudget_${monthLabel}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: t('messages.success'),
      description: t('transactions.export_month_data'),
    });
  };

  // Export annual report to CSV for accountant
  const exportYearlyCSV = () => {
    const year = parseInt(selectedExportYear);
    const allTx = transactions || [];
    const yearly = allTx.filter(tx => {
      const txYear = new Date(tx.date).getUTCFullYear();
      if (txYear !== year) return false;
      if (exportType === 'income') return tx.type === 'income';
      if (exportType === 'expense') return tx.type === 'expense';
      return true;
    });

    if (yearly.length === 0) {
      toast({ variant: "destructive", title: t('messages.error'), description: t('transactions.no_transactions') });
      return;
    }

    const locale = i18n.language === 'he' ? he : i18n.language === 'ru' ? ru : enUS;
    const BOM = '\uFEFF';
    const rows: string[] = [];

    // Title
    rows.push(`"SmartBudget - ${i18n.language === 'he' ? 'דוח שנתי' : i18n.language === 'ru' ? 'Годовой отчет' : 'Annual Report'} ${year}"`);
    rows.push('');

    // Group by month
    for (let m = 0; m < 12; m++) {
      const monthTx = yearly.filter(tx => new Date(tx.date).getUTCMonth() === m);
      if (monthTx.length === 0) continue;

      const monthName = format(new Date(year, m, 1), 'MMMM yyyy', { locale });
      rows.push(`"${monthName}"`);
      rows.push([
        t('transactions.date'),
        t('transactions.type'),
        t('transactions.category'),
        t('transactions.description'),
        t('transactions.amount')
      ].join(','));

      let monthIncome = 0, monthExpense = 0;
      monthTx
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
        .forEach(tx => {
          const catKey = getCategoryTranslationKey(tx.category);
          rows.push([
            formatDate(tx.date),
            t(`transactions.${tx.type}`),
            t(`categories.${catKey}`),
            `"${tx.description || ''}"`,
            tx.type === 'income' ? `+${tx.amount}` : `-${tx.amount}`
          ].join(','));
          if (tx.type === 'income') monthIncome += Number(tx.amount);
          else monthExpense += Number(tx.amount);
        });

      rows.push(`"${i18n.language === 'he' ? 'סה"כ הכנסות' : i18n.language === 'ru' ? 'Итого доходы' : 'Total Income'}",,,, +${monthIncome.toFixed(2)}`);
      rows.push(`"${i18n.language === 'he' ? 'סה"כ הוצאות' : i18n.language === 'ru' ? 'Итого расходы' : 'Total Expenses'}",,,, -${monthExpense.toFixed(2)}`);
      rows.push(`"${i18n.language === 'he' ? 'מאזן חודשי' : i18n.language === 'ru' ? 'Баланс месяца' : 'Monthly Balance'}",,,, ${(monthIncome - monthExpense).toFixed(2)}`);
      rows.push('');
    }

    // Yearly summary
    const totalIncome = yearly.filter(t => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0);
    const totalExpense = yearly.filter(t => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0);
    rows.push(`"${i18n.language === 'he' ? `סיכום שנתי ${year}` : i18n.language === 'ru' ? `Годовой итог ${year}` : `Yearly Summary ${year}`}"`);
    rows.push(`"${i18n.language === 'he' ? 'סה"כ הכנסות' : i18n.language === 'ru' ? 'Итого доходы' : 'Total Income'}",,,, +${totalIncome.toFixed(2)}`);
    rows.push(`"${i18n.language === 'he' ? 'סה"כ הוצאות' : i18n.language === 'ru' ? 'Итого расходы' : 'Total Expenses'}",,,, -${totalExpense.toFixed(2)}`);
    rows.push(`"${i18n.language === 'he' ? 'רווח/הפסד שנתי' : i18n.language === 'ru' ? 'Прибыль/Убыток' : 'Net Profit/Loss'}",,,, ${(totalIncome - totalExpense).toFixed(2)}`);

    const csvContent = BOM + rows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', `SmartBudget_Annual_${year}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setShowYearlyExportDialog(false);
    toast({ title: t('messages.success'), description: `${i18n.language === 'he' ? 'דוח שנתי יוצא בהצלחה' : i18n.language === 'ru' ? 'Годовой отчет экспортирован' : 'Annual report exported successfully'}` });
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
      "שיפוצים": "renovations",
      "ריהוט": "furniture",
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
      "שירותי ליווי מקצועי": Users,
      "רווחי מסחר": BarChart3,
      "עמלות ומתווכות": Handshake,
      "הכנסות אחרות": Wallet
    };
    return iconMap[categoryName] || Wallet;
  };

  const handleEdit = (transaction: any) => {
    setOpenDialogId(null); // Close any open dialog first
    setEditingTransaction(transaction);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    deleteTransaction.mutate(id);
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingTransaction(null);
    setPreselectedType(null);
  };

  const handleAddTransaction = (type?: 'income' | 'expense') => {
    if (!canCreate) {
      // Show upgrade prompt, user reached limit
      return;
    }
    
    if (type) {
      // If type is specified, open form directly
      setPreselectedType(type);
      setShowForm(true);
    } else {
      // If no type specified, show type selector dialog first
      setShowTypeSelector(true);
    }
  };

  const handleTypeSelection = (type: 'income' | 'expense') => {
    setShowTypeSelector(false);
    setPreselectedType(type);
    setShowForm(true);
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

  // Filter transactions based on selected view and month
  const filteredTransactions = getFilteredTransactions();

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
    <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-income-expenses">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1 sm:mb-2" data-testid="text-transactions-title">
              {t('transactions.title')}
            </h1>
            <p className="text-muted-foreground text-sm sm:text-lg" data-testid="text-transactions-subtitle">
              {t('transactions.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <CompactUpgradeButton />
            <Button 
            onClick={() => handleAddTransaction()}
            disabled={!canCreate}
            size="icon"
            className="bg-orange-500 text-white hover:bg-orange-600 border border-orange-500 shadow-md rounded-full w-11 h-11 flex items-center justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            data-testid="button-add-transaction-header"
          >
            <Plus className="w-5 h-5" />
          </Button>
          </div>
        </div>

        {/* Usage Limit Warning */}
        <UsageLimitWarning feature="transactions" />

        {/* Financial Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 mb-6 sm:mb-8">
          <Card className="border-2 border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20" data-testid="card-total-income">
            <CardHeader className="pb-2 sm:pb-3 p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-green-700 dark:text-green-300">
                    {t('transactions.total_income')}
                    {selectedMonthLabel && (
                      <span className="block text-[10px] sm:text-xs opacity-80 mt-0.5">
                        {selectedMonthLabel}
                      </span>
                    )}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-green-800 dark:text-green-200">
                    {formatCurrency(overview.totalIncome)}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-green-200 dark:bg-green-800 rounded-lg">
                  <ArrowUpRight className="w-5 h-5 sm:w-6 sm:h-6 text-green-700 dark:text-green-300" />
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className="border-2 border-red-200 dark:border-red-800 bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/20" data-testid="card-total-expenses">
            <CardHeader className="pb-2 sm:pb-3 p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs sm:text-sm font-medium text-red-700 dark:text-red-300">
                    {t('transactions.total_expenses')}
                    {selectedMonthLabel && (
                      <span className="block text-[10px] sm:text-xs opacity-80 mt-0.5">
                        {selectedMonthLabel}
                      </span>
                    )}
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-red-800 dark:text-red-200">
                    {formatCurrency(overview.totalExpenses)}
                  </p>
                </div>
                <div className="p-2 sm:p-3 bg-red-200 dark:bg-red-800 rounded-lg">
                  <ArrowDownRight className="w-5 h-5 sm:w-6 sm:h-6 text-red-700 dark:text-red-300" />
                </div>
              </div>
            </CardHeader>
          </Card>

          <Card className={`border-2 ${overview.netBalance >= 0 
            ? 'border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20' 
            : 'border-orange-200 dark:border-orange-800 bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20'
          }`} data-testid="card-net-balance">
            <CardHeader className="pb-2 sm:pb-3 p-4 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-xs sm:text-sm font-medium ${overview.netBalance >= 0 
                    ? 'text-blue-700 dark:text-blue-300' 
                    : 'text-orange-700 dark:text-orange-300'
                  }`}>
                    {t('transactions.net_balance')}
                  </p>
                  <p className={`text-xl sm:text-2xl font-bold ${overview.netBalance >= 0 
                    ? 'text-blue-800 dark:text-blue-200' 
                    : 'text-orange-800 dark:text-orange-200'
                  }`}>
                    {overview.netBalance >= 0 ? '+' : ''}{formatCurrency(overview.netBalance)}
                  </p>
                </div>
                <div className={`p-2 sm:p-3 ${overview.netBalance >= 0 
                  ? 'bg-blue-200 dark:bg-blue-800' 
                  : 'bg-orange-200 dark:bg-orange-800'
                } rounded-lg`}>
                  <Wallet className={`w-5 h-5 sm:w-6 sm:h-6 ${overview.netBalance >= 0 
                    ? 'text-blue-700 dark:text-blue-300' 
                    : 'text-orange-700 dark:text-orange-300'
                  }`} />
                </div>
              </div>
            </CardHeader>
          </Card>
        </div>

        {/* Type Selector Dialog */}
        {showTypeSelector && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="overlay-type-selector">
            <Card className="w-full max-w-md shadow-2xl border-2" data-testid="card-type-selector">
              <CardHeader className="p-4 sm:p-6 bg-gradient-to-r from-orange-50 to-amber-50 dark:from-orange-950 dark:to-amber-950">
                <CardTitle className="text-lg sm:text-xl text-center">{t('transactions.select_transaction_type')}</CardTitle>
              </CardHeader>
              <CardContent className="p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <Button
                    onClick={() => handleTypeSelection('income')}
                    className="h-24 sm:h-32 flex flex-col items-center justify-center gap-2 sm:gap-3 bg-green-500 hover:bg-green-600 text-white shadow-lg px-4 overflow-visible"
                    data-testid="button-select-income"
                  >
                    <ArrowUpRight className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
                    <span className="text-lg sm:text-xl font-bold whitespace-normal text-center">{t('transactions.add_income')}</span>
                  </Button>
                  <Button
                    onClick={() => handleTypeSelection('expense')}
                    className="h-24 sm:h-32 flex flex-col items-center justify-center gap-2 sm:gap-3 bg-red-500 hover:bg-red-600 text-white shadow-lg px-4 overflow-visible"
                    data-testid="button-select-expense"
                  >
                    <ArrowDownRight className="w-10 h-10 sm:w-12 sm:h-12 shrink-0" />
                    <span className="text-lg sm:text-xl font-bold whitespace-normal text-center">{t('transactions.add_expense')}</span>
                  </Button>
                </div>
                <div className="mt-3 sm:mt-4 flex justify-end">
                  <Button
                    onClick={() => setShowTypeSelector(false)}
                    variant="outline"
                    data-testid="button-cancel-type-selector"
                  >
                    {t('actions.cancel')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Add Transaction Form */}
        {showForm && (
          <div ref={formRef}>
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
                  initialType={preselectedType}
                />
              </CardContent>
            </Card>
          </div>
        )}


        {/* Month Selector and Export */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 w-full sm:w-auto">
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <CalendarIcon className="w-5 h-5 text-muted-foreground" />
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-full sm:w-[200px]" data-testid="select-month">
                  <SelectValue placeholder={t('transactions.select_month')} />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-900">
                  <SelectItem value="all">{t('transactions.all_months')}</SelectItem>
                  {getAvailableMonths().map(month => {
                    const [year, monthNum] = month.split('-');
                    const date = new Date(parseInt(year), parseInt(monthNum) - 1);
                    const locale = i18n.language === 'he' ? he : i18n.language === 'ru' ? ru : enUS;
                    const monthLabel = format(date, 'MMMM yyyy', { locale });
                    return (
                      <SelectItem key={month} value={month}>
                        {monthLabel}
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>
            <Button
              onClick={exportToCSV}
              variant="outline"
              className="w-full sm:w-auto"
              data-testid="button-export"
            >
              <Download className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('transactions.export_data')}
            </Button>
            <Button
              onClick={() => setShowYearlyExportDialog(true)}
              variant="outline"
              className="w-full sm:w-auto"
              data-testid="button-export-yearly"
            >
              <Download className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {i18n.language === 'he' ? 'ייצוא שנתי לרו"ח' : i18n.language === 'ru' ? 'Годовой экспорт' : 'Annual Export'}
            </Button>
            <Button
              onClick={() => setShowRecurringDialog(true)}
              variant="outline"
              className="w-full sm:w-auto"
              data-testid="button-manage-recurring"
            >
              <RefreshCw className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('transactions.manage_recurring')}
            </Button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="transactions-search">
          <svg className="transactions-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            type="text"
            placeholder={t('transactions.search_placeholder', 'חפש עסקה, קטגוריה...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            data-testid="input-search-transactions"
          />
        </div>

        {/* View Selection */}
        <div className="flex justify-center mb-4 sm:mb-6">
          <div className="flex bg-muted rounded-lg p-1 w-full max-w-md sm:w-auto" data-testid="toggle-view-type">
            <Button
              variant={selectedView === 'all' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('all')}
              className={`flex-1 sm:flex-none px-3 sm:px-6 text-xs sm:text-sm ${selectedView === 'all' ? 'bg-primary text-primary-foreground' : ''}`}
              data-testid="button-view-all"
            >
              {t('transactions.all_transactions')}
            </Button>
            <Button
              variant={selectedView === 'income' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('income')}
              className={`flex-1 sm:flex-none px-3 sm:px-6 text-xs sm:text-sm ${selectedView === 'income' ? 'bg-green-500 text-white hover:bg-green-600' : ''}`}
              data-testid="button-view-income"
            >
              {t('transactions.income')}
            </Button>
            <Button
              variant={selectedView === 'expense' ? "default" : "ghost"}
              size="sm"
              onClick={() => setSelectedView('expense')}
              className={`flex-1 sm:flex-none px-3 sm:px-6 text-xs sm:text-sm ${selectedView === 'expense' ? 'bg-red-500 text-white hover:bg-red-600' : ''}`}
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
              <Wallet className="w-16 h-16 text-muted-foreground mx-auto mb-6" />
              <p className="text-lg text-muted-foreground mb-3">{t('transactions.no_transactions')}</p>
              <p className="text-sm text-muted-foreground mb-8">{t('transactions.start_first_transaction')}</p>
              
              {/* Quick Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <Button 
                  onClick={() => {
                    setPreselectedType('income');
                    setShowForm(true);
                  }}
                  className="flex-1 h-12 bg-green-500 hover:bg-green-600 text-white font-medium px-6 py-3 text-base border-2 border-green-500 hover:border-green-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  data-testid="button-quick-add-income"
                >
                  <ArrowUpRight className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('transactions.add_income')}
                </Button>
                <Button 
                  onClick={() => {
                    setPreselectedType('expense');
                    setShowForm(true);
                  }}
                  className="flex-1 h-12 bg-red-500 hover:bg-red-600 text-white font-medium px-6 py-3 text-base border-2 border-red-500 hover:border-red-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  data-testid="button-quick-add-expense"
                >
                  <ArrowDownRight className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('transactions.add_expense')}
                </Button>
              </div>
              
              {/* Alternative General Button */}
              <div className="mt-6">
                <Button 
                  onClick={() => {
                    setPreselectedType(null);
                    setShowForm(true);
                  }}
                  variant="outline"
                  className="h-11 px-8 text-base border-2 hover:border-primary transition-colors"
                  data-testid="button-add-general-transaction"
                >
                  <Plus className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('transactions.add_transaction')}
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {Object.entries(groupedTransactions).map(([category, categoryTransactions]) => {
              const IconComponent = getCategoryIcon(category);
              const totalAmount = getCategoryTotal(categoryTransactions);
              const isIncome = categoryTransactions[0]?.type === 'income';
              const latestDate = categoryTransactions[0]?.date;
              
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
                            {formatDate(latestDate)}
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
                              <p className="text-sm font-medium text-foreground">
                                {transaction.description}
                              </p>
                              {transaction.attachments && transaction.attachments.length > 0 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setViewAttachmentsId(transaction.id)}
                                  className="h-5 w-5 p-0"
                                  data-testid={`button-view-attachments-${transaction.id}`}
                                >
                                  <Paperclip className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                                </Button>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {formatDate(transaction.date)}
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
                              <AlertDialog open={openDialogId === transaction.id} onOpenChange={(open) => setOpenDialogId(open ? transaction.id : null)}>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-8 w-8 p-0"
                                    data-testid={`button-actions-${transaction.id}`}
                                  >
                                    <Trash2 className="w-3 h-3 text-destructive" />
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>{t('transactions.transaction_actions')}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      {t('transactions.choose_action')}
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                                    <AlertDialogCancel className="mt-0">{t('actions.cancel')}</AlertDialogCancel>
                                    <Button
                                      onClick={() => handleEdit(transaction)}
                                      className="bg-blue-600 text-white hover:bg-blue-700 mt-0"
                                      data-testid={`dialog-edit-${transaction.id}`}
                                    >
                                      <Edit className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" />
                                      {t('actions.edit')}
                                    </Button>
                                    <AlertDialogAction
                                      onClick={() => handleDelete(transaction.id)}
                                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90 mt-0"
                                      data-testid={`dialog-delete-${transaction.id}`}
                                    >
                                      <Trash2 className="w-4 h-4 ml-2 rtl:ml-0 rtl:mr-2" />
                                      {t('actions.delete')}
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

        {/* Expert Consultation Section */}
        <Card className="mt-8 bg-gradient-to-r from-orange-50 to-yellow-50 dark:from-orange-900/20 dark:to-yellow-900/20 border-2 border-orange-200 dark:border-orange-800" data-testid="card-expert-consultation">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 text-center md:text-right">
                <h3 className="text-xl font-bold text-orange-800 dark:text-orange-200 mb-2">
                  {t('transactions.need_help_managing')}
                </h3>
                <p className="text-orange-700 dark:text-orange-300 mb-4">
                  {t('transactions.expert_help_text')}
                </p>
                <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">
                  {t('transactions.professional_guidance')}
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  onClick={() => window.location.href = '/about-expert'}
                  className="bg-orange-600 hover:bg-orange-700 text-white font-medium px-6 py-3"
                  data-testid="button-expert-consultation"
                >
                  <MessageCircle className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('transactions.contact_financial_expert')}
                </Button>
                
                <div className="flex gap-2">
                  <Button 
                    onClick={handleContactExpert}
                    variant="outline"
                    size="sm"
                    className="border-orange-300 text-orange-700 hover:bg-orange-100 dark:border-orange-700 dark:text-orange-300"
                    data-testid="button-contact-email"
                  >
                    <Mail className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1" />
                    {t('savings.email')}
                  </Button>
                  <Button 
                    onClick={handleContactWhatsApp}
                    variant="outline"
                    size="sm"
                    className="border-orange-300 text-orange-700 hover:bg-orange-100 dark:border-orange-700 dark:text-orange-300"
                    data-testid="button-contact-whatsapp"
                  >
                    <span className="w-4 h-4 mr-1 rtl:mr-0 rtl:ml-1">📱</span>
                    {t('savings.whatsapp')}
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Attachments Viewer Dialog */}
        {viewAttachmentsId && (() => {
          const transaction = transactions?.find(t => t.id === viewAttachmentsId);
          if (!transaction || !transaction.attachments || transaction.attachments.length === 0) return null;
          
          return (
            <AlertDialog open={!!viewAttachmentsId} onOpenChange={() => setViewAttachmentsId(null)}>
              <AlertDialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <AlertDialogHeader>
                  <AlertDialogTitle className="text-xl font-bold text-foreground">
                    {t('transactions.attached_files')} - {transaction.description}
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    {t('transactions.view_download_files')}
                  </AlertDialogDescription>
                </AlertDialogHeader>
                
                <div className="space-y-4 py-4">
                  {transaction.attachments.map((attachment: string, index: number) => {
                    try {
                      const attachmentData = JSON.parse(attachment);
                      const isImage = attachmentData.type?.startsWith('image/');
                      
                      return (
                        <div key={index} className="border rounded-lg p-4 bg-muted/30 hover:bg-muted/50 transition-colors">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center space-x-3 rtl:space-x-reverse flex-1">
                              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                {isImage ? (
                                  <FileImage className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                ) : (
                                  <Receipt className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-foreground truncate">
                                  {attachmentData.name}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {(attachmentData.size / 1024 / 1024).toFixed(2)} MB
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-2 shrink-0">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => shareAttachment(attachment)}
                                data-testid={`button-share-${index}`}
                              >
                                <Share2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                                {t('transactions.share')}
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => downloadAttachment(attachment)}
                                data-testid={`button-download-${index}`}
                              >
                                <ArrowDownRight className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                                {t('transactions.download')}
                              </Button>
                            </div>
                          </div>
                          
                          {/* Image Preview */}
                          {isImage && (
                            <div className="mt-3 rounded-lg overflow-hidden border bg-white dark:bg-gray-800">
                              <img 
                                src={attachmentData.data} 
                                alt={attachmentData.name}
                                className="w-full h-auto max-h-96 object-contain"
                              />
                            </div>
                          )}
                        </div>
                      );
                    } catch (error) {
                      console.error('Error parsing attachment:', error);
                      return null;
                    }
                  })}
                </div>
                
                <AlertDialogFooter>
                  <AlertDialogCancel data-testid="button-close-attachments">
                    {t('actions.close')}
                  </AlertDialogCancel>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          );
        })()}

        {/* Floating Action Button for Quick Add */}
        <div className="fixed bottom-6 left-6 rtl:left-auto rtl:right-6 z-50">
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon"
                    className="h-14 w-14 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white shadow-2xl hover:shadow-3xl transition-all duration-200 border-4 border-white dark:border-gray-800"
                    data-testid="button-floating-add"
                    aria-label={t('transactions.add_new_transaction')}
                  >
                    <Plus className="w-7 h-7 font-bold" />
                  </Button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent side="right" className="bg-primary text-primary-foreground font-semibold text-base px-4 py-2">
                <p>{t('transactions.add_new_transaction')}</p>
              </TooltipContent>
            </Tooltip>
            <DropdownMenuContent 
              align="start" 
              className="w-80 p-2 bg-white dark:bg-gray-900 border-2 border-primary shadow-2xl" 
              data-testid="menu-quick-add"
            >
              <DropdownMenuItem
                onClick={() => {
                  setPreselectedType('income');
                  setShowForm(true);
                }}
                className="flex items-center gap-3 py-4 px-4 mb-1 rounded-lg bg-gradient-to-r from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 border-2 border-green-300 dark:border-green-600 hover:border-green-500 dark:hover:border-green-400 hover:shadow-lg transition-all cursor-pointer"
                data-testid="menu-add-income"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-green-500 dark:bg-green-600 shrink-0">
                  <ArrowUpRight className="w-6 h-6 text-white font-bold" />
                </div>
                <span className="text-lg font-bold text-green-700 dark:text-green-300 whitespace-nowrap">{t('transactions.add_income')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setPreselectedType('expense');
                  setShowForm(true);
                }}
                className="flex items-center gap-3 py-4 px-4 mb-1 rounded-lg bg-gradient-to-r from-red-50 to-red-100 dark:from-red-900/30 dark:to-red-800/30 border-2 border-red-300 dark:border-red-600 hover:border-red-500 dark:hover:border-red-400 hover:shadow-lg transition-all cursor-pointer"
                data-testid="menu-add-expense"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-red-500 dark:bg-red-600 shrink-0">
                  <ArrowDownRight className="w-6 h-6 text-white font-bold" />
                </div>
                <span className="text-lg font-bold text-red-700 dark:text-red-300 whitespace-nowrap">{t('transactions.add_expense')}</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setPreselectedType(null);
                  setShowForm(true);
                }}
                className="flex items-center gap-3 py-4 px-4 rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 border-2 border-blue-300 dark:border-blue-600 hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all cursor-pointer"
                data-testid="menu-add-general"
              >
                <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-500 dark:bg-blue-600 shrink-0">
                  <Plus className="w-6 h-6 text-white font-bold" />
                </div>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-300 whitespace-nowrap">{t('transactions.add_transaction')}</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Recurring Transactions Dialog */}
      <Dialog open={showRecurringDialog} onOpenChange={setShowRecurringDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto bg-white dark:bg-gray-900">
          <DialogHeader>
            <DialogTitle>{t('transactions.manage_recurring')}</DialogTitle>
          </DialogHeader>
          <RecurringTransactionsList />
        </DialogContent>
      </Dialog>

      {/* Yearly Export Dialog */}
      <Dialog open={showYearlyExportDialog} onOpenChange={setShowYearlyExportDialog}>
        <DialogContent className="bg-white dark:bg-gray-900 max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Download className="w-5 h-5" />
              {i18n.language === 'he' ? 'ייצוא שנתי לרואה חשבון' : i18n.language === 'ru' ? 'Годовой экспорт' : 'Annual Export for Accountant'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {i18n.language === 'he' ? 'בחרי שנה' : i18n.language === 'ru' ? 'Выберите год' : 'Select Year'}
              </label>
              <Select value={selectedExportYear} onValueChange={setSelectedExportYear}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-white dark:bg-gray-900">
                  {[2023, 2024, 2025, 2026].map(y => (
                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">
                {i18n.language === 'he' ? 'סוג עסקאות' : i18n.language === 'ru' ? 'Тип транзакций' : 'Transaction Type'}
              </label>
              <div className="flex gap-2">
                {(['all', 'income', 'expense'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => setExportType(type)}
                    className={`flex-1 py-2 px-2 rounded-md border text-sm font-medium transition-colors ${
                      exportType === type
                        ? 'bg-primary text-primary-foreground border-primary'
                        : 'border-border text-muted-foreground hover-elevate'
                    }`}
                  >
                    {type === 'all'
                      ? (i18n.language === 'he' ? 'הכל' : i18n.language === 'ru' ? 'Все' : 'All')
                      : type === 'income'
                        ? (i18n.language === 'he' ? 'הכנסות' : i18n.language === 'ru' ? 'Доходы' : 'Income')
                        : (i18n.language === 'he' ? 'הוצאות' : i18n.language === 'ru' ? 'Расходы' : 'Expenses')}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              {i18n.language === 'he'
                ? 'הקובץ יכלול את כל העסקאות מסודרות לפי חודש עם סיכום שנתי - מתאים לשליחה לרואה חשבון.'
                : i18n.language === 'ru'
                  ? 'Файл будет содержать все транзакции по месяцам с годовым итогом.'
                  : 'The file includes all transactions by month with yearly totals - suitable for your accountant.'}
            </p>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setShowYearlyExportDialog(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={exportYearlyCSV}>
                <Download className="w-4 h-4 ltr:mr-1 rtl:ml-1" />
                {i18n.language === 'he' ? 'הורד דוח' : i18n.language === 'ru' ? 'Скачать' : 'Download Report'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
