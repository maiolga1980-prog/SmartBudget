import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";
import { Car, Plane, Laptop, Home, Heart, Gamepad2, Shield, Dumbbell, Plus, ExternalLink } from "lucide-react";

interface GoalSelectorProps {
  onSelectGoal: (goal: PopularGoal) => void;
  trigger?: React.ReactNode;
}

export function GoalSelector({ onSelectGoal, trigger }: GoalSelectorProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const getIcon = (category: string) => {
    switch (category) {
      case 'transportation':
        return Car;
      case 'travel':
        return Plane;
      case 'electronics':
        return Laptop;
      case 'housing':
        return Home;
      case 'life-events':
        return Heart;
      case 'gaming':
        return Gamepad2;
      case 'savings':
        return Shield;
      case 'health':
        return Dumbbell;
      default:
        return Plus;
    }
  };

  const getPriorityConfig = (priority: string) => {
    switch (priority) {
      case 'high':
        return {
          className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300',
        };
      case 'medium':
        return {
          className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
        };
      case 'low':
        return {
          className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300',
        };
      default:
        return {
          className: 'bg-gray-100 text-gray-800 dark:bg-gray-950 dark:text-gray-300',
        };
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      style: 'currency',
      currency: 'ILS',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const handleSelectGoal = (goal: PopularGoal) => {
    onSelectGoal(goal);
    setIsOpen(false);
  };

  const currentLang = i18n.language as 'he' | 'en' | 'ru';

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {t('goals.choose_popular_goal')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto" aria-describedby="goal-selector-description">
        <DialogHeader>
          <DialogTitle>{t('goals.popular_goals')}</DialogTitle>
        </DialogHeader>
        <div id="goal-selector-description" className="sr-only">
          {t('goals.choose_from_popular_goals_description')}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
          {popularGoals.map((goal) => {
            const IconComponent = getIcon(goal.category);
            const priorityConfig = getPriorityConfig(goal.priority);
            
            return (
              <Card 
                key={goal.id} 
                className="hover-elevate cursor-pointer transition-transform"
                onClick={() => handleSelectGoal(goal)}
                data-testid={`goal-option-${goal.id}`}
              >
                <CardContent className="p-4">
                  {/* Priority Badge */}
                  <div className="flex justify-between items-start mb-3">
                    <Badge className={priorityConfig.className} size="sm">
                      {t(`goals.${goal.priority}_priority`)}
                    </Badge>
                    {goal.linkUrl && (
                      <ExternalLink className="w-4 h-4 text-muted-foreground" />
                    )}
                  </div>

                  {/* Icon and Image */}
                  <div className="flex items-center justify-center mb-3">
                    <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                      <IconComponent className="w-8 h-8 text-muted-foreground" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-center">
                    <h3 className="font-semibold text-foreground mb-1">
                      {goal.name[currentLang]}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                      {goal.description[currentLang]}
                    </p>
                    
                    {/* Suggested Amount */}
                    <div className="text-lg font-bold text-primary">
                      {formatCurrency(goal.suggestedAmount)}
                    </div>
                    
                    {/* Link Preview */}
                    {goal.linkUrl && goal.linkTitle && (
                      <div className="text-xs text-blue-600 dark:text-blue-400 mt-2 truncate">
                        {goal.linkTitle[currentLang]}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}