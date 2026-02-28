import { useState } from "react";
import { useTranslation } from "react-i18next";
import { MessageSquarePlus, Bug, Lightbulb, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

type FeedbackType = "bug" | "suggestion";

export function FeedbackDialog() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<FeedbackType>("bug");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      await apiRequest("POST", "/api/feedback", { type, message });
      toast({ title: t("feedback.sent_title"), description: t("feedback.sent_desc") });
      setMessage("");
      setOpen(false);
    } catch {
      toast({ title: t("feedback.error_title"), description: t("feedback.error_desc"), variant: "destructive" });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 w-full px-2 py-2 rounded-md text-sm text-muted-foreground hover-elevate transition-colors"
        data-testid="button-feedback"
      >
        <MessageSquarePlus className="w-4 h-4 shrink-0" />
        <span>{t("feedback.button")}</span>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-white dark:bg-gray-900 max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <MessageSquarePlus className="w-5 h-5" />
              {t("feedback.title")}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="flex gap-2">
              <button
                onClick={() => setType("bug")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md border text-sm font-medium transition-colors ${
                  type === "bug"
                    ? "bg-red-50 border-red-300 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"
                    : "border-border text-muted-foreground hover-elevate"
                }`}
              >
                <Bug className="w-4 h-4" />
                {t("feedback.type_bug")}
              </button>
              <button
                onClick={() => setType("suggestion")}
                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md border text-sm font-medium transition-colors ${
                  type === "suggestion"
                    ? "bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-900/20 dark:border-blue-700 dark:text-blue-400"
                    : "border-border text-muted-foreground hover-elevate"
                }`}
              >
                <Lightbulb className="w-4 h-4" />
                {t("feedback.type_suggestion")}
              </button>
            </div>

            <Textarea
              placeholder={type === "bug" ? t("feedback.bug_placeholder") : t("feedback.suggestion_placeholder")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={5}
              className="resize-none"
            />

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                <X className="w-4 h-4 ltr:mr-1 rtl:ml-1" />
                {t("common.cancel")}
              </Button>
              <Button onClick={handleSend} disabled={!message.trim() || sending}>
                <Send className="w-4 h-4 ltr:mr-1 rtl:ml-1" />
                {sending ? t("feedback.sending") : t("feedback.send")}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
