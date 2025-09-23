import { useState } from "react";
import { useTranslation } from "react-i18next";
import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { popularGoals, type PopularGoal } from "@/data/popular-goals";
import { Car, Plane, Laptop, Home, Heart, Gamepad2, Shield, Dumbbell, Plus, ExternalLink, Sparkles, Coffee, Users, Star, Gift } from "lucide-react";

interface GoalSelectorProps {
  onSelectGoal: (goal: PopularGoal) => void;
  trigger?: React.ReactNode;
}

export function GoalSelector({ onSelectGoal, trigger }: GoalSelectorProps) {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Force Hebrew language on component mount
  React.useEffect(() => {
    if (i18n.language !== 'he') {
      console.log('GoalSelector: forcing Hebrew language');
      i18n.changeLanguage('he');
    }
  }, [i18n]);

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
      case 'experiences':
        return Coffee;
      case 'relationships':
        return Users;
      case 'personal-care':
        return Star;
      case 'small-pleasures':
        return Gift;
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


  const handleSelectGoal = (goal: PopularGoal) => {
    onSelectGoal(goal);
    setIsOpen(false);
  };

  const currentLang = i18n.language as 'he' | 'en' | 'ru';

  // Group goals by category
  const categories = Array.from(new Set(popularGoals.map(goal => goal.category)));
  const categorizedGoals = categories.reduce((acc, category) => {
    acc[category] = popularGoals.filter(goal => goal.category === category);
    return acc;
  }, {} as Record<string, PopularGoal[]>);

  const getCategoryInfo = (category: string) => {
    const IconComponent = getIcon(category);
    const categoryNames = {
      transportation: { he: 'תחבורה', en: 'Transportation', ru: 'Транспорт' },
      travel: { he: 'נסיעות', en: 'Travel', ru: 'Путешествия' },
      electronics: { he: 'אלקטרוניקה', en: 'Electronics', ru: 'Электроника' },
      housing: { he: 'דיור', en: 'Housing', ru: 'Жилье' },
      'life-events': { he: 'אירועי חיים', en: 'Life Events', ru: 'События жизни' },
      gaming: { he: 'משחקים', en: 'Gaming', ru: 'Игры' },
      savings: { he: 'חיסכון', en: 'Savings', ru: 'Накопления' },
      health: { he: 'בריאות', en: 'Health', ru: 'Здоровье' },
      experiences: { he: 'חוויות', en: 'Experiences', ru: 'Впечатления' },
      relationships: { he: 'מערכות יחסים', en: 'Relationships', ru: 'Отношения' },
      'personal-care': { he: 'טיפוח עצמי', en: 'Personal Care', ru: 'Личный уход' },
      'small-pleasures': { he: 'הנאות קטנות', en: 'Small Pleasures', ru: 'Маленькие радости' }
    };
    return {
      name: (categoryNames as any)[category]?.[currentLang] || category,
      icon: IconComponent
    };
  };

  const filteredGoals = selectedCategory 
    ? categorizedGoals[selectedCategory] || []
    : popularGoals;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className="w-full">
            <Plus className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
            {t('goals.choose_popular_goal_button')}
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border border-border/50 shadow-2xl" aria-describedby="goal-selector-description">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="w-6 h-6 text-primary" />
            {t('goals.popular_goals')}
          </DialogTitle>
        </DialogHeader>
        <div id="goal-selector-description" className="sr-only">
          {t('goals.choose_from_popular_goals_description')}
        </div>
        
        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
            className="flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            {t('actions.all')}
          </Button>
          {categories.map((category) => {
            const categoryInfo = getCategoryInfo(category);
            const IconComponent = categoryInfo.icon;
            return (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
                className="flex items-center gap-2"
                data-testid={`filter-category-${category}`}
              >
                <IconComponent className="w-4 h-4" />
                {categoryInfo.name}
              </Button>
            );
          })}
        </div>
        
        {/* Goals Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredGoals.map((goal) => {
            const IconComponent = getIcon(goal.category);
            const priorityConfig = getPriorityConfig(goal.priority);
            
            return (
              <Card 
                key={goal.id} 
                className="group hover-elevate cursor-pointer transition-all duration-500 border-2 border-gray-200 dark:border-gray-700 hover:border-primary/60 shadow-lg hover:shadow-2xl bg-white dark:bg-gray-800 overflow-hidden relative"
                onClick={() => handleSelectGoal(goal)}
                data-testid={`goal-option-${goal.id}`}
              >
                {/* Decorative background pattern */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 opacity-50 group-hover:opacity-70 transition-opacity duration-500" />
                
                <CardContent className="p-5 h-full flex flex-col relative z-10">
                  {/* Priority Badge & Link */}
                  <div className="flex justify-between items-start mb-3">
                    <Badge className={`${priorityConfig.className} border-0 shadow-sm text-xs font-medium`}>
                      {t(`goals.${goal.priority}_priority`)}
                    </Badge>
                    {goal.linkUrl && (
                      <div className="flex items-center justify-center w-7 h-7 bg-blue-50 dark:bg-blue-950 rounded-full opacity-60 group-hover:opacity-100 transition-opacity">
                        <ExternalLink className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                      </div>
                    )}
                  </div>

                  {/* Large Icon */}
                  <div className="flex items-center justify-center mb-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-primary/15 to-primary/25 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300 border-2 border-primary/30">
                      <IconComponent className="w-8 h-8 text-primary group-hover:text-primary transition-colors" />
                    </div>
                  </div>

                  {/* Content */}
                  <div className="text-center flex-1 flex flex-col justify-between">
                    <div className="mb-3">
                      <h3 className="font-bold text-base text-gray-900 dark:text-white mb-2 leading-tight group-hover:text-primary transition-colors">
                        {goal.name[currentLang]}
                      </h3>
                      <p className="text-xs text-gray-600 dark:text-gray-300 mb-3 line-clamp-2 leading-relaxed">
                        {goal.description[currentLang]}
                      </p>
                    </div>
                    
                    <div>
                      {/* Link Preview */}
                      {goal.linkUrl && goal.linkTitle && (
                        <div className="flex items-center justify-center gap-1 text-xs text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/30 rounded-full px-2 py-1 mt-2 mx-auto max-w-fit">
                          <ExternalLink className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate max-w-20">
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