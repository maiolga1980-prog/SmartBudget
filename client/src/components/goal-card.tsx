import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useUpdateGoal, useDeleteGoal } from "@/hooks/use-financial-data";
import { Edit, Car, Plane, Laptop, Target, ExternalLink, Trash2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { type Goal } from "@shared/schema";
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
import { useState } from "react";

interface GoalCardProps {
  goal: Goal;
  index: number;
  onEdit?: () => void;
}

export function GoalCard({ goal, index, onEdit }: GoalCardProps) {
  const { t } = useGenderedTranslation();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const formatCurrency = (amount: number | string) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  // Handle both financial goals and wishes
  const isWish = goal.type === 'wish';
  const currentAmount = goal.currentAmount ? parseFloat(goal.currentAmount) : 0;
  const targetAmount = goal.targetAmount ? parseFloat(goal.targetAmount) : 0;
  const percentage = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
  const isCompleted = goal.completed === 'true';

  // Calculate time remaining
  const targetDate = goal.targetDate ? new Date(goal.targetDate) : null;
  const monthsRemaining = targetDate 
    ? Math.max(0, Math.ceil((targetDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24 * 30)))
    : 0;

  const monthlyRequired = monthsRemaining > 0 ? (targetAmount - currentAmount) / monthsRemaining : 0;

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high':
        return {
          label: t('goals.high_priority'),
          className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
          progressColor: 'bg-red-500',
          iconBg: 'bg-red-100',
          iconColor: 'text-red-600',
        };
      case 'medium':
        return {
          label: t('goals.medium_priority'),
          className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
          progressColor: 'bg-amber-500',
          iconBg: 'bg-amber-100',
          iconColor: 'text-amber-600',
        };
      case 'low':
        return {
          label: t('goals.low_priority'),
          className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
          progressColor: 'bg-green-500',
          iconBg: 'bg-green-100',
          iconColor: 'text-green-600',
        };
      default:
        return {
          label: t('goals.medium_priority'),
          className: 'bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300',
          progressColor: 'bg-gray-500',
          iconBg: 'bg-gray-100',
          iconColor: 'text-gray-600',
        };
    }
  };

  const getIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'car':
      case 'vehicle':
      case 'transportation':
        return Car;
      case 'travel':
      case 'vacation':
      case 'trip':
        return Plane;
      case 'laptop':
      case 'computer':
      case 'electronics':
        return Laptop;
      default:
        return Target;
    }
  };

  const priorityConfig = getPriorityConfig(goal.priority);
  const IconComponent = getIcon(goal.category);

  const handleAddAmount = () => {
    // For now, we'll add a fixed amount. In a real app, this would open a modal
    const additionalAmount = 500;
    const newAmount = currentAmount + additionalAmount;
    
    updateGoal.mutate({
      id: goal.id,
      data: { currentAmount: newAmount.toString() }
    });
  };

  const handleToggleCompleted = () => {
    updateGoal.mutate({
      id: goal.id,
      data: { completed: isCompleted ? 'false' : 'true' }
    });
  };

  const handleEdit = () => {
    if (onEdit) {
      onEdit();
    }
  };

  const handleDelete = () => {
    deleteGoal.mutate(goal.id);
    setShowDeleteDialog(false);
  };

  return (
    <Card className="relative hover-elevate transition-all duration-300 border-0 shadow-lg hover:shadow-xl bg-gradient-to-br from-card to-card/90" data-testid={`card-goal-${index}`}>
      <CardContent className="p-6">
        {/* Priority Badge */}
        <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4">
          <Badge className={`${priorityConfig.className} border-0 shadow-sm`}>
            {priorityConfig.label}
          </Badge>
        </div>

        <div className="pt-8">
          {/* Icon and Title */}
          <div className="flex items-center justify-center mb-6">
            <div className={`w-20 h-20 bg-gradient-to-br from-primary/10 to-primary/20 rounded-2xl flex items-center justify-center shadow-inner`}>
              <IconComponent className="w-10 h-10 text-primary" />
            </div>
          </div>

          <h3 className="text-xl font-bold text-foreground text-center mb-3 leading-tight break-words hyphens-auto px-2">
            {goal.name}
          </h3>
          
          <p className="text-sm text-muted-foreground text-center mb-4 break-words px-2">
            {goal.description}
          </p>

          {/* Image Display */}
          {goal.imageUrl && (
            <div className="mb-4">
              <img 
                src={goal.imageUrl} 
                alt={goal.name}
                className="w-full h-32 object-cover rounded-lg"
                onError={(e) => {
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
              />
            </div>
          )}

          {/* Link Display */}
          {goal.linkUrl && (
            <div className="mb-4">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(goal.linkUrl || '', '_blank');
                }}
              >
                <ExternalLink className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {goal.linkTitle || t('goals.visit_link')}
              </Button>
            </div>
          )}

          {/* Progress or Completion Status */}
          {isWish ? (
            <div className="mb-4">
              <div className="flex items-center justify-center">
                {isCompleted ? (
                  <div className="flex items-center space-x-2 text-green-600 dark:text-green-400">
                    <div className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                      <span className="text-xl">✓</span>
                    </div>
                    <span className="font-medium">{t('subscription.wish_completed')}</span>
                  </div>
                ) : (
                  <div className="text-muted-foreground text-center">
                    <span>{t('subscription.wish_card_title')}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-muted-foreground">{t('goals.progress')}</span>
                <span className="text-foreground font-medium">
                  {formatCurrency(currentAmount)} / {formatCurrency(targetAmount)}
                </span>
              </div>
              <Progress 
                value={Math.min(percentage, 100)} 
                className="h-2"
                data-testid={`progress-goal-${index}`}
              />
              <p className="text-xs text-muted-foreground mt-1">
                {percentage.toFixed(1)}% {t('savings.completed')}
              </p>
            </div>
          )}

          {/* Details */}
          <div className="space-y-2 text-sm mb-4">
            {goal.targetDate && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('goals.target_date')}:</span>
                <span className="text-foreground">
                  {new Date(goal.targetDate).toLocaleDateString('he-IL', {
                    year: 'numeric',
                    month: 'long'
                  })}
                </span>
              </div>
            )}
            {!isWish && monthlyRequired > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('goals.monthly_required')}:</span>
                <span className="text-foreground font-medium">
                  {formatCurrency(monthlyRequired)}
                </span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-2 rtl:space-x-reverse">
            {isWish ? (
              <>
                <Button
                  className="flex-1"
                  onClick={handleToggleCompleted}
                  disabled={updateGoal.isPending}
                  variant={isCompleted ? "outline" : "default"}
                  data-testid={`button-toggle-completed-${index}`}
                >
                  {isCompleted ? t('subscription.wish_completed') : t('subscription.mark_completed')}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleEdit}
                  data-testid={`button-edit-wish-${index}`}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid={`button-delete-wish-${index}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-white dark:bg-gray-900">
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('goal_form.delete_confirm_title')}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('goal_form.delete_confirm_desc')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('goal_form.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('goal_form.delete')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            ) : (
              <>
                <Button
                  className="flex-1"
                  onClick={handleAddAmount}
                  disabled={updateGoal.isPending}
                  data-testid={`button-add-amount-${index}`}
                >
                  {t('goals.add_amount')}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleEdit}
                  data-testid={`button-edit-goal-${index}`}
                >
                  <Edit className="w-4 h-4" />
                </Button>
                <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      data-testid={`button-delete-goal-${index}`}
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="bg-white dark:bg-gray-900">
                    <AlertDialogHeader>
                      <AlertDialogTitle>{t('goal_form.delete_confirm_title')}</AlertDialogTitle>
                      <AlertDialogDescription>
                        {t('goal_form.delete_confirm_desc')}
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>{t('goal_form.cancel')}</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDelete}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        {t('goal_form.delete')}
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
