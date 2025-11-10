import { useRef } from "react";
import { useGenderedTranslation } from "@/hooks/use-gendered-translation";
import { Button } from "@/components/ui/button";
import { Download, Printer, Target, Heart } from "lucide-react";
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

      {/* Vision Board Content - Clean Minimal Design */}
      <div ref={boardRef} className="bg-pink-100 dark:bg-pink-900/20 p-12 rounded-lg print:shadow-none min-h-[600px]">
        {/* Simple Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
            {t('vision_board.title')}
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {new Date().toLocaleDateString('he-IL', { 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}
          </p>
        </div>

        {/* Goals Grid - Simple and Clean */}
        {goals.length === 0 ? (
          <div className="text-center py-20">
            <Heart className="w-16 h-16 text-pink-300 dark:text-pink-600 mx-auto mb-4" />
            <p className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              {t('vision_board.no_goals')}
            </p>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              {t('vision_board.select_goals_hint')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            {goals.map((goal) => (
              <div 
                key={goal.id} 
                className="flex flex-col items-center gap-3 group"
                data-testid={`vision-card-${goal.id}`}
              >
                {/* Image */}
                <div className="w-full aspect-square bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md group-hover:shadow-xl transition-shadow">
                  {goal.imageUrl ? (
                    <img
                      src={goal.imageUrl}
                      alt={goal.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-pink-200 to-rose-200 dark:from-pink-800 dark:to-rose-800">
                      {goal.type === 'wish' ? (
                        <Heart className="w-16 h-16 text-pink-500 dark:text-pink-300" />
                      ) : (
                        <Target className="w-16 h-16 text-blue-500 dark:text-blue-300" />
                      )}
                    </div>
                  )}
                </div>

                {/* Name */}
                <h3 className="text-lg font-bold text-gray-900 dark:text-white text-center leading-tight">
                  {goal.name}
                </h3>
              </div>
            ))}
          </div>
        )}

        {/* Simple Footer */}
        <div className="text-center mt-16 pt-8 border-t border-gray-300 dark:border-gray-700">
          <p className="text-base font-semibold text-gray-700 dark:text-gray-300">
            {t('vision_board.footer_message')}
          </p>
        </div>
      </div>
    </div>
  );
}
