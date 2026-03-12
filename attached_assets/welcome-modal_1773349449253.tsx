import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, Baby, Home, TrendingDown, HelpCircle, ArrowRight } from "lucide-react";

interface WelcomeModalProps {
  username: string;
  onComplete: (data: { displayName: string; mainExpense: string; goal: string }) => void;
}

const MAIN_EXPENSES = [
  { key: "kindergarten", icon: Baby },
  { key: "mortgage",     icon: Home },
  { key: "rent",         icon: Home },
  { key: "other",        icon: HelpCircle },
];

const GOALS = [
  { key: "understand_money", icon: TrendingDown },
  { key: "save_more",        icon: Sparkles },
  { key: "reduce_expenses",  icon: TrendingDown },
];

export function WelcomeModal({ username, onComplete }: WelcomeModalProps) {
  const { t, i18n } = useTranslation();
  const isHe = i18n.language === "he";
  const isRu = i18n.language === "ru";

  const [step, setStep]           = useState(1);
  const [displayName, setDisplayName] = useState(username || "");
  const [mainExpense, setMainExpense] = useState("");
  const [goal, setGoal]           = useState("");

  const tr = (he: string, ru: string, en: string) => (isHe ? he : isRu ? ru : en);

  const expenseLabel = (key: string) => ({
    kindergarten: tr("גן וחינוך", "Детский сад", "Kindergarten & Education"),
    mortgage:     tr("משכנתה",    "Ипотека",      "Mortgage"),
    rent:         tr("שכירות",    "Аренда",       "Rent"),
    other:        tr("אחר",       "Другое",       "Other"),
  }[key] ?? key);

  const goalLabel = (key: string) => ({
    understand_money: tr("להבין לאן הולך הכסף", "Понять, куда уходят деньги", "Understand where money goes"),
    save_more:        tr("לחסוך יותר כל חודש",  "Экономить больше каждый месяц", "Save more each month"),
    reduce_expenses:  tr("לצמצם הוצאות",        "Сократить расходы",            "Reduce expenses"),
  }[key] ?? key);

  const handleDone = () => {
    onComplete({ displayName: displayName.trim() || username, mainExpense, goal });
  };

  // ── Overlay ──────────────────────────────────────────────────────────────
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      dir={isHe ? "rtl" : "ltr"}
    >
      <div className="bg-background border border-border rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">

        {/* Progress bar */}
        <div className="h-1 bg-muted">
          <div
            className="h-1 bg-primary transition-all duration-500"
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>

        <div className="p-6 sm:p-8">

          {/* ── STEP 1 — Name ── */}
          {step === 1 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Sparkles className="w-7 h-7 text-primary" />
                </div>
                <h2 className="text-2xl font-bold">
                  {tr(`ברוך הבא ל-SmartBudget! 👋`, `Добро пожаловать в SmartBudget! 👋`, `Welcome to SmartBudget! 👋`)}
                </h2>
                <p className="text-muted-foreground text-sm">
                  {tr(
                    "בוא נגדיר את החשבון שלך תוך 2 דקות",
                    "Давайте настроим ваш аккаунт за 2 минуты",
                    "Let's set up your account in 2 minutes"
                  )}
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayName" className="text-sm font-medium">
                  {tr("איך לקרוא לך?", "Как вас называть?", "What should we call you?")}
                </Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={e => setDisplayName(e.target.value)}
                  placeholder={tr("שם פרטי", "Имя", "First name")}
                  className="text-base"
                  autoFocus
                  onKeyDown={e => e.key === "Enter" && setStep(2)}
                />
                <p className="text-xs text-muted-foreground">
                  {tr(
                    "זה יופיע בדשבורד שלך",
                    "Это появится на вашем дашборде",
                    "This will appear on your dashboard"
                  )}
                </p>
              </div>

              <Button
                className="w-full gap-2"
                onClick={() => setStep(2)}
                disabled={!displayName.trim()}
              >
                {tr("המשך", "Продолжить", "Continue")}
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )}

          {/* ── STEP 2 — Main expense ── */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {tr("שלב 2 מתוך 3", "Шаг 2 из 3", "Step 2 of 3")}
                </p>
                <h2 className="text-xl font-bold">
                  {tr(
                    `${displayName}, מה ההוצאה הגדולה שלך?`,
                    `${displayName}, какой ваш главный расход?`,
                    `${displayName}, what's your biggest expense?`
                  )}
                </h2>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {MAIN_EXPENSES.map(({ key, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => { setMainExpense(key); setTimeout(() => setStep(3), 200); }}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-sm font-medium
                      ${mainExpense === key
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50 hover:bg-muted/50 text-foreground"
                      }`}
                  >
                    <Icon className="w-6 h-6" />
                    {expenseLabel(key)}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(1)}
                className="text-xs text-muted-foreground hover:text-foreground w-full text-center"
              >
                {tr("← חזור", "← Назад", "← Back")}
              </button>
            </div>
          )}

          {/* ── STEP 3 — Goal ── */}
          {step === 3 && (
            <div className="space-y-6">
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  {tr("שלב 3 מתוך 3 — כמעט שם!", "Шаг 3 из 3 — почти готово!", "Step 3 of 3 — almost there!")}
                </p>
                <h2 className="text-xl font-bold">
                  {tr("מה המטרה העיקרית שלך?", "Какова ваша главная цель?", "What's your main goal?")}
                </h2>
              </div>

              <div className="space-y-3">
                {GOALS.map(({ key }) => (
                  <button
                    key={key}
                    onClick={() => { setGoal(key); setTimeout(handleDone, 300); }}
                    className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all text-sm font-medium text-start
                      ${goal === key
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:border-primary/50 hover:bg-muted/50 text-foreground"
                      }`}
                  >
                    <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4 text-primary" />
                    </div>
                    {goalLabel(key)}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                className="text-xs text-muted-foreground hover:text-foreground w-full text-center"
              >
                {tr("← חזור", "← Назад", "← Back")}
              </button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
