import { useRef } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Printer, ExternalLink, Target, Heart, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface VisionBoardProps {
  goals: any[];
}

export function VisionBoard({ goals }: VisionBoardProps) {
  const { t } = useGenderedTranslation();
  const { toast } = useToast();
  const boardRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    try {
      // Simple download approach - use browser's print to PDF feature
      toast({
        title: t('vision_board.download_tip'),
        description: t('vision_board.download_tip_desc'),
      });
      window.print();
    } catch (error) {
      toast({
        title: t('common.error'),
        description: t('vision_board.download_error'),
        variant: "destructive",
      });
    }
  };

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
    }).format(numAmount);
  };

  const getProgress = (goal: any) => {
    if (goal.type === 'wish') {
      return goal.completed === 'true' ? 100 : 0;
    }
    const current = parseFloat(goal.currentAmount || '0');
    const target = parseFloat(goal.targetAmount || '1');
    return Math.min(100, (current / target) * 100);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'high': return t('goals.high_priority');
      case 'medium': return t('goals.medium_priority');
      case 'low': return t('goals.low_priority');
      default: return priority;
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Buttons - Hidden when printing */}
      <div className="flex gap-3 justify-end print:hidden">
        <Button
          onClick={handleDownload}
          variant="outline"
          data-testid="button-download-board"
        >
          <Download className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {t('vision_board.download')}
        </Button>
        <Button
          onClick={handlePrint}
          variant="default"
          data-testid="button-print-board"
        >
          <Printer className="w-4 h-4 mr-2 rtl:mr-0 rtl:ml-2" />
          {t('vision_board.print')}
        </Button>
      </div>

      {/* Vision Board Content */}
      <div ref={boardRef} className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-900 p-8 rounded-lg print:shadow-none print:bg-white">
        {/* Header */}
        <div className="text-center mb-10 border-b-2 border-gradient-to-r from-blue-500 to-purple-500 pb-8">
          <div className="inline-flex items-center justify-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Star className="w-7 h-7 text-white fill-white" />
            </div>
            <h1 className="text-5xl font-extrabold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              {t('vision_board.title')}
            </h1>
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center shadow-lg">
              <Star className="w-7 h-7 text-white fill-white" />
            </div>
          </div>
          <p className="text-xl font-medium text-foreground/80 mb-2">
            {t('vision_board.subtitle')}
          </p>
          <p className="text-sm text-muted-foreground">
            {new Date().toLocaleDateString('he-IL', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Goals Grid */}
        {goals.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl shadow-sm">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Heart className="w-10 h-10 text-white" />
            </div>
            <p className="text-xl font-semibold text-foreground mb-2">
              {t('vision_board.no_goals')}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('vision_board.select_goals_hint')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {goals.map((goal) => (
              <Card 
                key={goal.id} 
                className="overflow-hidden hover:shadow-2xl hover:scale-105 transition-all duration-300 bg-white dark:bg-gray-800 border-0 shadow-lg"
                data-testid={`vision-card-${goal.id}`}
              >
                {/* Image Section */}
                {goal.imageUrl && (
                  <div className="relative h-52 overflow-hidden bg-gradient-to-br from-blue-100 to-purple-100 dark:from-gray-700 dark:to-gray-600">
                    <img
                      src={goal.imageUrl}
                      alt={goal.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                    <div className="absolute top-3 right-3">
                      <Badge className={`${getPriorityColor(goal.priority)} text-white shadow-md`}>
                        {getPriorityLabel(goal.priority)}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Content Section */}
                <div className="p-6 space-y-5 bg-gradient-to-br from-white to-blue-50/30 dark:from-gray-800 dark:to-gray-800">
                  {/* Title and Type */}
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-bold text-xl leading-tight flex-1 text-foreground">
                        {goal.name}
                      </h3>
                      {goal.type === 'wish' ? (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 flex items-center justify-center shrink-0 shadow-md">
                          <Heart className="w-5 h-5 text-white fill-white" />
                        </div>
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center shrink-0 shadow-md">
                          <Target className="w-5 h-5 text-white" />
                        </div>
                      )}
                    </div>
                    
                    {goal.description && (
                      <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3">
                        {goal.description}
                      </p>
                    )}
                  </div>

                  {/* Financial Info for financial goals */}
                  {goal.type === 'financial' && (
                    <div className="space-y-3 p-4 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-700 dark:to-gray-700 rounded-lg">
                      <div className="flex justify-between text-sm font-medium">
                        <span className="text-foreground/70">{t('vision_board.progress')}</span>
                        <span className="font-bold text-lg bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                          {Math.round(getProgress(goal))}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-600 rounded-full h-3 shadow-inner">
                        <div
                          className="bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all shadow-md"
                          style={{ width: `${getProgress(goal)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm font-semibold text-foreground/80">
                        <span>₪{formatCurrency(goal.currentAmount || 0)}</span>
                        <span>₪{formatCurrency(goal.targetAmount || 0)}</span>
                      </div>
                    </div>
                  )}

                  {/* Completion Status for wishes */}
                  {goal.type === 'wish' && goal.completed === 'true' && (
                    <div className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30 rounded-lg">
                      <Star className="w-5 h-5 text-green-600 dark:text-green-400 fill-current" />
                      <span className="text-sm font-bold text-green-700 dark:text-green-300">
                        {t('vision_board.completed')}
                      </span>
                    </div>
                  )}

                  {/* Link */}
                  {goal.linkUrl && (
                    <a
                      href={goal.linkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline print:no-underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {goal.linkTitle || t('vision_board.learn_more')}
                    </a>
                  )}

                  {/* Deadline */}
                  {goal.deadline && (
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                      <span>🗓</span>
                      {new Date(goal.deadline).toLocaleDateString('he-IL')}
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Footer */}
        <div className="text-center mt-14 pt-8 border-t-2 border-gradient-to-r from-blue-500 to-purple-500">
          <p className="text-lg font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-3">
            {t('vision_board.footer_message')}
          </p>
          <p className="text-base font-semibold text-foreground/70">
            SmartBudget - {t('vision_board.your_dreams')}
          </p>
        </div>
      </div>
    </div>
  );
}
