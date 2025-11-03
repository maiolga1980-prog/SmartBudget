import { useState, useEffect } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ObjectUploader } from "@/components/ObjectUploader";
import { useCreateGoal, useUpdateGoal, useDeleteGoal } from "@/hooks/use-financial-data";
import { insertGoalSchema, type Goal } from "@shared/schema";
import { Plus, Calendar as CalendarIcon, Trash2 } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

const goalFormSchema = insertGoalSchema.extend({
  targetDate: z.date().optional(),
  showInVisionBoard: z.string().optional(),
});

type GoalFormData = z.infer<typeof goalFormSchema>;

interface AddGoalDialogProps {
  trigger?: React.ReactNode;
  existingGoal?: Goal | null;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function AddGoalDialog({ trigger, existingGoal, open: externalOpen, onOpenChange: externalOnOpenChange }: AddGoalDialogProps) {
  const { t } = useGenderedTranslation();
  const [internalOpen, setInternalOpen] = useState(false);
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  
  const isOpen = externalOpen !== undefined ? externalOpen : internalOpen;
  const setIsOpen = externalOnOpenChange || setInternalOpen;
  // Only treat as editing if it's a real existing goal (not a template)
  const isEditing = !!existingGoal && !existingGoal.id?.startsWith('temp-');

  const handleDelete = async () => {
    if (!existingGoal || existingGoal.id?.startsWith('temp-')) return;
    
    try {
      await deleteGoal.mutateAsync(existingGoal.id);
      setIsOpen(false);
    } catch (error) {
      console.error("Error deleting goal:", error);
    }
  };

  const form = useForm<GoalFormData>({
    resolver: zodResolver(goalFormSchema),
    defaultValues: {
      name: "",
      description: "",
      type: "financial",
      targetAmount: "",
      currentAmount: "0",
      priority: "medium",
      category: "general",
      imageUrl: null,
      linkUrl: null,
      linkTitle: null,
      showInVisionBoard: "true",
    },
  });

  useEffect(() => {
    if (existingGoal && isOpen) {
      form.reset({
        name: existingGoal.name || "",
        description: existingGoal.description || "",
        type: existingGoal.type || "financial",
        targetAmount: existingGoal.targetAmount || "",
        currentAmount: existingGoal.currentAmount || "0",
        priority: existingGoal.priority || "medium",
        category: existingGoal.category || "general",
        imageUrl: existingGoal.imageUrl || null,
        linkUrl: existingGoal.linkUrl || null,
        linkTitle: existingGoal.linkTitle || null,
        targetDate: existingGoal.targetDate ? new Date(existingGoal.targetDate) : undefined,
        showInVisionBoard: existingGoal.showInVisionBoard || "true",
      });
    } else if (!isOpen) {
      form.reset({
        name: "",
        description: "",
        type: "financial",
        targetAmount: "",
        currentAmount: "0",
        priority: "medium",
        category: "general",
        imageUrl: null,
        linkUrl: null,
        linkTitle: null,
        showInVisionBoard: "true",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [existingGoal, isOpen]);

  const watchedType = form.watch("type");

  const onSubmit = async (data: GoalFormData) => {
    try {
      const submitData = {
        ...data,
        targetAmount: data.type === "wish" ? undefined : (data.targetAmount?.toString() || "0"),
        currentAmount: data.type === "wish" ? "0" : (data.currentAmount?.toString() || "0"),
        targetDate: data.targetDate ? data.targetDate.toISOString() : undefined,
      };

      // Check if this is a real existing goal (not a template from popular goals)
      const isRealEdit = isEditing && existingGoal && !existingGoal.id.startsWith('temp-');
      
      if (isRealEdit) {
        await updateGoal.mutateAsync({
          id: existingGoal.id,
          data: submitData,
        });
      } else {
        await createGoal.mutateAsync(submitData);
      }
      
      form.reset();
      setIsOpen(false);
    } catch (error) {
      console.error("Error saving goal:", error);
    }
  };

  const handleImageUrlChange = (imageUrl: string | null) => {
    form.setValue("imageUrl", imageUrl);
  };

  const handleLinkChange = (linkUrl: string, linkTitle: string) => {
    form.setValue("linkUrl", linkUrl || null);
    form.setValue("linkTitle", linkTitle || null);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button 
            size="lg"
            data-testid="button-add-goal"
            className="h-14 px-8 bg-gradient-to-r from-orange-500 via-red-500 to-pink-500 hover:from-orange-600 hover:via-red-600 hover:to-pink-600 text-white font-bold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all duration-300 border-2 border-white/20"
          >
            <Plus className="w-6 h-6 mr-3 rtl:mr-0 rtl:ml-3" />
            <span className="text-lg">{t('goals.new_goal')}</span>
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 shadow-2xl">
        <DialogHeader className="text-center pb-6">
          <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
            {isEditing ? t('goal_form.edit_goal', 'עריכת יעד') : t('goal_form.new_goal')}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            {isEditing ? t('goal_form.edit_description', 'ערוך את פרטי היעד') : t('goal_form.form_description')}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-semibold text-foreground">{t('goal_form.goal_name')} *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder={t('goal_form.goal_name_placeholder')} 
                      className="h-12 border-2 focus:border-primary transition-colors" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="type"
              render={({ field }) => {
                const getTypeLabel = (value: string | undefined) => {
                  if (value === 'financial') return t('subscription.financial_type');
                  if (value === 'wish') return t('subscription.wish_type');
                  return '';
                };
                
                return (
                  <FormItem>
                    <FormLabel className="text-base font-semibold text-foreground">{t('goal_form.goal_type')} *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value || undefined}>
                      <FormControl>
                        <SelectTrigger className="h-12 border-2 focus:border-primary transition-colors bg-white dark:bg-gray-900">
                          <SelectValue placeholder={t('goal_form.select_type')} className="text-foreground font-medium">
                            {getTypeLabel(field.value) || t('goal_form.select_type')}
                          </SelectValue>
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white dark:bg-gray-900">
                        <SelectItem value="financial" className="cursor-pointer hover:bg-primary/10">
                          <span className="font-medium text-blue-600 dark:text-blue-400">💼 {t('subscription.financial_type')}</span>
                        </SelectItem>
                        <SelectItem value="wish" className="cursor-pointer hover:bg-primary/10">
                          <span className="font-medium text-pink-600 dark:text-pink-400">✨ {t('subscription.wish_type')}</span>
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t('goal_form.description')}</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder={watchedType === "wish" ? t('goal_form.wish_description_placeholder') : t('goal_form.description_placeholder')} 
                      {...field} 
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {watchedType === "financial" && (
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="targetAmount"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('goal_form.target_amount')}</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="0" 
                          {...field}
                        />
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
                      <FormLabel>{t('goal_form.current_amount')}</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          placeholder="0" 
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="priority"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('goal_form.priority')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder={t('goal_form.select_priority')} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="bg-white dark:bg-gray-900 max-w-none w-auto">
                        <SelectItem value="high" className="text-foreground whitespace-nowrap">{t('goals.high_priority')}</SelectItem>
                        <SelectItem value="medium" className="text-foreground whitespace-nowrap">{t('goals.medium_priority')}</SelectItem>
                        <SelectItem value="low" className="text-foreground whitespace-nowrap">{t('goals.low_priority')}</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t('goal_form.category')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('goal_form.category_placeholder')} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="targetDate"
              render={({ field }) => {
                const [isCalendarOpen, setIsCalendarOpen] = useState(false);
                
                return (
                  <FormItem className="flex flex-col">
                    <FormLabel>{t('goal_form.target_date')}</FormLabel>
                    <Popover open={isCalendarOpen} onOpenChange={setIsCalendarOpen}>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>{t('goal_form.select_date')}</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0 bg-white dark:bg-gray-900 text-foreground" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={(date) => {
                            field.onChange(date);
                            setIsCalendarOpen(false);
                          }}
                          disabled={(date) =>
                            date < new Date()
                          }
                          initialFocus
                          className="text-foreground"
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="showInVisionBoard"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-purple-200 dark:border-purple-800">
                  <FormControl>
                    <Checkbox
                      checked={field.value === "true"}
                      onCheckedChange={(checked) => field.onChange(checked ? "true" : "false")}
                      data-testid="checkbox-show-in-vision-board"
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel className="text-base font-semibold text-foreground cursor-pointer">
                      ✨ {t('vision_board.show_in_vision_board', 'הצג ב-Vision Board')}
                    </FormLabel>
                    <p className="text-sm text-muted-foreground">
                      {t('vision_board.show_description', 'היעד יופיע בלוח החזון השנתי שלך')}
                    </p>
                  </div>
                </FormItem>
              )}
            />

            <ObjectUploader
              onImageUrlChange={handleImageUrlChange}
              onLinkChange={handleLinkChange}
              imageUrl={form.watch("imageUrl") || ""}
              linkUrl={form.watch("linkUrl") || ""}
              linkTitle={form.watch("linkTitle") || ""}
            />

            <div className="flex gap-3 pt-6 border-t border-border/20">
              {isEditing && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="destructive"
                      className="h-12"
                      data-testid="button-delete-goal"
                    >
                      <Trash2 className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('goal_form.delete', 'מחק')}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-white dark:bg-gray-900">
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('goal_form.delete_confirm_title', 'האם למחוק יעד זה?')}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('goal_form.delete_confirm_desc', 'פעולה זו תמחק את היעד לצמיתות ולא ניתן יהיה לשחזר אותו.')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('goal_form.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        disabled={deleteGoal.isPending}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {deleteGoal.isPending ? t('goal_form.deleting', 'מוחק...') : t('goal_form.delete', 'מחק')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                className={cn("h-12 border-2 hover:border-primary transition-colors", isEditing ? "flex-1" : "flex-1")}
              >
                {t('goal_form.cancel')}
              </Button>
              <Button
                type="submit"
                disabled={createGoal.isPending || updateGoal.isPending}
                className="flex-1 h-12 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-lg transition-all duration-200"
              >
                {(createGoal.isPending || updateGoal.isPending) 
                  ? t('goal_form.saving', 'שומר...') 
                  : isEditing 
                    ? t('goal_form.save_changes', 'שמור שינויים')
                    : t('goal_form.create_goal')
                }
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}