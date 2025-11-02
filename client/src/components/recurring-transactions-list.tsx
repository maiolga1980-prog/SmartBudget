import { useState } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import {
  useRecurringTransactions,
  useCreateRecurringTransaction,
  useUpdateRecurringTransaction,
  useDeleteRecurringTransaction,
  useProcessRecurringTransactions,
  useCreateTransactionFromRecurring,
} from "@/hooks/use-recurring-transactions";
import { RecurringTransactionDialog } from "./recurring-transaction-dialog";
import { 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw, 
  Calendar,
  DollarSign,
  AlertCircle
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { format } from "date-fns";
import { he, enUS, ru } from "date-fns/locale";

export function RecurringTransactionsList() {
  const { t, i18n } = useGenderedTranslation();
  const { data: recurringTransactions, isLoading } = useRecurringTransactions();
  const createRecurringTransaction = useCreateRecurringTransaction();
  const updateRecurringTransaction = useUpdateRecurringTransaction();
  const deleteRecurringTransaction = useDeleteRecurringTransaction();
  const processRecurringTransactions = useProcessRecurringTransactions();
  const createTransactionFromRecurring = useCreateTransactionFromRecurring();
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction);
    setDialogOpen(true);
  };

  const handleDelete = (id: number) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (deletingId) {
      deleteRecurringTransaction.mutate(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const handleProcess = () => {
    processRecurringTransactions.mutate();
  };

  const handleDialogSubmit = async (data: any) => {
    if (editingTransaction) {
      await updateRecurringTransaction.mutateAsync({
        id: editingTransaction.id,
        data,
      });
    } else {
      await createRecurringTransaction.mutateAsync(data);
    }
    setDialogOpen(false);
    setEditingTransaction(null);
  };

  const formatDate = (dateString: string) => {
    const locale = i18n.language === 'he' ? he : i18n.language === 'ru' ? ru : enUS;
    return format(new Date(dateString), 'dd/MM/yyyy', { locale });
  };

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(numAmount);
  };

  const isPendingTransaction = (transaction: any) => {
    const now = new Date();
    const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
    const currentMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
    
    if (!transaction.nextDue) return true;
    
    const nextDueDate = new Date(transaction.nextDue);
    const lastCreatedDate = transaction.lastCreated ? new Date(transaction.lastCreated) : null;
    
    return (
      nextDueDate <= currentMonthEnd &&
      (!lastCreatedDate || lastCreatedDate < currentMonthStart)
    );
  };

  const handleCreateTransaction = (transactionId: number) => {
    createTransactionFromRecurring.mutate(transactionId);
  };

  if (isLoading) {
    return (
      <Card data-testid="card-recurring-transactions">
        <CardHeader>
          <CardTitle>{t("transactions.recurring_transactions")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const activeRecurring = recurringTransactions?.filter((rt) => rt.isActive) || [];
  
  // Calculate pending recurring transactions (due now or overdue, not yet created this month)
  const now = new Date();
  // Use UTC to match timestamps from API
  const currentMonthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));
  const currentMonthEnd = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0, 23, 59, 59, 999));
  
  const pendingRecurring = activeRecurring.filter((rt) => {
    // Treat entries without nextDue as pending (should be processed)
    if (!rt.nextDue) return true;
    
    const nextDueDate = new Date(rt.nextDue);
    const lastCreatedDate = rt.lastCreated ? new Date(rt.lastCreated) : null;
    
    // Include if:
    // - nextDue is on or before end of current month (due now or overdue), AND
    // - Either never created (lastCreated is null) OR last created before current month started
    return (
      nextDueDate <= currentMonthEnd &&
      (!lastCreatedDate || lastCreatedDate < currentMonthStart)
    );
  });
  
  const variableReminders = activeRecurring.filter(
    (rt) => !rt.isFixed && rt.nextDue && new Date(rt.nextDue) <= new Date()
  );

  return (
    <>
      <Card data-testid="card-recurring-transactions">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <CardTitle className="text-xl font-bold">
            {t("transactions.recurring_transactions")}
          </CardTitle>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleProcess}
              disabled={processRecurringTransactions.isPending}
              data-testid="button-process-recurring"
            >
              <RefreshCw className={`w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 ${processRecurringTransactions.isPending ? 'animate-spin' : ''}`} />
              {t("transactions.process_recurring")}
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditingTransaction(null);
                setDialogOpen(true);
              }}
              data-testid="button-add-recurring"
            >
              <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {t("transactions.add_recurring")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Variable Transaction Reminders */}
          {variableReminders.length > 0 && (
            <div className="mb-4 space-y-2">
              {variableReminders.map((reminder) => (
                <div
                  key={reminder.id}
                  className="p-3 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg flex items-start gap-3"
                  data-testid={`reminder-${reminder.id}`}
                >
                  <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-orange-900 dark:text-orange-100">
                      {t("transactions.recurring_reminder")}
                    </p>
                    <p className="text-xs text-orange-700 dark:text-orange-300 mt-1">
                      {t("transactions.variable_reminder_text").replace("{description}", reminder.description)}
                    </p>
                  </div>
                  <Badge variant="outline" className="shrink-0">
                    {t("transactions.needs_manual_entry")}
                  </Badge>
                </div>
              ))}
            </div>
          )}

          {/* Recurring Transactions List */}
          {activeRecurring.length === 0 ? (
            <div className="text-center py-12" data-testid="empty-recurring">
              <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
              <p className="text-muted-foreground mb-4">
                {t("transactions.no_recurring_transactions")}
              </p>
              <Button
                onClick={() => {
                  setEditingTransaction(null);
                  setDialogOpen(true);
                }}
                data-testid="button-add-first-recurring"
              >
                <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {t("transactions.add_first_recurring")}
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {activeRecurring.map((transaction) => {
                const isPending = isPendingTransaction(transaction);
                return (
                  <div
                    key={transaction.id}
                    className="p-4 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors border border-muted"
                    data-testid={`recurring-${transaction.id}`}
                  >
                    <div className="flex items-start gap-4">
                      {/* Checkbox for pending transactions */}
                      {isPending && (
                        <div className="pt-1">
                          <Checkbox
                            checked={false}
                            onCheckedChange={() => handleCreateTransaction(transaction.id)}
                            disabled={createTransactionFromRecurring.isPending}
                            data-testid={`checkbox-create-${transaction.id}`}
                          />
                        </div>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium text-foreground truncate">
                            {transaction.description}
                          </h4>
                        <Badge
                          variant={transaction.type === "income" ? "default" : "secondary"}
                          className={
                            transaction.type === "income"
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                              : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                          }
                        >
                          {t(`transactions.${transaction.type}`)}
                        </Badge>
                        <Badge variant="outline">
                          {t(`transactions.${transaction.frequency}`)}
                        </Badge>
                        {!transaction.isFixed && (
                          <Badge variant="outline" className="border-orange-300 text-orange-700 dark:border-orange-700 dark:text-orange-300">
                            {t("transactions.variable_amount")}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <DollarSign className="w-3 h-3" />
                          <span className={transaction.type === "income" ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}>
                            {formatCurrency(transaction.amount)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{t("transactions.next_due")}: {formatDate(transaction.nextDue)}</span>
                        </div>
                        {transaction.lastCreated && (
                          <div className="flex items-center gap-1">
                            <span>{t("transactions.last_created")}: {formatDate(transaction.lastCreated)}</span>
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {transaction.category}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(transaction)}
                        className="h-8 w-8 p-0"
                        data-testid={`button-edit-recurring-${transaction.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(transaction.id)}
                        className="h-8 w-8 p-0"
                        data-testid={`button-delete-recurring-${transaction.id}`}
                      >
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Dialog for Add/Edit */}
      <RecurringTransactionDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleDialogSubmit}
        editingTransaction={editingTransaction}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("transactions.delete_recurring")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("goal_form.delete_confirm_desc")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("actions.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("actions.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
