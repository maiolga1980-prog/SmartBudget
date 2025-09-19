import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { useGoals, useCreateGoal } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit } from "lucide-react";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";
import { Progress } from "@/components/ui/progress";
import { GoalCard } from "@/components/goal-card";
import { GoalSelector } from "@/components/goal-selector";
import { AddGoalDialog } from "@/components/add-goal-dialog";
import { AchievementCelebration } from "@/components/achievement-celebration";
import { DailyEngagement } from "@/components/daily-engagement";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";
import { CompactUpgradeButton } from "@/components/upgrade-button";

export default function Goals() {
  const { t, i18n } = useTranslation();
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const { checkLimit } = usePremiumLimits();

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

  // Calculate achievements for motivation
  const completedGoals = goals?.filter(goal => {
    const current = parseFloat(goal.currentAmount);
    const target = parseFloat(goal.targetAmount);
    return current >= target;
  }).length || 0;

  const totalSaved = goals?.reduce((sum, goal) => {
    return sum + parseFloat(goal.currentAmount);
  }, 0) || 0;

  const dailyMotivation = [
    t('goals.daily_motivation_1'),
    t('goals.daily_motivation_2'),
    t('goals.daily_motivation_3'),
    t('goals.daily_motivation_4'),
    t('goals.daily_motivation_5')
  ];

  const randomMotivation = dailyMotivation[Math.floor(Math.random() * dailyMotivation.length)];

  // Mock data for achievements and daily engagement
  const recentAchievements = [
    {
      id: "1",
      title: t('goals.achievement_company_meeting'),
      description: t('goals.achievement_company_meeting_desc'),
      icon: "star" as const,
      type: "small" as const,
      isNew: true
    },
    {
      id: "2", 
      title: t('goals.achievement_new_shoes'),
      description: t('goals.achievement_new_shoes_desc'),
      icon: "gift" as const,
      type: "small" as const,
      isNew: true
    },
    {
      id: "3",
      title: t('goals.achievement_weekly_savings'),
      description: t('goals.achievement_weekly_savings_desc'),
      icon: "trophy" as const,
      type: "medium" as const,
      isNew: false
    }
  ];

  const streakDays = 7; // This would come from user data
  const todayGoalChecked = false; // This would come from user data
  const lastVisit = t('goals.morning_today'); // This would be calculated from user data

  return (
    <div className="p-4 lg:p-8 fade-in" data-testid="page-goals">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section with Daily Motivation */}
        <div className="mb-8 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent rounded-2xl p-6 border border-primary/20">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent mb-3">
                {t('goals.vision_board_title')} 🌟
              </h1>
              <p className="text-lg text-muted-foreground mb-4">
                {t('goals.vision_board_subtitle')}
              </p>
              <div className="bg-white/50 dark:bg-black/20 rounded-lg p-4 border border-primary/10">
                <p className="text-base font-medium text-foreground">
                  {randomMotivation}
                </p>
              </div>
            </div>
            <div className="ml-4">
              <CompactUpgradeButton />
            </div>
          </div>

          {/* Achievement Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-green-50 dark:bg-green-950/30 rounded-xl p-4 text-center border border-green-200 dark:border-green-800">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400">{completedGoals}</div>
              <div className="text-sm text-green-600 dark:text-green-400">{t('goals.goals_achieved')} 🎉</div>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-xl p-4 text-center border border-blue-200 dark:border-blue-800">
              <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{goals?.length || 0}</div>
              <div className="text-sm text-blue-600 dark:text-blue-400">{t('goals.active_goals')} 🎯</div>
            </div>
            <div className="bg-purple-50 dark:bg-purple-950/30 rounded-xl p-4 text-center border border-purple-200 dark:border-purple-800">
              <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                {new Intl.NumberFormat('he-IL', { minimumFractionDigits: 0 }).format(totalSaved)}
              </div>
              <div className="text-sm text-purple-600 dark:text-purple-400">{t('goals.total_saved')} 💰</div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-6 justify-center items-center flex-wrap">
            <GoalSelector 
              onSelectGoal={handleSelectPopularGoal}
              trigger={
                <Button variant="outline" size="lg" className="border-2 hover:border-primary transition-colors" data-testid="button-choose-popular-goal">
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
          </div>
        </div>

        {/* Vision Board Grid - Enhanced Layout */}
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-foreground mb-4 text-center">
            {t('goals.vision_board_title')} ✨
          </h2>
        </div>

        {/* Daily Engagement Component */}
        <DailyEngagement
          streakDays={streakDays}
          todayGoalChecked={todayGoalChecked}
          lastVisit={lastVisit}
          onDailyCheckIn={() => {
            // Handle daily check-in
            console.log("Daily check-in clicked");
          }}
          onQuickSave={() => {
            // Handle quick save
            console.log("Quick save clicked");
          }}
        />

        {/* Achievement Celebration */}
        <AchievementCelebration
          achievements={recentAchievements}
          onCelebrate={(achievementId) => {
            console.log("Celebrating achievement:", achievementId);
          }}
        />
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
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
