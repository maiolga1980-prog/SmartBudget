import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import { TransactionForm } from "@/components/transaction-form";
import { useTransactions, useDeleteTransaction } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Trash2, Paperclip } from "lucide-react";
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
    }).format(amount);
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

        {/* Transactions Table */}
        <Card data-testid="card-transactions-table">
          <CardHeader>
            <CardTitle>{t('transactions.all_transactions')}</CardTitle>
          </CardHeader>
          <CardContent>
            {!transactions || transactions.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No transactions yet</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">{t('transactions.date')}</TableHead>
                      <TableHead className="text-right">{t('transactions.description')}</TableHead>
                      <TableHead className="text-right">{t('transactions.category')}</TableHead>
                      <TableHead className="text-right">{t('transactions.amount')}</TableHead>
                      <TableHead className="text-right">קבצים</TableHead>
                      <TableHead className="text-right">{t('transactions.actions')}</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.map((transaction: any) => (
                      <TableRow key={transaction.id} className="hover:bg-muted/50" data-testid={`row-transaction-${transaction.id}`}>
                        <TableCell className="whitespace-nowrap text-sm text-foreground">
                          {new Date(transaction.date).toLocaleDateString('he-IL')}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-foreground">
                          {transaction.description}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-foreground">
                          {transaction.category}
                        </TableCell>
                        <TableCell className={`whitespace-nowrap text-sm font-medium ${
                          transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {transaction.type === 'income' ? '+' : '-'}
                          {formatCurrency(Math.abs(parseFloat(transaction.amount)))}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm text-center">
                          {transaction.attachments && transaction.attachments.length > 0 ? (
                            <div className="flex items-center justify-center">
                              <Paperclip className="w-4 h-4 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground ml-1">
                                {transaction.attachments.length}
                              </span>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell className="whitespace-nowrap text-sm">
                          <div className="flex items-center space-x-2 rtl:space-x-reverse">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(transaction)}
                              data-testid={`button-edit-transaction-${transaction.id}`}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  data-testid={`button-delete-transaction-${transaction.id}`}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Delete Transaction</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Are you sure you want to delete this transaction? This action cannot be undone.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>{t('actions.cancel')}</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDelete(transaction.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    {t('actions.delete')}
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
