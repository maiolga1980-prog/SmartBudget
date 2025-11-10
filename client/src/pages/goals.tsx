import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { useGoals, useCreateGoal } from "@/hooks/use-financial-data";
import { useQuery } from "@tanstack/react-query";
import type { WishListItem } from "@shared/schema";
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
  const { data: wishListItems = [] } = useQuery<WishListItem[]>({
    queryKey: ['/api/wishlist'],
  });
  const createGoal = useCreateGoal();
  const { checkLimit } = usePremiumLimits();
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showAddGoalDialog, setShowAddGoalDialog] = useState(false);
  const [showVisionBoard, setShowVisionBoard] = useState(false);
  const [showAddWishDialog, setShowAddWishDialog] = useState(false);

  const [activeTab, setActiveTab] = useState<"wishes" | "financial">("wishes");
  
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

  const financialGoals = sortedGoals.filter(goal => goal.type === "financial");
  const wishes = sortedGoals.filter(goal => goal.type === "wish");
  
  // Filter goals and wishlist items for Vision Board - only show items where showInVisionBoard is true
  const visionBoardGoals = sortedGoals.filter(goal => goal.showInVisionBoard === "true");
  const visionBoardWishes = wishListItems.filter(item => item.showInVisionBoard === "true");
  
  // Combine goals and wishlist items for Vision Board - convert wishlist to goal format
  const visionBoardItems = [
    ...visionBoardGoals,
    ...visionBoardWishes.map(wish => ({
      id: wish.id,
      name: wish.title,
      description: wish.description || "",
      type: "wish" as const,
      targetAmount: null,
      currentAmount: "0",
      priority: "medium" as const,
      category: "wish",
      imageUrl: wish.imageUrl,
      linkUrl: wish.linkUrl,
      linkTitle: wish.linkTitle,
      completed: wish.completed,
      showInVisionBoard: wish.showInVisionBoard,
      userId: wish.userId,
      createdAt: wish.createdAt,
    }))
  ];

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

  return (
    <div className="p-3 sm:p-4 lg:p-8 fade-in" data-testid="page-goals">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-1">
              {t('goals.title')}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              {t('goals.subtitle')}
            </p>
          </div>
          <div className="flex gap-2">
            {goals && goals.length > 0 && (
              <Button
                onClick={() => setShowVisionBoard(true)}
                variant="outline"
                size="sm"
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

        {/* Stats Section - Always visible if user has goals */}
        {goals && goals.length > 0 && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
            <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/30 dark:to-green-900/20 rounded-lg p-4 border border-green-200 dark:border-green-800">
              <div className="text-2xl sm:text-3xl font-bold text-green-700 dark:text-green-400">{completedGoals}</div>
              <div className="text-xs sm:text-sm font-medium text-green-600 dark:text-green-500">{t('goals.goals_achieved')}</div>
            </div>
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/30 dark:to-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
              <div className="text-2xl sm:text-3xl font-bold text-blue-700 dark:text-blue-400">{financialGoals.length}</div>
              <div className="text-xs sm:text-sm font-medium text-blue-600 dark:text-blue-500">{t('goals.financial_goals')}</div>
            </div>
            <div className="bg-gradient-to-br from-pink-50 to-pink-100 dark:from-pink-950/30 dark:to-pink-900/20 rounded-lg p-4 border border-pink-200 dark:border-pink-800">
              <div className="text-2xl sm:text-3xl font-bold text-pink-700 dark:text-pink-400">{wishes.length}</div>
              <div className="text-xs sm:text-sm font-medium text-pink-600 dark:text-pink-500">{t('goals.wishes')}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/30 dark:to-purple-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
              <div className="text-2xl sm:text-3xl font-bold text-purple-700 dark:text-purple-400">
                ${new Intl.NumberFormat('en-US', { minimumFractionDigits: 0 }).format(totalSaved)}
              </div>
              <div className="text-xs sm:text-sm font-medium text-purple-600 dark:text-purple-500">{t('goals.total_saved')}</div>
            </div>
          </div>
        )}

        {/* Tabs with Simple Add Buttons */}
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "wishes" | "financial")} className="w-full">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
            <TabsList className="grid grid-cols-2 w-full sm:w-auto">
              <TabsTrigger value="wishes" className="flex items-center gap-2 px-4 py-2" data-testid="tab-wishes">
                <Heart className="w-4 h-4" />
                <span>{t('goals.wishes', 'משאלות')}</span>
              </TabsTrigger>
              <TabsTrigger value="financial" className="flex items-center gap-2 px-4 py-2" data-testid="tab-financial">
                <Target className="w-4 h-4" />
                <span>{t('goals.financial_goals_tab', 'יעדים כספיים')}</span>
              </TabsTrigger>
            </TabsList>
            
            {/* Context-aware Add Button */}
            {activeTab === "wishes" ? (
              <Button 
                onClick={() => setShowAddWishDialog(true)}
                variant="default"
                size="sm"
                className="shrink-0"
                data-testid="button-add-wish"
              >
                <Heart className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                {t('goals.add_wish_button', 'הוסף משאלה')}
              </Button>
            ) : (
              <div className="flex gap-2">
                <PremiumGate
                  isBlocked={checkLimit('goals', goals?.length || 0).isBlocked}
                  currentCount={goals?.length || 0}
                  limit={checkLimit('goals', 0).limit || 5}
                  featureName={t('goals.feature_name')}
                >
                  <Button 
                    onClick={() => setShowAddGoalDialog(true)}
                    variant="default"
                    size="sm"
                    className="shrink-0"
                    data-testid="button-add-goal"
                  >
                    <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                    {t('goals.add_financial_goal', 'הוסף יעד')}
                  </Button>
                </PremiumGate>
                <GoalSelector 
                  onSelectGoal={handleSelectPopularGoal}
                  trigger={
                    <Button variant="outline" size="sm" data-testid="button-popular-goals">
                      <Target className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                      {t('goals.popular_goals', 'יעדים פופולריים')}
                    </Button>
                  }
                />
              </div>
            )}
          </div>

          {/* Tab Content */}
          <TabsContent value="wishes" className="mt-0">
            <WishList 
              isAddDialogOpen={showAddWishDialog}
              setIsAddDialogOpen={setShowAddWishDialog}
            />
            
            {/* Goal-type wishes if any */}
            {wishes.length > 0 && (
              <div className="mt-8">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                  <Heart className="w-4 h-4" />
                  {t('goals.goal_wishes', 'משאלות מיעדים')}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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
                      {t('goals.no_financial_goals_yet', 'אין לך עדיין יעדים כספיים')}
                    </h3>
                    <p className="text-base text-muted-foreground mb-6">
                      {t('goals.start_with_financial_goal', 'התחל עם יעד כספי ראשון')}
                    </p>
                    <GoalSelector 
                      onSelectGoal={handleSelectPopularGoal}
                      trigger={
                        <Button variant="default">
                          <Target className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
                          {t('goals.choose_popular_goal', 'בחר יעד פופולרי')}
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
        </Tabs>

        {/* Vision Board Dialog */}
        <Dialog open={showVisionBoard} onOpenChange={setShowVisionBoard}>
          <DialogContent className="max-w-7xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">{t('vision_board.title')}</DialogTitle>
            </DialogHeader>
            <VisionBoard goals={visionBoardItems} />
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
