import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";

export interface RecurringTransaction {
  id: number;
  userId: number;
  description: string;
  amount: string;
  type: "income" | "expense";
  category: string;
  frequency: "weekly" | "monthly" | "yearly";
  isFixed: boolean;
  lastCreated: string | null;
  nextDue: string;
  isActive: boolean;
}

export function useRecurringTransactions() {
  return useQuery<RecurringTransaction[]>({
    queryKey: ["/api/recurring-transactions"],
  });
}

export function useCreateRecurringTransaction() {
  const { toast } = useToast();
  const { t } = useGenderedTranslation();

  return useMutation({
    mutationFn: async (data: Omit<RecurringTransaction, "id" | "userId" | "lastCreated" | "nextDue" | "isActive">) => {
      return apiRequest("POST", "/api/recurring-transactions", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring-transactions"] });
      toast({
        title: t("transactions.recurring_processed"),
        description: t("transactions.create_recurring"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create recurring transaction",
      });
    },
  });
}

export function useUpdateRecurringTransaction() {
  const { toast } = useToast();
  const { t } = useGenderedTranslation();

  return useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: number;
      data: Partial<RecurringTransaction>;
    }) => {
      return apiRequest("PATCH", `/api/recurring-transactions/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring-transactions"] });
      toast({
        title: t("transactions.recurring_processed"),
        description: t("transactions.save_recurring"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to update recurring transaction",
      });
    },
  });
}

export function useDeleteRecurringTransaction() {
  const { toast } = useToast();
  const { t } = useGenderedTranslation();

  return useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("DELETE", `/api/recurring-transactions/${id}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring-transactions"] });
      toast({
        title: t("transactions.delete_recurring"),
        description: t("transactions.recurring_processed"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to delete recurring transaction",
      });
    },
  });
}

export function useProcessRecurringTransactions() {
  const { toast } = useToast();
  const { t } = useGenderedTranslation();

  return useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/recurring-transactions/process", undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: t("transactions.recurring_processed"),
        description: t("transactions.recurring_processed"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to process recurring transactions",
      });
    },
  });
}

export function useCreateTransactionFromRecurring() {
  const { toast } = useToast();
  const { t } = useGenderedTranslation();

  return useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("POST", `/api/recurring-transactions/${id}/create-transaction`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recurring-transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      toast({
        title: t("transactions.transaction_created"),
        description: t("transactions.transaction_created_from_recurring"),
      });
    },
    onError: (error: any) => {
      toast({
        variant: "destructive",
        title: "Error",
        description: error.message || "Failed to create transaction",
      });
    },
  });
}
