import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useGoals, useCreateGoal } from "@/hooks/use-financial-data";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Edit, Target, Heart, Eye } from "lucide-react";
import { PremiumGate, usePremiumLimits } from "@/components/premium-gate";
import { Progress } from "@/components/ui/progress";
import { GoalCard } from "@/components/goal-card";
import { GoalSelector } from "@/components/goal-selector";
import { AddGoalDialog } from "@/components/add-goal-dialog";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";
import { CompactUpgradeButton } from "@/components/upgrade-button";
import { WishList } from "@/components/wish-list";
import { VisionBoard } from "@/components/vision-board";
import { useState } from "react";
import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Goals() {
  const { t, i18n } = useGenderedTranslation();
  const { data: goals, isLoading } = useGoals();
  const createGoal = useCreateGoal();
  const { checkLimit } = usePremiumLimits();
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAddGoalDialog, setShowAddGoalDialog] = useState(false);
  const [showVisionBoard, setShowVisionBoard] = useState(false);

  // Smart default tab selection: start with wishes, fallback to financial if no wishes, then all
  const getDefaultTab = () => {
    if (!goals || goals.length === 0) return "wishes";
    const hasWishes = goals.some(goal => goal.type === "wish") || true; // Always check wishlist too
    const hasFinancial = goals.some(goal => goal.type === "financial");
    
    if (hasWishes) return "wishes";
    if (hasFinancial) return "financial";
    return "wishes"; // Default to wishes for new users
  };
  
  const [activeTab, setActiveTab] = useState(getDefaultTab());
  
  // No forced language change - respect user's choice

  const handleEditGoal = (goal: any) => {
    setEditingGoal(goal);
    setEditDialogOpen(true);
  };

  const handleSelectPopularGoal = (popularGoal: PopularGoal) => {
    const currentLang = i18n.language as 'he' | 'en' | 'ru';
    
    const goalData = {
      id: `temp-${Date.now()}`,
      name: popularGoal.name[currentLang],
      description: popularGoal.description[currentLang],
      targetAmount: popularGoal.suggestedAmount.toString(),
      currentAmount: "0",
      priority: popularGoal.priority,
      category: popularGoal.category,
      imageUrl: popularGoal.imageUrl || null,
      linkUrl: popularGoal.linkUrl || null,
      linkTitle: popularGoal.linkTitle?.[currentLang] || null,
      type: 'financial' as const,
      completed: 'false',
      userId: '',
    };

    // Open dialog with pre-filled data instead of creating immediately
    setEditingGoal(goalData);
    setEditDialogOpen(true);
  };

  if (isLoading) {
    return (
      <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-goals">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6 sm:mb-8">
            <div>
              <Skeleton className="h-7 sm:h-8 w-48 sm:w-64 mb-2" />
              <Skeleton className="h-4 w-64 sm:w-96" />
            </div>
            <Skeleton className="h-10 w-24 sm:w-32" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-80 sm:h-96" />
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

  // Hebrew motivational quotes with fallback
  const dailyMotivation = [
    t('goals.daily_motivation_1', 'כל יום חדש הוא הזדמנות להתקרב למשאלותיך!'),
    t('goals.daily_motivation_2', 'צעד קטן היום = הישג גדול מחר!'),
    t('goals.daily_motivation_3', 'המשאלות שלך מחכות לך - בוא נגשים אותן יחד!'),
    t('goals.daily_motivation_4', 'כל סכום שתחסוך מקרב אותך לחלום!'),
    t('goals.daily_motivation_5', 'היעדים שלך הם לא רק חלומות - הם התוכנית שלך להצלחה!')
  ];

  const randomMotivation = dailyMotivation[Math.floor(Math.random() * dailyMotivation.length)];

  return (
    <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-goals">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1 sm:mb-2">
                {t('goals.title')}
              </h1>
              <p className="text-sm sm:text-lg text-muted-foreground">
                {t('goals.subtitle')}
              </p>
            </div>
            <div className="flex gap-2">
              {goals && goals.length > 0 && (
                <Button
                  onClick={() => setShowVisionBoard(true)}
                  variant="outline"
                  className="shrink-0"
                  data-testid="button-vision-board"
                >
                  <Eye className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                  {t('vision_board.view_vision_board')}
                </Button>
              )}
              <CompactUpgradeButton />
            </div>
          </div>
          
          {/* Motivational Quote - More compact */}
          {goals && goals.length > 0 && (
            <div className="bg-primary/5 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 border border-primary/10">
              <p className="text-sm sm:text-base font-medium text-foreground italic text-center">
                "{randomMotivation}"
              </p>
            </div>
          )}
        </div>

        {/* Main Content Area with Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <TabsList className="grid grid-cols-3 w-full sm:w-fit gap-1">
              <TabsTrigger value="wishes" className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm" data-testid="tab-wishes">
                <Heart className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{t('goals.wishes', 'משאלות')}</span>
              </TabsTrigger>
              <TabsTrigger value="financial" className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm" data-testid="tab-financial">
                <Target className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{t('goals.financial', 'כספיות')}</span>
              </TabsTrigger>
              <TabsTrigger value="all" className="flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm" data-testid="tab-all">
                <Target className="w-3 h-3 sm:w-4 sm:h-4" />
                <span>{t('goals.all', 'הכל')}</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Action Dropdown Menu */}
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="default" 
                  size="icon"
                  className="bg-orange-500 text-white hover:bg-orange-600 border border-orange-500 shadow-md rounded-full w-11 h-11 flex items-center justify-center shrink-0" 
                  data-testid="button-add-actions"
                >
                  <Plus className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 border-2 border-gray-300 dark:border-gray-600 shadow-xl bg-white dark:bg-gray-900">
                <DropdownMenuItem 
                  onClick={() => {
                    setDropdownOpen(false);
                    setActiveTab("wishes");
                  }}
                  className="flex items-center gap-3 p-3 font-medium text-gray-900 dark:text-gray-100 hover:bg-pink-50 dark:hover:bg-pink-900/20"
                  data-testid="menu-add-wish"
                >
                  <Heart className="w-5 h-5 text-pink-500" />
                  <span className="text-sm font-semibold">{t('goals.add_wish_button', 'Add Wish')}</span>
                </DropdownMenuItem>
                
                <PremiumGate
                  isBlocked={checkLimit('goals', goals?.length || 0).isBlocked}
                  currentCount={goals?.length || 0}
                  limit={checkLimit('goals', 0).limit || 5}
                  featureName={t('goals.feature_name')}
                >
                  <DropdownMenuItem 
                    onClick={() => {
                      setDropdownOpen(false);
                      setTimeout(() => setShowAddGoalDialog(true), 100);
                    }}
                    className="flex items-center gap-3 p-3 font-medium text-gray-900 dark:text-gray-100 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    data-testid="menu-add-goal"
                  >
                    <Plus className="w-5 h-5 text-blue-500" />
                    <span className="text-sm font-semibold">{t('goals.add_goal', 'Add Goal')}</span>
                  </DropdownMenuItem>
                </PremiumGate>
                
                <DropdownMenuItem 
                  className="p-0"
                  data-testid="menu-choose-popular-goal-wrapper"
                  onSelect={(e) => {
                    e.preventDefault();
                  }}
                >
                  <GoalSelector 
                    onSelectGoal={(goal) => {
                      handleSelectPopularGoal(goal);
                      setDropdownOpen(false);
                    }}
                    trigger={
                      <div className="flex items-center gap-3 p-3 font-medium text-gray-900 dark:text-gray-100 hover:bg-green-50 dark:hover:bg-green-900/20 w-full" data-testid="menu-choose-popular-goal">
                        <Target className="w-5 h-5 text-green-500" />
                        <span className="text-sm font-semibold">{t('goals.choose_popular_goal_button', 'Choose Popular Goal')}</span>
                      </div>
                    }
                  />
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Stats Section - Only show if user has goals and in relevant tabs */}
          {goals && goals.length > 0 && activeTab === "all" && (
            <div className="mb-6 sm:mb-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-3 sm:p-4 text-center border border-green-200 dark:border-green-800">
                  <div className="text-xl sm:text-2xl font-bold text-green-600 dark:text-green-400">{completedGoals}</div>
                  <div className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-400">{t('goals.goals_achieved')}</div>
                </div>
                <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-3 sm:p-4 text-center border border-blue-200 dark:border-blue-800">
                  <div className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">{financialGoals.length}</div>
                  <div className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-400">{t('goals.financial_goals')}</div>
                </div>
                <div className="bg-pink-50 dark:bg-pink-950/20 rounded-lg p-3 sm:p-4 text-center border border-pink-200 dark:border-pink-800">
                  <div className="text-xl sm:text-2xl font-bold text-pink-600 dark:text-pink-400">{wishes.length}</div>
                  <div className="text-xs sm:text-sm font-medium text-pink-600 dark:text-pink-400">{t('goals.wishes')}</div>
                </div>
                <div className="bg-purple-50 dark:bg-purple-950/20 rounded-lg p-3 sm:p-4 text-center border border-purple-200 dark:border-purple-800">
                  <div className="text-xl sm:text-2xl font-bold text-purple-600 dark:text-purple-400">
                    ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0 }).format(totalSaved)}
                  </div>
                  <div className="text-xs sm:text-sm font-medium text-purple-600 dark:text-purple-400">{t('goals.total_saved')}</div>
                </div>
              </div>
            </div>
          )}

          {/* Tab Content */}
          <TabsContent value="wishes" className="mt-0">
            <WishList />
            
            {/* Wishes from goals (if any) */}
            {wishes.length > 0 && (
              <div className="mt-8">
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  {t('goals.goal_wishes')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {wishes.map((goal, index) => (
                    <GoalCard key={goal.id} goal={goal} index={index} onEdit={() => handleEditGoal(goal)} />
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="financial" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {financialGoals.length === 0 ? (
                <div className="col-span-full text-center py-16">
                  <div className="max-w-lg mx-auto">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Target className="w-10 h-10 text-primary" />
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-3">
                      {t('goals.no_financial_goals_yet')}
                    </h3>
                    <p className="text-base text-muted-foreground mb-6">
                      {t('goals.start_with_financial_goal')}
                    </p>
                    <GoalSelector 
                      onSelectGoal={handleSelectPopularGoal}
                      trigger={
                        <Button className="flex items-center gap-2">
                          <Plus className="w-4 h-4" />
                          {t('goals.add_financial_goal')}
                        </Button>
                      }
                    />
                  </div>
                </div>
              ) : (
                financialGoals.map((goal, index) => (
                  <GoalCard key={goal.id} goal={goal} index={index} onEdit={() => handleEditGoal(goal)} />
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="all" className="mt-0">
            {/* Two-section layout: Wishes first, then Financial Goals */}
            <div className="space-y-8">
              {/* Wishes Section */}
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Heart className="w-5 h-5 text-pink-500" />
                  {t('goals.section_wishes', 'משאלות')}
                </h3>
                <WishList />
                
                {/* Goal-type wishes if any */}
                {wishes.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-lg font-medium mb-3 flex items-center gap-2 text-muted-foreground">
                      <Heart className="w-4 h-4" />
                      {t('goals.goal_wishes')}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {wishes.map((goal, index) => (
                        <GoalCard key={goal.id} goal={goal} index={index} onEdit={() => handleEditGoal(goal)} />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Financial Goals Section */}
              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-blue-500" />
                  {t('goals.section_financial', 'יעדים פיננסיים')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {financialGoals.length === 0 ? (
                    <div className="col-span-full text-center py-12 border border-dashed border-muted-foreground/20 rounded-lg">
                      <Target className="w-12 h-12 mx-auto mb-4 text-muted-foreground/50" />
                      <p className="text-base text-muted-foreground mb-4">
                        {t('goals.no_financial_goals_yet')}
                      </p>
                      <PremiumGate
                        isBlocked={checkLimit('goals', goals?.length || 0).isBlocked}
                        currentCount={goals?.length || 0}
                        limit={checkLimit('goals', 0).limit || 5}
                        featureName={t('goals.feature_name')}
                      >
                        <AddGoalDialog trigger={
                          <Button variant="outline" size="sm">
                            <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                            {t('goals.add_financial_goal')}
                          </Button>
                        } />
                      </PremiumGate>
                    </div>
                  ) : (
                    financialGoals.map((goal, index) => (
                      <GoalCard key={goal.id} goal={goal} index={index} onEdit={() => handleEditGoal(goal)} />
                    ))
                  )}
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        {/* Vision Board Dialog */}
        <Dialog open={showVisionBoard} onOpenChange={setShowVisionBoard}>
          <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">{t('vision_board.title')}</DialogTitle>
            </DialogHeader>
            <VisionBoard goals={sortedGoals} />
          </DialogContent>
        </Dialog>
      </div>
      
      {/* Edit Goal Dialog */}
      <AddGoalDialog 
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        existingGoal={editingGoal}
        trigger={<></>}
      />
      
      {/* Add Goal Dialog */}
      <AddGoalDialog 
        open={showAddGoalDialog}
        onOpenChange={setShowAddGoalDialog}
        trigger={<></>}
      />
    </div>
  );
}
