import { useState, useEffect } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const recurringTransactionSchema = z.object({
  description: z.string().min(1, "Description is required"),
  amount: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: "Amount must be a positive number",
  }),
  type: z.enum(["income", "expense"]),
  category: z.string().min(1, "Category is required"),
  frequency: z.enum(["weekly", "monthly", "yearly"]),
  isFixed: z.boolean(),
});

type RecurringTransactionFormData = z.infer<typeof recurringTransactionSchema>;

interface RecurringTransactionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RecurringTransactionFormData) => Promise<void>;
  editingTransaction?: any;
}

export function RecurringTransactionDialog({
  open,
  onOpenChange,
  onSubmit,
  editingTransaction,
}: RecurringTransactionDialogProps) {
  const { t } = useGenderedTranslation();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<RecurringTransactionFormData>({
    resolver: zodResolver(recurringTransactionSchema),
    defaultValues: {
      description: "",
      amount: "0",
      type: "expense",
      category: "",
      frequency: "monthly",
      isFixed: true,
    },
  });

  useEffect(() => {
    if (editingTransaction) {
      form.reset({
        description: editingTransaction.description || "",
        amount: editingTransaction.amount?.toString() || "0",
        type: editingTransaction.type || "expense",
        category: editingTransaction.category || "",
        frequency: editingTransaction.frequency || "monthly",
        isFixed: editingTransaction.isFixed !== undefined ? editingTransaction.isFixed : true,
      });
    } else {
      form.reset({
        description: "",
        amount: "0",
        type: "expense",
        category: "",
        frequency: "monthly",
        isFixed: true,
      });
    }
  }, [editingTransaction, form]);

  const handleSubmit = async (data: RecurringTransactionFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit(data);
      form.reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting recurring transaction:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] bg-white dark:bg-gray-900" data-testid="dialog-recurring-transaction">
        <DialogHeader>
          <DialogTitle>
            {editingTransaction
              ? t("transactions.edit_recurring")
              : t("transactions.add_recurring")}
          </DialogTitle>
          <DialogDescription>
            {editingTransaction
              ? t("transactions.edit_recurring")
              : t("transactions.create_recurring")}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="type"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.type")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    data-testid="select-type"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("transactions.select_transaction_type")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="income" data-testid="option-income">
                        {t("transactions.income")}
                      </SelectItem>
                      <SelectItem value="expense" data-testid="option-expense">
                        {t("transactions.expense")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.description")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("transactions.description_placeholder")}
                      {...field}
                      data-testid="input-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.category")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("transactions.category")}
                      {...field}
                      data-testid="input-category"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="frequency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.frequency")}</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    data-testid="select-frequency"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("transactions.frequency")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="weekly" data-testid="option-weekly">
                        {t("transactions.weekly")}
                      </SelectItem>
                      <SelectItem value="monthly" data-testid="option-monthly">
                        {t("transactions.monthly")}
                      </SelectItem>
                      <SelectItem value="yearly" data-testid="option-yearly">
                        {t("transactions.yearly")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="isFixed"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.is_fixed")}</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(value === "true")}
                    defaultValue={field.value ? "true" : "false"}
                    data-testid="select-is-fixed"
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("transactions.is_fixed")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="true" data-testid="option-fixed">
                        {t("transactions.fixed_amount")}
                      </SelectItem>
                      <SelectItem value="false" data-testid="option-variable">
                        {t("transactions.variable_amount")}
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("transactions.amount")}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                      data-testid="input-amount"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
                data-testid="button-cancel"
              >
                {t("actions.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting} data-testid="button-save">
                {isSubmitting
                  ? t("goal_form.saving")
                  : editingTransaction
                  ? t("transactions.save_recurring")
                  : t("transactions.create_recurring")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
