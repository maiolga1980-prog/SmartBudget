import { useState } from "react";
import { useTransactions } from "@/hooks/use-financial-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Download, FileImage, FileText, PackageOpen, Calendar, Receipt } from "lucide-react";
import { format } from "date-fns";
import { he, enUS, ru } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import JSZip from "jszip";

interface AttachmentData {
  name: string;
  type: string;
  data: string;
  size: number;
}

export default function Invoices() {
  const { i18n } = useTranslation();
  const { toast } = useToast();
  const { data: transactions, isLoading } = useTransactions();
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [downloading, setDownloading] = useState(false);

  const isHe = i18n.language === 'he';
  const isRu = i18n.language === 'ru';

  const t = (he: string, en: string, ruStr: string) =>
    isHe ? he : isRu ? ruStr : en;

  const locale = isHe ? he : isRu ? ru : enUS;

  // Get all transactions with attachments for selected year
  const txWithAttachments = (transactions || []).filter(tx => {
    if (!tx.attachments || tx.attachments.length === 0) return false;
    const txYear = new Date(tx.date).getUTCFullYear().toString();
    return txYear === selectedYear;
  });

  // Group by month
  const byMonth: Record<number, typeof txWithAttachments> = {};
  txWithAttachments.forEach(tx => {
    const month = new Date(tx.date).getUTCMonth();
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(tx);
  });

  const totalAttachments = txWithAttachments.reduce(
    (sum, tx) => sum + (tx.attachments?.length || 0), 0
  );

  const parseAttachment = (raw: string): AttachmentData | null => {
    try {
      return typeof raw === 'string' ? JSON.parse(raw) : raw;
    } catch { return null; }
  };

  const downloadSingle = (raw: string, txDesc: string) => {
    const att = parseAttachment(raw);
    if (!att) return;
    const link = document.createElement('a');
    link.href = att.data;
    link.download = att.name || `invoice_${txDesc}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllAsZip = async () => {
    if (txWithAttachments.length === 0) return;
    setDownloading(true);
    try {
      const zip = new JSZip();

      txWithAttachments.forEach(tx => {
        const monthName = format(new Date(tx.date), 'MM_MMMM', { locale: enUS });
        const folder = zip.folder(monthName)!;
        (tx.attachments || []).forEach((raw: string) => {
          const att = parseAttachment(raw);
          if (!att || !att.data) return;
          const base64 = att.data.includes(',') ? att.data.split(',')[1] : att.data;
          const date = format(new Date(tx.date), 'yyyy-MM-dd');
          const safeName = `${date}_${(tx.description || 'invoice').replace(/[^a-zA-Z0-9\u0590-\u05FF]/g, '_')}_${att.name}`;
          folder.file(safeName, base64, { base64: true });
        });
      });

      const blob = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `SmartBudget_Invoices_${selectedYear}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: t('הורדה הצליחה', 'Download complete', 'Загрузка завершена'),
        description: t(
          `${totalAttachments} קבצים הורדו בהצלחה`,
          `${totalAttachments} files downloaded`,
          `${totalAttachments} файлов загружено`
        )
      });
    } catch (err) {
      toast({
        variant: 'destructive',
        title: t('שגיאה', 'Error', 'Ошибка'),
        description: t('לא הצלחנו ליצור את הקובץ', 'Could not create the zip file', 'Не удалось создать архив')
      });
    } finally {
      setDownloading(false);
    }
  };

  const years = [2023, 2024, 2025, 2026];

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Receipt className="w-6 h-6 text-primary" />
            {t('חשבוניות', 'Invoices', 'Счета')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {t(
              'כל הקבצים המצורפים לעסקאות - מרוכזים לשליחה לרואה חשבון',
              'All attached files from transactions - organized for your accountant',
              'Все прикреплённые файлы для отправки бухгалтеру'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-900">
              {years.map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            onClick={downloadAllAsZip}
            disabled={totalAttachments === 0 || downloading}
            data-testid="button-download-all-invoices"
          >
            <Download className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
            {downloading
              ? t('מוריד...', 'Downloading...', 'Загрузка...')
              : t(`הורד הכל (${totalAttachments})`, `Download All (${totalAttachments})`, `Скачать все (${totalAttachments})`)}
          </Button>
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-32 w-full" />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && totalAttachments === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <PackageOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">
              {t(
                `אין חשבוניות מצורפות לשנת ${selectedYear}`,
                `No invoices attached for ${selectedYear}`,
                `Нет прикреплённых счетов за ${selectedYear}`
              )}
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              {t(
                'כדי לצרף חשבונית - הוסיפי עסקה וצרפי קובץ',
                'To attach an invoice - add a transaction and attach a file',
                'Чтобы прикрепить счёт - добавьте транзакцию и прикрепите файл'
              )}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Grouped by month */}
      {!isLoading && Object.keys(byMonth).sort((a, b) => Number(a) - Number(b)).map(monthKey => {
        const month = Number(monthKey);
        const txs = byMonth[month];
        const monthName = format(new Date(Number(selectedYear), month, 1), 'MMMM yyyy', { locale });

        return (
          <Card key={month}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                {monthName}
                <span className="text-sm font-normal text-muted-foreground">
                  ({txs.reduce((s, tx) => s + (tx.attachments?.length || 0), 0)} {t('קבצים', 'files', 'файлов')})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {txs.map(tx => (
                <div key={tx.id} className="border border-border rounded-md p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div>
                      <p className="font-medium text-sm">{tx.description || t('ללא תיאור', 'No description', 'Без описания')}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(tx.date), 'dd/MM/yyyy')} · {tx.category} ·{' '}
                        <span className={tx.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                          {tx.type === 'income' ? '+' : '-'}{tx.amount}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(tx.attachments || []).map((raw: string, idx: number) => {
                      const att = parseAttachment(raw);
                      if (!att) return null;
                      const isImage = att.type?.startsWith('image/');
                      return (
                        <div key={idx} className="flex items-center gap-2 bg-muted rounded-md px-3 py-2 text-sm">
                          {isImage
                            ? <FileImage className="w-4 h-4 text-blue-500 shrink-0" />
                            : <FileText className="w-4 h-4 text-orange-500 shrink-0" />}
                          <span className="truncate max-w-[150px]">{att.name}</span>
                          <Button
                            size="icon"
                            variant="ghost"
                            className="h-6 w-6"
                            onClick={() => downloadSingle(raw, tx.description || 'invoice')}
                          >
                            <Download className="w-3 h-3" />
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
