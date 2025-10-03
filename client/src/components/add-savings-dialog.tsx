import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, PiggyBank, TrendingUp, Building2, Coins, CreditCard, Home } from "lucide-react";
import { useCreateInvestment, useUpdateInvestment } from "@/hooks/use-financial-data";
import type { Investment } from "@shared/schema";

type SavingsFormData = {
  name: string;
  description?: string;
  accountType: string;
  currentAmount: string;
  initialAmount: string;
  annualReturn: string;
};

interface AddSavingsDialogProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  existingInvestment?: Investment;
}

export function AddSavingsDialog({ trigger, open, onOpenChange, existingInvestment }: AddSavingsDialogProps) {
  const { t } = useTranslation();
  const createInvestment = useCreateInvestment();
  const updateInvestment = useUpdateInvestment();
  const isEditing = !!existingInvestment;
  
  // Create schema with translated validation messages
  const savingsFormSchema = z.object({
    name: z.string().min(1, t('validation.name_required')),
    description: z.string().optional(),
    accountType: z.string().min(1, t('validation.type_required')),
    currentAmount: z.string().min(1),
    initialAmount: z.string().min(1),
    annualReturn: z.string().min(0),
  });
  
  const [internalOpen, setInternalOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<string>("");
  
  const isOpen = open !== undefined ? open : internalOpen;
  const setIsOpen = onOpenChange || setInternalOpen;

  const savingsTypes = [
    {
      id: "portfolio",
      name: t('savings_types.portfolio'),
      icon: TrendingUp,
      color: "bg-green-50 border-green-200 text-green-700",
      description: t('savings_types.portfolio_desc')
    },
    {
      id: "bank_savings",
      name: t('savings_types.bank_savings'),
      icon: PiggyBank,
      color: "bg-blue-50 border-blue-200 text-blue-700",
      description: t('savings_types.bank_savings_desc')
    },
    {
      id: "managed_portfolio",
      name: t('savings_types.managed_portfolio'),
      icon: Building2,
      color: "bg-purple-50 border-purple-200 text-purple-700",
      description: t('savings_types.managed_portfolio_desc')
    },
    {
      id: "pension",
      name: t('savings_types.pension'),
      icon: CreditCard,
      color: "bg-gray-50 border-gray-200 text-gray-700",
      description: t('savings_types.pension_desc')
    },
    {
      id: "short_term",
      name: t('savings_types.short_term'),
      icon: Coins,
      color: "bg-orange-50 border-orange-200 text-orange-700",
      description: t('savings_types.short_term_desc')
    }
  ];

  const form = useForm<SavingsFormData>({
    resolver: zodResolver(savingsFormSchema),
    defaultValues: {
      name: existingInvestment?.name || "",
      description: existingInvestment?.description || "",
      accountType: existingInvestment?.accountType || "",
      currentAmount: existingInvestment?.currentAmount || "0",
      initialAmount: existingInvestment?.initialAmount || "0",
      annualReturn: existingInvestment?.annualReturn || "0",
    },
  });

  useEffect(() => {
    if (existingInvestment) {
      setSelectedType(existingInvestment.accountType);
      form.reset({
        name: existingInvestment.name,
        description: existingInvestment.description || "",
        accountType: existingInvestment.accountType,
        currentAmount: existingInvestment.currentAmount,
        initialAmount: existingInvestment.initialAmount,
        annualReturn: existingInvestment.annualReturn,
      });
    }
  }, [existingInvestment, form]);

  const onSubmit = async (data: SavingsFormData) => {
    if (isEditing && existingInvestment) {
      updateInvestment.mutate(
        { id: existingInvestment.id, data },
        {
          onSuccess: () => {
            form.reset();
            setSelectedType("");
            setIsOpen(false);
          },
        }
      );
    } else {
      createInvestment.mutate(data, {
        onSuccess: () => {
          form.reset();
          setSelectedType("");
          setIsOpen(false);
        },
      });
    }
  };

  const handleTypeSelect = (typeId: string) => {
    setSelectedType(typeId);
    const selectedSavingsType = savingsTypes.find(t => t.id === typeId);
    if (selectedSavingsType && !isEditing) {
      // Map UI types to database schema types (short_term or long_term)
      const accountTypeMapping: Record<string, "short_term" | "long_term"> = {
        "portfolio": "long_term",
        "bank_savings": "short_term",
        "managed_portfolio": "long_term",
        "pension": "long_term",
        "short_term": "short_term"
      };
      
      form.setValue("accountType", accountTypeMapping[typeId] || "short_term");
      form.setValue("name", selectedSavingsType.name);
      form.setValue("description", selectedSavingsType.description);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      {!isEditing && (
        <DialogTrigger asChild>
          {trigger || (
            <Button 
              size="lg"
              data-testid="button-add-savings"
              className="h-12 px-6 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <Plus className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
              <span className="text-base">{t('savings.add_new_savings')}</span>
            </Button>
          )}
        </DialogTrigger>
      )}
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 shadow-2xl">
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent">
            {isEditing ? t('savings.edit_investment') : t('savings.add_new_savings')}
          </DialogTitle>
        </DialogHeader>

        {!selectedType && !isEditing ? (
          // Type Selection Step
          <div className="space-y-6">
            <div className="text-center">
              <p className="text-lg text-muted-foreground mb-6">
                {t('savings.choose_savings_type')}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {savingsTypes.map((type) => {
                const Icon = type.icon;
                return (
                  <Card 
                    key={type.id}
                    className={`cursor-pointer hover:shadow-lg transition-all duration-200 ${type.color} border-2 hover:scale-105`}
                    onClick={() => handleTypeSelect(type.id)}
                  >
                    <CardContent className="p-6 text-center">
                      <div className="mb-4">
                        <Icon className="w-12 h-12 mx-auto" />
                      </div>
                      <h3 className="font-semibold text-lg mb-2">{type.name}</h3>
                      <p className="text-sm opacity-80">{type.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        ) : (
          // Form Step
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="bg-muted/50 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-3">
                  {(() => {
                    const selectedSavingsType = savingsTypes.find(t => t.id === selectedType);
                    if (selectedSavingsType) {
                      const Icon = selectedSavingsType.icon;
                      return (
                        <>
                          <Icon className="w-6 h-6 text-green-600" />
                          <div>
                            <h3 className="font-semibold">{selectedSavingsType.name}</h3>
                            <p className="text-sm text-muted-foreground">{selectedSavingsType.description}</p>
                          </div>
                        </>
                      );
                    }
                    return null;
                  })()}
                  <Button 
                    type="button" 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setSelectedType("")}
                    className="mr-auto rtl:ml-auto rtl:mr-0"
                  >
                    {t('savings.change_type')}
                  </Button>
                </div>
              </div>

              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('savings.savings_name')} *</FormLabel>
                    <FormControl>
                      <Input {...field} className="h-12" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('savings.description')}</FormLabel>
                    <FormControl>
                      <Textarea {...field} value={field.value || ""} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="currentAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('savings.current_amount')}</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-current-amount" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="initialAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('savings.initial_amount')}</FormLabel>
                    <FormControl>
                      <Input type="number" {...field} data-testid="input-initial-amount" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="annualReturn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('savings.annual_return')} (%)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.1" {...field} data-testid="input-annual-return" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-3 pt-6 border-t border-border/20">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setSelectedType("");
                    form.reset();
                  }}
                  className="flex-1 h-12"
                >
                  {t('savings.back')}
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                  data-testid="button-save-investment"
                  disabled={createInvestment.isPending || updateInvestment.isPending}
                >
                  {isEditing ? t('common.save') : t('savings.create_savings')}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  );
}