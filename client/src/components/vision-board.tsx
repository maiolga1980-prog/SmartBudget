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
      <div ref={boardRef} className="bg-white dark:bg-gray-900 p-6 rounded-lg print:shadow-none">
        {/* Header */}
        <div className="text-center mb-8 border-b pb-6">
          <h1 className="text-4xl font-bold text-foreground mb-2 flex items-center justify-center gap-3">
            <Star className="w-10 h-10 text-yellow-500" />
            {t('vision_board.title')}
            <Star className="w-10 h-10 text-yellow-500" />
          </h1>
          <p className="text-lg text-muted-foreground">
            {t('vision_board.subtitle')}
          </p>
          <p className="text-sm text-muted-foreground mt-2">
            {new Date().toLocaleDateString('he-IL', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Goals Grid */}
        {goals.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">
              {t('vision_board.no_goals')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => (
              <Card 
                key={goal.id} 
                className="overflow-hidden hover:shadow-lg transition-shadow bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900 border-2"
                data-testid={`vision-card-${goal.id}`}
              >
                {/* Image Section */}
                {goal.imageUrl && (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={goal.imageUrl}
                      alt={goal.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2 right-2">
                      <Badge className={`${getPriorityColor(goal.priority)} text-white`}>
                        {getPriorityLabel(goal.priority)}
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Content Section */}
                <div className="p-5 space-y-4">
                  {/* Title and Type */}
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-lg leading-tight flex-1">
                        {goal.name}
                      </h3>
                      {goal.type === 'wish' ? (
                        <Heart className="w-5 h-5 text-pink-500 shrink-0" />
                      ) : (
                        <Target className="w-5 h-5 text-blue-500 shrink-0" />
                      )}
                    </div>
                    
                    {goal.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {goal.description}
                      </p>
                    )}
                  </div>

                  {/* Financial Info for financial goals */}
                  {goal.type === 'financial' && (
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">{t('vision_board.progress')}</span>
                        <span className="font-semibold">{Math.round(getProgress(goal))}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all"
                          style={{ width: `${getProgress(goal)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>₪{formatCurrency(goal.currentAmount || 0)}</span>
                        <span>₪{formatCurrency(goal.targetAmount || 0)}</span>
                      </div>
                    </div>
                  )}

                  {/* Completion Status for wishes */}
                  {goal.type === 'wish' && goal.completed === 'true' && (
                    <div className="flex items-center gap-2 text-green-600 dark:text-green-400 text-sm font-medium">
                      <Star className="w-4 h-4 fill-current" />
                      {t('vision_board.completed')}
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
        <div className="text-center mt-12 pt-6 border-t text-sm text-muted-foreground">
          <p className="font-medium">{t('vision_board.footer_message')}</p>
          <p className="mt-2">SmartBudget - {t('vision_board.your_dreams')}</p>
        </div>
      </div>
    </div>
  );
}
