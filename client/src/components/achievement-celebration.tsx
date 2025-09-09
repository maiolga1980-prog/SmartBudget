import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Star, Gift, Trophy } from "lucide-react";
import { useTranslation } from "react-i18next";

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: "sparkles" | "star" | "gift" | "trophy";
  type: "small" | "medium" | "big";
  isNew?: boolean;
}

interface AchievementCelebrationProps {
  achievements: Achievement[];
  onCelebrate?: (achievementId: string) => void;
}

export function AchievementCelebration({ achievements, onCelebrate }: AchievementCelebrationProps) {
  const { t } = useTranslation();
  const getIcon = (iconType: Achievement["icon"]) => {
    switch (iconType) {
      case "sparkles":
        return Sparkles;
      case "star":
        return Star;
      case "gift":
        return Gift;
      case "trophy":
        return Trophy;
      default:
        return Star;
    }
  };

  const getTypeConfig = (type: Achievement["type"]) => {
    switch (type) {
      case "small":
        return {
          color: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800",
          iconColor: "text-blue-600 dark:text-blue-400",
          badge: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300"
        };
      case "medium":
        return {
          color: "bg-yellow-50 dark:bg-yellow-950/30 border-yellow-200 dark:border-yellow-800",
          iconColor: "text-yellow-600 dark:text-yellow-400",
          badge: "bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300"
        };
      case "big":
        return {
          color: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800",
          iconColor: "text-purple-600 dark:text-purple-400",
          badge: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300"
        };
    }
  };

  if (achievements.length === 0) {
    return null;
  }

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="w-6 h-6 text-yellow-500" />
        <h3 className="text-xl font-bold text-foreground">
          {t('goals.recent_achievements')} 🎉
        </h3>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {achievements.map((achievement) => {
          const IconComponent = getIcon(achievement.icon);
          const typeConfig = getTypeConfig(achievement.type);
          
          return (
            <Card 
              key={achievement.id} 
              className={`${typeConfig.color} border-2 hover-elevate transition-all duration-300 relative overflow-hidden`}
            >
              {achievement.isNew && (
                <div className="absolute top-2 right-2">
                  <Badge className="bg-red-500 text-white animate-pulse">
                    {t('goals.new_achievement')}
                  </Badge>
                </div>
              )}
              
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className={`w-12 h-12 rounded-full bg-white/50 dark:bg-black/20 flex items-center justify-center`}>
                    <IconComponent className={`w-6 h-6 ${typeConfig.iconColor}`} />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-foreground text-sm">
                        {achievement.title}
                      </h4>
                      <Badge className={`${typeConfig.badge} text-xs`}>
                        {achievement.type === "small" ? t('goals.small_achievement') : 
                         achievement.type === "medium" ? t('goals.medium_achievement') : t('goals.big_achievement')}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {achievement.description}
                    </p>
                    
                    {onCelebrate && (
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="mt-2 h-6 px-2 text-xs"
                        onClick={() => onCelebrate(achievement.id)}
                      >
                        🎉 {t('goals.celebrate_button')}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}