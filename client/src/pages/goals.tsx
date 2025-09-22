import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useGoals, useCreateGoal } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Target, Heart } from "lucide-react";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";
import { Progress } from "@/components/ui/progress";
import { GoalCard } from "@/components/goal-card";
import { GoalSelector } from "@/components/goal-selector";
import { AddGoalDialog } from "@/components/add-goal-dialog";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { WishList } from "@/components/wish-list";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Goals() {
  const { t, i18n } = useGenderedTranslation();
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const { checkLimit } = usePremiumLimits();
  const [activeTab, setActiveTab] = useState("all");

  const handleSelectPopularGoal = (popularGoal: PopularGoal) => {
    const currentLang = i18n.language as 'he' | 'en' | 'ru';
    
    const goalData = {
      name: popularGoal.name[currentLang],
      description: popularGoal.description[currentLang],
      targetAmount: popularGoal.suggestedAmount.toString(),
      currentAmount: "0",
      priority: popularGoal.priority,
      category: popularGoal.category,
      imageUrl: popularGoal.imageUrl || null,
      linkUrl: popularGoal.linkUrl || null,
      linkTitle: popularGoal.linkTitle?.[currentLang] || null,
    };

    console.log('Creating goal with data:', goalData);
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

  // Filter goals based on active tab
  const filteredGoals = sortedGoals.filter(goal => {
    if (activeTab === "all") return true;
    if (activeTab === "financial") return goal.type === "financial";
    if (activeTab === "wishes") return goal.type === "wish";
    return true;
  });

  const financialGoals = sortedGoals.filter(goal => goal.type === "financial");
  const wishes = sortedGoals.filter(goal => goal.type === "wish");
  const completedWishes = wishes.filter(wish => wish.completed === "true").length;

  // Calculate achievements for motivation
  const completedGoals = goals?.filter(goal => {
    if (goal.type === "wish") {
      return goal.completed === "true";
    }
    const current = parseFloat(goal.currentAmount || "0");
    const target = parseFloat(goal.targetAmount || "0");
    return current >= target;
  }).length || 0;

  const totalSaved = goals?.reduce((sum, goal) => {
    if (goal.type === "wish") return sum;
    return sum + parseFloat(goal.currentAmount || "0");
  }, 0) || 0;

  const dailyMotivation = [
    t('goals.daily_motivation_1'),
    t('goals.daily_motivation_2'),
    t('goals.daily_motivation_3'),
    t('goals.daily_motivation_4'),
    t('goals.daily_motivation_5')
  ];

  const randomMotivation = dailyMotivation[Math.floor(Math.random() * dailyMotivation.length)];

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-goals">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
            {t('goals.vision_board_title')} 🌟
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            {t('goals.vision_board_subtitle')}
          </p>
          
          {/* Motivational Quote */}
          <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl p-6 mb-8 max-w-4xl mx-auto border border-primary/20">
            <p className="text-lg font-medium text-foreground italic">
              "{randomMotivation}"
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center items-center flex-wrap mb-8">
            <GoalSelector 
              onSelectGoal={handleSelectPopularGoal}
              trigger={
                <Button size="lg" className="shadow-lg hover:shadow-xl transition-all duration-300" data-testid="button-choose-popular-goal">
                  <Plus className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('goals.choose_popular_goal_button')}
                </Button>
              }
            />
            <PremiumGate
              isBlocked={checkLimit('goals', goals?.length || 0).isBlocked}
              currentCount={goals?.length || 0}
              limit={checkLimit('goals', 0).limit || 5}
              featureName={t('goals.feature_name')}
            >
              <AddGoalDialog />
            </PremiumGate>
            <CompactUpgradeButton />
          </div>
        </div>

        {/* Stats Section - Only show if user has goals */}
        {goals && goals.length > 0 && (
          <div className="mb-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950/20 dark:to-emerald-950/20 rounded-2xl p-6 text-center border border-green-200 dark:border-green-800 shadow-sm">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400">{completedGoals}</div>
                <div className="text-sm font-medium text-green-600 dark:text-green-400">{t('goals.goals_achieved')} 🎉</div>
              </div>
              <div className="bg-gradient-to-br from-blue-50 to-sky-50 dark:from-blue-950/20 dark:to-sky-950/20 rounded-2xl p-6 text-center border border-blue-200 dark:border-blue-800 shadow-sm">
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">{financialGoals.length}</div>
                <div className="text-sm font-medium text-blue-600 dark:text-blue-400">{t('goals.financial_goals')} 🎯</div>
              </div>
              <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-950/20 dark:to-rose-950/20 rounded-2xl p-6 text-center border border-pink-200 dark:border-pink-800 shadow-sm">
                <div className="text-3xl font-bold text-pink-600 dark:text-pink-400">{wishes.length}</div>
                <div className="text-sm font-medium text-pink-600 dark:text-pink-400">{t('goals.wishes')} 💝</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950/20 dark:to-violet-950/20 rounded-2xl p-6 text-center border border-purple-200 dark:border-purple-800 shadow-sm">
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0 }).format(totalSaved)}
                </div>
                <div className="text-sm font-medium text-purple-600 dark:text-purple-400">{t('goals.total_saved')} 💰</div>
              </div>
            </div>
          </div>
        )}

        {/* Wish List Component */}
        <WishList />

        {/* Tabs for filtering goals/wishes */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
            <TabsTrigger value="all" className="flex items-center gap-2" data-testid="tab-all">
              <Target className="w-4 h-4" />
              {t('goals.all')}
            </TabsTrigger>
            <TabsTrigger value="financial" className="flex items-center gap-2" data-testid="tab-financial">
              <Target className="w-4 h-4" />
              {t('goals.financial')}
            </TabsTrigger>
            <TabsTrigger value="wishes" className="flex items-center gap-2" data-testid="tab-wishes">
              <Heart className="w-4 h-4" />
              {t('goals.wishes')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab}>
            {/* Goals Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredGoals.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <div className="max-w-lg mx-auto">
                    <div className="w-24 h-24 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Plus className="w-12 h-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold text-foreground mb-4">
                      {activeTab === "wishes" ? t('goals.no_wishes_yet') : 
                       activeTab === "financial" ? t('goals.no_financial_goals_yet') : 
                       t('goals.no_goals_yet')}
                    </h3>
                    <p className="text-lg text-muted-foreground mb-8">
                      {activeTab === "wishes" ? t('goals.start_with_first_wish') :
                       activeTab === "financial" ? t('goals.start_with_financial_goal') :
                       t('goals.start_with_popular_goal')}
                    </p>
                    <GoalSelector 
                      onSelectGoal={handleSelectPopularGoal}
                      trigger={
                        <Button size="lg" className="shadow-lg hover:shadow-xl transition-all duration-300">
                          <Plus className="w-5 h-5 mr-2 rtl:mr-0 rtl:ml-2" />
                          {activeTab === "wishes" ? t('goals.add_first_wish') :
                           activeTab === "financial" ? t('goals.add_financial_goal') :
                           t('goals.choose_popular_goal')}
                        </Button>
                      }
                    />
                  </div>
                </div>
              ) : (
                filteredGoals.map((goal, index) => (
                  <GoalCard key={goal.id} goal={goal} index={index} />
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
