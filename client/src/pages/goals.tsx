import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { useGoals, useCreateGoal } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { GoalCard } from "@/components/goal-card";
import { GoalSelector } from "@/components/goal-selector";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";

export default function Goals() {
  const { t, i18n } = useTranslation();
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();

  const handleSelectPopularGoal = (popularGoal: PopularGoal) => {
    const currentLang = i18n.language as 'he' | 'en' | 'ru';
    
    const goalData = {
      name: popularGoal.name[currentLang],
      description: popularGoal.description[currentLang],
      targetAmount: popularGoal.suggestedAmount.toString(),
      currentAmount: "0",
      priority: popularGoal.priority,
      category: popularGoal.category,
      imageUrl: popularGoal.imageUrl,
      linkUrl: popularGoal.linkUrl,
      linkTitle: popularGoal.linkTitle?.[currentLang],
    };

    createGoal.mutate(goalData);
  };

  if (isLoading) {
    return (
      <div className="p-4 lg:p-8 fade-in" data-testid="page-goals">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <Skeleton className="h-8 w-64 mb-2" />
              <Skeleton className="h-4 w-96" />
            </div>
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-96" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const sortedGoals = goals?.sort((a, b) => {
    const priorityOrder = { high: 3, medium: 2, low: 1 };
    return (priorityOrder[b.priority] || 0) - (priorityOrder[a.priority] || 0);
  }) || [];

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-goals">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-foreground mb-2" data-testid="text-goals-title">
              {t('goals.title')}
            </h2>
            <p className="text-muted-foreground" data-testid="text-goals-subtitle">
              {t('goals.subtitle')}
            </p>
          </div>
          <div className="flex gap-2">
            <GoalSelector 
              onSelectGoal={handleSelectPopularGoal}
              trigger={
                <Button variant="outline" data-testid="button-choose-popular-goal">
                  <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('goals.choose_popular_goal')}
                </Button>
              }
            />
            <Button data-testid="button-add-goal">
              <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
              {t('goals.new_goal')}
            </Button>
          </div>
        </div>

        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sortedGoals.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <div className="bg-muted/20 rounded-lg p-8 max-w-md mx-auto">
                <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                  <Plus className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {t('goals.no_goals_yet')}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {t('goals.start_with_popular_goal')}
                </p>
                <GoalSelector 
                  onSelectGoal={handleSelectPopularGoal}
                  trigger={
                    <Button className="w-full">
                      <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('goals.choose_popular_goal')}
                    </Button>
                  }
                />
              </div>
            </div>
          ) : (
            sortedGoals.map((goal, index) => (
              <GoalCard key={goal.id} goal={goal} index={index} />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
