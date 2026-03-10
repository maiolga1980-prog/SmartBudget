import { useState, useEffect } from "react";
import { useTransactions } from "@/hooks/use-financial-data";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { apiRequest } from "@/lib/queryClient";
import {
  Download, FileImage, FileText, PackageOpen,
  Calendar, Receipt, Briefcase, Building2,
  CheckCircle2, Circle, AlertCircle, ChevronDown, ChevronUp, Mail, Send, Loader2
} from "lucide-react";
import { format } from "date-fns";
import { he, enUS, ru } from "date-fns/locale";
import { useTranslation } from "react-i18next";
import JSZip from "jszip";

type EmploymentType = 'employee' | 'self_employed' | null;

interface AttachmentData {
  name: string;
  type: string;
  data: string;
  size: number;
}

interface DocItem {
  id: string;
  label: string;
  freq: string;
  tip: string;
}

export default function Invoices() {
  const { i18n } = useTranslation();
  const { toast } = useToast();
  const { data: transactions, isLoading } = useTransactions();
  const [selectedYear, setSelectedYear] = useState<string>(new Date().getFullYear().toString());
  const [downloading, setDownloading] = useState(false);
  const [employmentType, setEmploymentType] = useState<EmploymentType>(null);
  const [showChecklist, setShowChecklist] = useState(true);
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(new Set());
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [emailAddress, setEmailAddress] = useState('');
  const [sendingEmail, setSendingEmail] = useState(false);

  const { data: currentUser } = useQuery<any>({ queryKey: ['/api/user'] });

  const isHe = i18n.language === 'he';
  const isRu = i18n.language === 'ru';
  const tr = (he: string, en: string, ruStr: string) => isHe ? he : isRu ? ruStr : en;
  const locale = isHe ? he : isRu ? ru : enUS;

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('smartbudget_employment_type') as EmploymentType;
    if (saved) setEmploymentType(saved);
    const savedChecked = localStorage.getItem('smartbudget_checked_docs');
    if (savedChecked) setCheckedDocs(new Set(JSON.parse(savedChecked)));
  }, []);

  const saveEmploymentType = (type: EmploymentType) => {
    setEmploymentType(type);
    if (type) localStorage.setItem('smartbudget_employment_type', type);
  };

  const toggleDoc = (id: string) => {
    setCheckedDocs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      localStorage.setItem('smartbudget_checked_docs', JSON.stringify([...next]));
      return next;
    });
  };

  // Document checklist by employment type
  const employeeDocs: DocItem[] = [
    {
      id: 'payslip',
      label: tr('תלוש שכר חודשי', 'Monthly Pay Slip', 'Ежемесячный расчетный листок'),
      freq: tr('כל חודש', 'Monthly', 'Ежемесячно'),
      tip: tr('קבלי מהמעסיק ועלי לאפליקציה', 'Get from employer and upload', 'Получите от работодателя и загрузите'),
    },
    {
      id: 'form106',
      label: tr('טופס 106 (שנתי)', 'Form 106 (Annual)', 'Форма 106 (Годовая)'),
      freq: tr('פעם בשנה', 'Annual', 'Ежегодно'),
      tip: tr('מונפק ע"י המעסיק בסוף שנה', 'Issued by employer at year end', 'Выдается работодателем в конце года'),
    },
    {
      id: 'bituach',
      label: tr('אישור ביטוח לאומי', 'National Insurance Certificate', 'Справка о соц. страховании'),
      freq: tr('פעם בשנה', 'Annual', 'Ежегодно'),
      tip: tr('מהאתר של ביטוח לאומי', 'From National Insurance website', 'С сайта национального страхования'),
    },
    {
      id: 'pension',
      label: tr('דוח קרן פנסיה', 'Pension Fund Report', 'Отчет пенсионного фонда'),
      freq: tr('פעם בשנה', 'Annual', 'Ежегодно'),
      tip: tr('מקרן הפנסיה שלך', 'From your pension fund', 'От вашего пенсионного фонда'),
    },
    {
      id: 'tax_return_emp',
      label: tr('החזר מס (אם רלוונטי)', 'Tax Return (if applicable)', 'Налоговый возврат (при необходимости)'),
      freq: tr('פעם בשנה', 'Annual', 'Ежегодно'),
      tip: tr('אם שילמת מס עודף', 'If you overpaid taxes', 'Если переплатили налог'),
    },
  ];

  const selfEmployedDocs: DocItem[] = [
    {
      id: 'sales_invoices',
      label: tr('חשבוניות מס ממכירות/שירותים', 'Tax Invoices from Sales/Services', 'Налоговые счета с продаж'),
      freq: tr('שוטף', 'Ongoing', 'Постоянно'),
      tip: tr('כל חשבונית שהוצאת ללקוח', 'Every invoice you issued to a client', 'Каждый счет, выставленный клиенту'),
    },
    {
      id: 'expense_receipts',
      label: tr('קבלות הוצאות עסקיות', 'Business Expense Receipts', 'Квитанции деловых расходов'),
      freq: tr('שוטף', 'Ongoing', 'Постоянно'),
      tip: tr('ציוד, שכירות, תחבורה, תוכנות...', 'Equipment, rent, transport, software...', 'Оборудование, аренда, транспорт...'),
    },
    {
      id: 'vat_report',
      label: tr('דוח מע"מ', 'VAT Report', 'Отчет НДС'),
      freq: tr('דו-חודשי', 'Bi-monthly', 'Раз в два месяца'),
      tip: tr('הגשה לרשות המסים כל חודשיים', 'Submit to tax authority every 2 months', 'Подача в налоговую каждые 2 месяца'),
    },
    {
      id: 'advance_tax',
      label: tr('מקדמות מס הכנסה', 'Income Tax Advances', 'Авансы подоходного налога'),
      freq: tr('חודשי', 'Monthly', 'Ежемесячно'),
      tip: tr('תשלום חודשי לרשות המסים', 'Monthly payment to tax authority', 'Ежемесячный платеж в налоговую'),
    },
    {
      id: 'bituach_le',
      label: tr('תשלום ביטוח לאומי', 'National Insurance Payment', 'Взносы соц. страхования'),
      freq: tr('חודשי', 'Monthly', 'Ежемесячно'),
      tip: tr('עצמאים משלמים ישירות לביטוח לאומי', 'Self-employed pay directly to NI', 'Самозанятые платят напрямую'),
    },
    {
      id: 'annual_report',
      label: tr('דוח שנתי למס הכנסה', 'Annual Tax Report', 'Годовой налоговый отчет'),
      freq: tr('פעם בשנה', 'Annual', 'Ежегодно'),
      tip: tr('הגשה עד 30 באפריל', 'Submit by April 30', 'Подача до 30 апреля'),
    },
  ];

  const currentDocs = employmentType === 'employee' ? employeeDocs
    : employmentType === 'self_employed' ? selfEmployedDocs : [];

  const checkedCount = currentDocs.filter(d => checkedDocs.has(d.id)).length;

  // Transactions with attachments
  const txWithAttachments = (transactions || []).filter(tx => {
    if (!tx.attachments || tx.attachments.length === 0) return false;
    return new Date(tx.date).getUTCFullYear().toString() === selectedYear;
  });

  const byMonth: Record<number, typeof txWithAttachments> = {};
  txWithAttachments.forEach(tx => {
    const month = new Date(tx.date).getUTCMonth();
    if (!byMonth[month]) byMonth[month] = [];
    byMonth[month].push(tx);
  });

  const totalAttachments = txWithAttachments.reduce((s, tx) => s + (tx.attachments?.length || 0), 0);

  const parseAttachment = (raw: string): AttachmentData | null => {
    try { return typeof raw === 'string' ? JSON.parse(raw) : raw; }
    catch { return null; }
  };

  const downloadSingle = (raw: string, desc: string) => {
    const att = parseAttachment(raw);
    if (!att) return;
    const link = document.createElement('a');
    link.href = att.data;
    link.download = att.name || `invoice_${desc}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAllAsZip = async () => {
    if (!txWithAttachments.length) return;
    setDownloading(true);
    try {
      const zip = new JSZip();
      txWithAttachments.forEach(tx => {
        const folder = zip.folder(format(new Date(tx.date), 'MM_MMMM', { locale: enUS }))!;
        (tx.attachments || []).forEach((raw: string) => {
          const att = parseAttachment(raw);
          if (!att?.data) return;
          const base64 = att.data.includes(',') ? att.data.split(',')[1] : att.data;
          const date = format(new Date(tx.date), 'yyyy-MM-dd');
          const name = `${date}_${(tx.description || 'invoice').replace(/[^a-zA-Z0-9\u0590-\u05FF]/g, '_')}_${att.name}`;
          folder.file(name, base64, { base64: true });
        });
      });
      const blob = await zip.generateAsync({ type: 'blob' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `SmartBudget_Invoices_${selectedYear}.zip`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast({ title: tr('הורדה הצליחה', 'Download complete', 'Загрузка завершена') });
    } catch {
      toast({ variant: 'destructive', title: tr('שגיאה', 'Error', 'Ошибка') });
    } finally {
      setDownloading(false);
    }
  };

  const openEmailDialog = () => {
    setEmailAddress(currentUser?.email || '');
    setShowEmailDialog(true);
  };

  const sendInvoicesByEmail = async () => {
    if (!emailAddress.trim()) {
      toast({ variant: 'destructive', title: tr('נא להזין כתובת מייל', 'Please enter an email address', 'Введите email') });
      return;
    }
    setSendingEmail(true);
    try {
      const response = await apiRequest('POST', '/api/invoices/send-email', {
        year: selectedYear,
        toEmail: emailAddress.trim(),
      });
      const data = await response.json();
      setShowEmailDialog(false);
      toast({
        title: tr('המייל נשלח!', 'Email sent!', 'Email отправлен!'),
        description: tr(
          `${data.count} עסקאות עם קבצים נשלחו אל ${emailAddress}`,
          `${data.count} transactions with files sent to ${emailAddress}`,
          `${data.count} транзакций отправлены на ${emailAddress}`
        ),
      });
    } catch (err: any) {
      toast({
        variant: 'destructive',
        title: tr('שגיאה בשליחה', 'Send failed', 'Ошибка отправки'),
        description: err.message || tr('נסה שוב', 'Please try again', 'Попробуйте снова'),
      });
    } finally {
      setSendingEmail(false);
    }
  };

  return (
    <div className="p-4 sm:p-6 space-y-6 max-w-4xl mx-auto">

      {/* Employment type prompt */}
      {!employmentType && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-6">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle className="w-5 h-5 text-primary" />
              <p className="font-semibold text-primary">
                {tr('כדי לקבל הנחיות מותאמות - בחרי סוג העסקה שלך:', 'Select your employment type for personalized guidance:', 'Выберите тип занятости для персональных рекомендаций:')}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={() => saveEmploymentType('employee')}
                className="flex-1 flex items-center gap-3 p-4 rounded-lg border-2 border-border hover-elevate transition-all"
              >
                <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/30">
                  <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-start">
                  <p className="font-bold">{tr('שכיר/ה', 'Employee', 'Сотрудник')}</p>
                  <p className="text-sm text-muted-foreground">{tr('עובד/ת אצל מעסיק', 'Working for an employer', 'Работаю на работодателя')}</p>
                </div>
              </button>
              <button
                onClick={() => saveEmploymentType('self_employed')}
                className="flex-1 flex items-center gap-3 p-4 rounded-lg border-2 border-border hover-elevate transition-all"
              >
                <div className="p-2 rounded-full bg-orange-100 dark:bg-orange-900/30">
                  <Briefcase className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                </div>
                <div className="text-start">
                  <p className="font-bold">{tr('עצמאי/ת', 'Self-Employed', 'Самозанятый')}</p>
                  <p className="text-sm text-muted-foreground">{tr('עסק עצמאי / פרילנסר', 'Business owner / Freelancer', 'Бизнес / Фрилансер')}</p>
                </div>
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tax document checklist */}
      {employmentType && (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <CardTitle className="text-base flex items-center gap-2">
                {employmentType === 'employee'
                  ? <Building2 className="w-5 h-5 text-blue-500" />
                  : <Briefcase className="w-5 h-5 text-orange-500" />}
                {employmentType === 'employee'
                  ? tr('רשימת מסמכים - שכיר/ה', 'Documents Checklist - Employee', 'Список документов - Сотрудник')
                  : tr('רשימת מסמכים - עצמאי/ת', 'Documents Checklist - Self-Employed', 'Список документов - Самозанятый')}
                <span className="text-sm font-normal text-muted-foreground">
                  ({checkedCount}/{currentDocs.length})
                </span>
              </CardTitle>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => saveEmploymentType(null)}
                  className="text-xs text-muted-foreground hover:text-foreground underline"
                >
                  {tr('שנה סוג', 'Change type', 'Изменить тип')}
                </button>
                <Button size="icon" variant="ghost" onClick={() => setShowChecklist(p => !p)}>
                  {showChecklist ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </Button>
              </div>
            </div>
          </CardHeader>
          {showChecklist && (
            <CardContent className="space-y-2">
              {currentDocs.map(doc => (
                <button
                  key={doc.id}
                  onClick={() => toggleDoc(doc.id)}
                  className="w-full flex items-start gap-3 p-3 rounded-lg hover-elevate transition-colors text-start"
                >
                  {checkedDocs.has(doc.id)
                    ? <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    : <Circle className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`font-medium text-sm ${checkedDocs.has(doc.id) ? 'line-through text-muted-foreground' : ''}`}>
                        {doc.label}
                      </span>
                      <span className="text-xs bg-muted px-2 py-0.5 rounded-full text-muted-foreground">{doc.freq}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{doc.tip}</p>
                  </div>
                </button>
              ))}
              {checkedCount === currentDocs.length && currentDocs.length > 0 && (
                <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg text-green-700 dark:text-green-400 text-sm font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  {tr('כל המסמכים הועלו!', 'All documents uploaded!', 'Все документы загружены!')}
                </div>
              )}
            </CardContent>
          )}
        </Card>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Receipt className="w-6 h-6 text-primary" />
            {tr('חשבוניות מועלות', 'Uploaded Invoices', 'Загруженные счета')}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {tr('קבצים מצורפים לעסקאות - מרוכזים לשליחה לרואה חשבון', 'Files attached to transactions - for your accountant', 'Файлы прикреплённые к транзакциям')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-gray-900">
              {[2023, 2024, 2025, 2026].map(y => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button onClick={downloadAllAsZip} disabled={totalAttachments === 0 || downloading} variant="outline" data-testid="button-download-all-invoices">
            <Download className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
            {downloading
              ? tr('מוריד...', 'Downloading...', 'Загрузка...')
              : tr(`הורד הכל (${totalAttachments})`, `Download All (${totalAttachments})`, `Скачать все (${totalAttachments})`)}
          </Button>
          <Button onClick={openEmailDialog} disabled={totalAttachments === 0} data-testid="button-email-invoices">
            <Mail className="w-4 h-4 ltr:mr-2 rtl:ml-2" />
            {tr('שלח למייל', 'Send by Email', 'Отправить на email')}
          </Button>
        </div>
      </div>

      {/* Email dialog */}
      <Dialog open={showEmailDialog} onOpenChange={setShowEmailDialog}>
        <DialogContent className="bg-white dark:bg-gray-900 sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              {tr('שלח חשבוניות למייל', 'Send Invoices by Email', 'Отправить счета на email')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              {tr(
                `כל החשבוניות מצורפות של שנת ${selectedYear} יישלחו כקובץ ZIP למייל`,
                `All ${selectedYear} invoice attachments will be sent as a ZIP file`,
                `Все вложения счетов за ${selectedYear} будут отправлены в ZIP-файле`
              )}
            </p>
            <div className="space-y-2">
              <Label htmlFor="email-input">
                {tr('כתובת מייל', 'Email address', 'Email адрес')}
              </Label>
              <Input
                id="email-input"
                type="email"
                value={emailAddress}
                onChange={e => setEmailAddress(e.target.value)}
                placeholder="example@email.com"
                onKeyDown={e => e.key === 'Enter' && sendInvoicesByEmail()}
                data-testid="input-invoice-email"
              />
            </div>
          </div>
          <DialogFooter className="flex gap-2">
            <Button variant="ghost" onClick={() => setShowEmailDialog(false)} disabled={sendingEmail}>
              {tr('ביטול', 'Cancel', 'Отмена')}
            </Button>
            <Button onClick={sendInvoicesByEmail} disabled={sendingEmail || !emailAddress.trim()} data-testid="button-send-invoice-email">
              {sendingEmail
                ? <><Loader2 className="w-4 h-4 ltr:mr-2 rtl:ml-2 animate-spin" />{tr('שולח...', 'Sending...', 'Отправка...')}</>
                : <><Send className="w-4 h-4 ltr:mr-2 rtl:ml-2" />{tr('שלח', 'Send', 'Отправить')}</>}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isLoading && <div className="space-y-3">{[1,2,3].map(i=><Skeleton key={i} className="h-28 w-full"/>)}</div>}

      {!isLoading && totalAttachments === 0 && (
        <Card>
          <CardContent className="py-16 text-center">
            <PackageOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">{tr(`אין קבצים מצורפים לשנת ${selectedYear}`, `No files attached for ${selectedYear}`, `Нет файлов за ${selectedYear}`)}</p>
            <p className="text-sm text-muted-foreground mt-2">{tr('כדי לצרף חשבונית - הוסיפי עסקה וצרפי קובץ', 'Add a transaction and attach a file', 'Добавьте транзакцию и прикрепите файл')}</p>
          </CardContent>
        </Card>
      )}

      {!isLoading && Object.keys(byMonth).sort((a,b)=>Number(a)-Number(b)).map(monthKey => {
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
                  ({txs.reduce((s,tx)=>s+(tx.attachments?.length||0),0)} {tr('קבצים','files','файлов')})
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {txs.map(tx => (
                <div key={tx.id} className="border border-border rounded-md p-3 space-y-2">
                  <p className="font-medium text-sm">{tx.description || tr('ללא תיאור','No description','Без описания')}</p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(tx.date), 'dd/MM/yyyy')} · {tx.category} ·{' '}
                    <span className={tx.type === 'income' ? 'text-green-600' : 'text-red-600'}>
                      {tx.type === 'income' ? '+' : '-'}{tx.amount}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {(tx.attachments || []).map((raw: string, idx: number) => {
                      const att = parseAttachment(raw);
                      if (!att) return null;
                      return (
                        <div key={idx} className="flex items-center gap-2 bg-muted rounded-md px-3 py-2 text-sm">
                          {att.type?.startsWith('image/')
                            ? <FileImage className="w-4 h-4 text-blue-500 shrink-0" />
                            : <FileText className="w-4 h-4 text-orange-500 shrink-0" />}
                          <span className="truncate max-w-[150px]">{att.name}</span>
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => downloadSingle(raw, tx.description || 'invoice')}>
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
