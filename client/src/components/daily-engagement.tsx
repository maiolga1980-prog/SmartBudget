import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Flame, Heart, CheckCircle } from "lucide-react";
import { useTranslation } from "react-i18next";

interface DailyEngagementProps {
  streakDays: number;
  todayGoalChecked: boolean;
  lastVisit: string;
  onDailyCheckIn?: () => void;
  onQuickSave?: () => void;
}

export function DailyEngagement({ 
  streakDays, 
  todayGoalChecked, 
  lastVisit, 
  onDailyCheckIn, 
  onQuickSave 
}: DailyEngagementProps) {
  const { t } = useTranslation();
  
  const motivationalMessages = [
    "💫 כל יום שאתה חוזר מקרב אותך למשאלות!",
    "🔥 הרצף היומי שלך מרשים - תמשיך כך!",
    "⭐ אתה בדרך הנכונה להגשמת החלומות!",
    "🚀 המשך לבנות את העתיד שלך צעד אחר צעד!",
    "💎 עקביות היא המפתח להצלחה - אתה עושה נהדר!"
  ];

  const randomMessage = motivationalMessages[Math.floor(Math.random() * motivationalMessages.length)];

  const quickSaveAmounts = [10, 25, 50, 100];

  return (
    <Card className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/30 dark:to-amber-950/30 border-orange-200 dark:border-orange-800 mb-6">
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Flame className="w-6 h-6 text-orange-500" />
          <h3 className="text-xl font-bold text-foreground">
            {t('goals.daily_motivation_title')} 🔥
          </h3>
        </div>

        {/* Streak Counter */}
        <div className="flex items-center justify-between mb-4 p-4 bg-white/50 dark:bg-black/20 rounded-lg border border-orange-200/50 dark:border-orange-800/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600 dark:text-orange-400" />
              <span className="font-bold text-lg text-orange-600 dark:text-orange-400">
                {streakDays} ימים
              </span>
            </div>
            <Badge className="bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300">
              {t('goals.activity_streak')}
            </Badge>
          </div>
          
          <div className="text-right">
            <div className="text-xs text-muted-foreground">{t('goals.last_visit')}</div>
            <div className="text-sm font-medium text-foreground">{lastVisit}</div>
          </div>
        </div>

        {/* Daily Check-in */}
        <div className="mb-4">
          <div className="flex items-center justify-between p-4 bg-white/50 dark:bg-black/20 rounded-lg border border-orange-200/50 dark:border-orange-800/50">
            <div className="flex items-center gap-3">
              <CheckCircle className={`w-5 h-5 ${todayGoalChecked ? 'text-green-500' : 'text-gray-400'}`} />
              <span className="font-medium">
                {todayGoalChecked ? "סימנת את המשימה היומית! 🎉" : "עדיין לא סימנת את המשימה היומית"}
              </span>
            </div>
            
            {!todayGoalChecked && onDailyCheckIn && (
              <Button 
                size="sm" 
                onClick={onDailyCheckIn}
                className="bg-orange-500 hover:bg-orange-600 text-white"
              >
                סמן משימה ✓
              </Button>
            )}
          </div>
        </div>

        {/* Motivation Message */}
        <div className="mb-4 p-4 bg-gradient-to-r from-orange-100 to-amber-100 dark:from-orange-950/50 dark:to-amber-950/50 rounded-lg border border-orange-200 dark:border-orange-800">
          <p className="text-center font-medium text-foreground">
            {randomMessage}
          </p>
        </div>

        {/* Quick Save Actions */}
        <div className="space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-5 h-5 text-red-500" />
            <span className="font-semibold text-foreground">חסכון מהיר - כל שקל נחשב! 💰</span>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
            {quickSaveAmounts.map((amount) => (
              <Button
                key={amount}
                variant="outline"
                size="sm"
                onClick={() => onQuickSave?.()}
                className="flex-1 border-2 hover:border-orange-500 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors"
              >
                +{amount}
              </Button>
            ))}
          </div>
          
          <p className="text-xs text-center text-muted-foreground mt-2">
            לחץ על סכום כדי להוסיף לחיסכון היומי שלך 📈
          </p>
        </div>
      </CardContent>
    </Card>
  );
}