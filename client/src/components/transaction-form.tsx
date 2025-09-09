import { useState } from "react";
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
import { useCreateTransaction, useUpdateTransaction, useCategories } from "@/hooks/use-financial-data";
import { Loader2, Upload, File, X } from "lucide-react";
import { useForm } from "react-hook-form";

interface TransactionFormProps {
  transaction?: any;
  onSuccess: () => void;
  onCancel: () => void;
}

export function TransactionForm({ transaction, onSuccess, onCancel }: TransactionFormProps) {
  const { t } = useTranslation();
  const { data: categories } = useCategories();
  const createTransaction = useCreateTransaction();
  const updateTransaction = useUpdateTransaction();
  const [selectedType, setSelectedType] = useState(transaction?.type || "expense");

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      description: transaction?.description || "",
      amount: transaction?.amount || "",
      category: transaction?.category || "",
      type: transaction?.type || "expense",
    },
  });

  const watchedType = watch("type");

  const filteredCategories = categories?.filter(cat => cat.type === watchedType) || [];

  const onSubmit = async (data: any) => {
    try {
      const formattedData = {
        ...data,
        amount: parseFloat(data.amount),
        date: new Date(),
      };

      if (transaction) {
        await updateTransaction.mutateAsync({ id: transaction.id, data: formattedData });
      } else {
        await createTransaction.mutateAsync(formattedData);
      }
      onSuccess();
    } catch (error) {
      // Error handling is done in the mutation hooks
    }
  };

  const handleTypeChange = (type: string) => {
    setSelectedType(type);
    setValue("type", type);
    setValue("category", ""); // Reset category when type changes
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6" data-testid="form-transaction">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div>
          <Label htmlFor="description" className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.description')}
          </Label>
          <Input
            id="description"
            {...register("description", { required: t('messages.required_field') })}
            placeholder={t('transactions.description')}
            data-testid="input-transaction-description"
          />
          {errors.description && (
            <p className="text-sm text-destructive mt-1">{errors.description.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="amount" className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.amount')}
          </Label>
          <Input
            id="amount"
            type="number"
            step="0.01"
            min="0"
            {...register("amount", { 
              required: t('messages.required_field'),
              min: { value: 0.01, message: "Amount must be greater than 0" }
            })}
            placeholder="0.00"
            data-testid="input-transaction-amount"
          />
          {errors.amount && (
            <p className="text-sm text-destructive mt-1">{errors.amount.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="category" className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.category')}
          </Label>
          <Select
            value={watch("category")}
            onValueChange={(value) => setValue("category", value)}
            data-testid="select-transaction-category"
          >
            <SelectTrigger>
              <SelectValue placeholder={t('transactions.category')} />
            </SelectTrigger>
            <SelectContent>
              {filteredCategories.map((category) => (
                <SelectItem key={category.id} value={category.name}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.category && (
            <p className="text-sm text-destructive mt-1">{errors.category.message}</p>
          )}
        </div>

        <div>
          <Label className="block text-sm font-medium text-foreground mb-2">
            {t('transactions.type')}
          </Label>
          <div className="flex bg-muted rounded-lg p-1" data-testid="toggle-transaction-type">
            <Button
              type="button"
              variant={watchedType === "income" ? "default" : "ghost"}
              size="sm"
              className={`flex-1 h-8 ${
                watchedType === "income"
                  ? "bg-green-500 text-white hover:bg-green-600"
                  : "text-muted-foreground"
              }`}
              onClick={() => handleTypeChange("income")}
              data-testid="button-type-income"
            >
              {t('transactions.income')}
            </Button>
            <Button
              type="button"
              variant={watchedType === "expense" ? "default" : "ghost"}
              size="sm"
              className={`flex-1 h-8 ${
                watchedType === "expense"
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "text-muted-foreground"
              }`}
              onClick={() => handleTypeChange("expense")}
              data-testid="button-type-expense"
            >
              {t('transactions.expense')}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-4 rtl:space-x-reverse">
        <Button
          type="submit"
          disabled={isSubmitting}
          data-testid="button-save-transaction"
        >
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2 animate-spin" />}
          {t('transactions.save_transaction')}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          data-testid="button-cancel-transaction"
        >
          {t('actions.cancel')}
        </Button>
      </div>
    </form>
  );
}
