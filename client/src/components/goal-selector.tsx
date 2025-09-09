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
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {popularGoals.map((goal) => {
            const IconComponent = getIcon(goal.category);
            const priorityConfig = getPriorityConfig(goal.priority);
            
            return (
              <Card 
                key={goal.id} 
                className="hover-elevate cursor-pointer transition-all duration-300 border-0 shadow-lg hover:shadow-xl bg-gradient-to-br from-card to-card/80"
                onClick={() => handleSelectGoal(goal)}
                data-testid={`goal-option-${goal.id}`}
              >
                <CardContent className="p-6 h-full flex flex-col">
                  {/* Priority Badge */}
                  <div className="flex justify-between items-start mb-4">
                    <Badge className={`${priorityConfig.className} border-0 shadow-sm`} size="sm">
                      {t(`goals.${goal.priority}_priority`)}
                    </Badge>
                    {goal.linkUrl && (
                      <div className="flex items-center justify-center w-8 h-8 bg-blue-50 dark:bg-blue-950 rounded-full">
                        <ExternalLink className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}
                  </div>

                  {/* Icon */}
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-20 h-20 bg-gradient-to-br from-primary/10 to-primary/20 rounded-2xl flex items-center justify-center shadow-inner">
                      <IconComponent className="w-10 h-10 text-primary" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-center flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-foreground mb-2 leading-tight">
                        {goal.name[currentLang]}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3 leading-relaxed">
                        {goal.description[currentLang]}
                      </p>
                    </div>
                    
                    <div>
                      {/* Suggested Amount */}
                      <div className="text-2xl font-bold text-primary mb-2 bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                        {formatCurrency(goal.suggestedAmount)}
                      </div>
                      
                      {/* Link Preview */}
                      {goal.linkUrl && goal.linkTitle && (
                        <div className="flex items-center justify-center gap-1 text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 rounded-full px-3 py-1 mt-2">
                          <ExternalLink className="w-3 h-3" />
                          <span className="truncate max-w-32">
                            {goal.linkTitle[currentLang]}
                          </span>
                        </div>
                      )}
                    </div>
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