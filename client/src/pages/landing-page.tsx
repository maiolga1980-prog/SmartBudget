import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LanguageSwitcher } from "@/components/language-switcher";
import {
  TrendingUp, Shield, Sparkles, Star, Check, ChevronDown, ChevronUp,
  BarChart3, Repeat, Target, Calculator, Wallet, FileText, ArrowRight,
  Clock, Zap, Users
} from "lucide-react";
import { PRICING } from "@/data/pricing";

// ── Mini savings calculator ───────────────────────────────────────────────────
function HeroCalculator({ isHe, isRu }: { isHe: boolean; isRu: boolean }) {
  const [monthly, setMonthly] = useState(500);
  const [years, setYears] = useState(10);
  const [rate, setRate] = useState(7);

  const total = Math.round(monthly * (((Math.pow(1 + rate / 100 / 12, years * 12) - 1) / (rate / 100 / 12))));
  const deposited = monthly * years * 12;
  const interest = total - deposited;

  const label = (he: string, ru: string, en: string) => (isHe ? he : isRu ? ru : en);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="text-xs text-muted-foreground font-medium block mb-1">
            {label('חיסכון/חודש', 'Сбережения/мес', 'Monthly savings')}
          </label>
          <div className="relative">
            <span className="absolute start-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">$</span>
            <input
              type="number"
              value={monthly}
              onChange={e => setMonthly(Number(e.target.value))}
              className="w-full border border-input rounded-md ps-7 pe-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              min={50}
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground font-medium block mb-1">
            {label('שנים', 'Лет', 'Years')}
          </label>
          <input
            type="number"
            value={years}
            onChange={e => setYears(Number(e.target.value))}
            className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            min={1} max={40}
          />
        </div>
        <div>
          <label className="text-xs text-muted-foreground font-medium block mb-1">
            {label('תשואה %', 'Доход %', 'Return %')}
          </label>
          <input
            type="number"
            value={rate}
            onChange={e => setRate(Number(e.target.value))}
            className="w-full border border-input rounded-md px-3 py-2 text-sm bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            min={1} max={30}
          />
        </div>
      </div>
      <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-center">
        <p className="text-xs text-muted-foreground mb-1">
          {label('תצבור בסוף התקופה', 'Накопите за период', 'You\'ll accumulate')}
        </p>
        <p className="text-3xl font-bold text-primary">${total.toLocaleString()}</p>
        <p className="text-xs text-muted-foreground mt-1">
          {label(`${deposited.toLocaleString()}$ הפקדות + ${interest.toLocaleString()}$ ריבית`,
            `Взносы: $${deposited.toLocaleString()} + Проценты: $${interest.toLocaleString()}`,
            `$${deposited.toLocaleString()} deposits + $${interest.toLocaleString()} interest`)}
        </p>
      </div>
    </div>
  );
}

// ── FAQ item ──────────────────────────────────────────────────────────────────
function FAQItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-4 text-start hover-elevate"
      >
        <span className="font-medium text-sm">{q}</span>
        {open ? <ChevronUp className="w-4 h-4 text-muted-foreground shrink-0" /> : <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />}
      </button>
      {open && (
        <div className="px-4 pb-4 text-sm text-muted-foreground leading-relaxed">{a}</div>
      )}
    </div>
  );
}

// ── Main Landing Page ─────────────────────────────────────────────────────────
export default function LandingPage() {
  const { i18n } = useTranslation();
  const lang = i18n.language as "he" | "ru" | "en";
  const isHe = lang === "he";
  const isRu = lang === "ru";
  const isRtl = isHe;

  const t = (he: string, ru: string, en: string) => (isHe ? he : isRu ? ru : en);

  useEffect(() => {
    document.documentElement.dir = isRtl ? "rtl" : "ltr";
  }, [isRtl]);

  const features = [
    { icon: BarChart3, title: t("ניתוח הוצאות", "Анализ расходов", "Expense Analysis"), desc: t("גרפים ומגמות חודשיות ושנתיות בזמן אמת", "Графики и тренды в реальном времени", "Real-time monthly & yearly charts"), iconBg: "bg-blue-100 dark:bg-blue-900/30", iconColor: "text-blue-600 dark:text-blue-400", cardBorder: "border-blue-100 dark:border-blue-900/40" },
    { icon: Target, title: t("יעדי חיסכון", "Цели накопления", "Savings Goals"), desc: t("הגדר יעדים ועקוב אחר ההתקדמות שלך", "Ставьте цели и следите за прогрессом", "Set goals and track your progress"), iconBg: "bg-green-100 dark:bg-green-900/30", iconColor: "text-green-600 dark:text-green-400", cardBorder: "border-green-100 dark:border-green-900/40" },
    { icon: Repeat, title: t("תשלומים חוזרים", "Регулярные платежи", "Recurring Payments"), desc: t("ניהול אוטומטי של הכנסות והוצאות קבועות", "Авто-управление постоянными расходами", "Auto-manage regular income & expenses"), iconBg: "bg-purple-100 dark:bg-purple-900/30", iconColor: "text-purple-600 dark:text-purple-400", cardBorder: "border-purple-100 dark:border-purple-900/40" },
    { icon: Calculator, title: t("מחשבון השקעות", "Инвестиционный калькулятор", "Investment Calculator"), desc: t("חשב תשואות עם ריבית דריבית", "Считайте доходность с compound interest", "Calculate compound interest returns"), iconBg: "bg-orange-100 dark:bg-orange-900/30", iconColor: "text-orange-600 dark:text-orange-400", cardBorder: "border-orange-100 dark:border-orange-900/40" },
    { icon: Wallet, title: t("ניהול מרובה מטבעות", "Мультивалютный учёт", "Multi-Currency"), desc: t("עבוד עם שקל, דולר ויורו", "Работайте с ILS, USD и EUR", "Work with ILS, USD and EUR"), iconBg: "bg-cyan-100 dark:bg-cyan-900/30", iconColor: "text-cyan-600 dark:text-cyan-400", cardBorder: "border-cyan-100 dark:border-cyan-900/40" },
    { icon: FileText, title: t("חשבוניות וייצוא", "Счета и экспорт", "Invoices & Export"), desc: t("ייצא CSV ושלח חשבוניות במייל", "Экспорт CSV и отправка счетов", "Export CSV and email invoices"), iconBg: "bg-rose-100 dark:bg-rose-900/30", iconColor: "text-rose-600 dark:text-rose-400", cardBorder: "border-rose-100 dark:border-rose-900/40" },
  ];

  const steps = [
    { num: "1", title: t("הירשם", "Зарегистрируйтесь", "Sign Up"), desc: t("30 שניות בלבד, ללא כרטיס אשראי", "30 секунд, без кредитной карты", "30 seconds, no credit card needed"), bg: "bg-blue-500", shadow: "shadow-blue-200 dark:shadow-blue-900/50" },
    { num: "2", title: t("הזן עסקאות", "Добавьте транзакции", "Add Transactions"), desc: t("הכנסות, הוצאות ויעדים בלחיצה אחת", "Доходы, расходы и цели в один клик", "Income, expenses and goals in one click"), bg: "bg-purple-500", shadow: "shadow-purple-200 dark:shadow-purple-900/50" },
    { num: "3", title: t("קבל תובנות", "Получите аналитику", "Get Insights"), desc: t("ראה לאן הכסף הולך ואיך לחסוך יותר", "Узнайте, куда уходят деньги", "See where money goes and save more"), bg: "bg-green-500", shadow: "shadow-green-200 dark:shadow-green-900/50" },
  ];

  const testimonials = [
    { name: t("דוד כ.", "Давид К.", "David K."), text: t('"חסכתי $500 בחודש הראשון! SmartBudget שינה לי את החיים"', '"Сэкономил $500 в первый месяц! SmartBudget изменил мою жизнь"', '"Saved $500 in the first month! SmartBudget changed my life"'), city: t("תל אביב", "Тель-Авив", "Tel Aviv") },
    { name: t("מיכל ר.", "Михаль Р.", "Michal R."), text: t('"סוף סוף אני שולטת בכסף שלי. הממשק בעברית זה בונוס ענק"', '"Наконец-то я контролирую деньги. Интерфейс на иврите — огромный плюс"', '"Finally in control of my money. Hebrew interface is a huge bonus"'), city: t("חיפה", "Хайфа", "Haifa") },
    { name: t("אנה מ.", "Анна М.", "Anna M."), text: t('"המחשבון עזר לי להבין שאפשר לצבור $200k עד גיל 65"', '"Калькулятор помог понять, что можно накопить $200k к 65 годам"', '"The calculator showed me I can accumulate $200k by age 65"'), city: t("ירושלים", "Иерусалим", "Jerusalem") },
  ];

  const faqs = [
    {
      q: t("האם ניתן להשתמש ב-SmartBudget בחינם?", "Можно ли пользоваться SmartBudget бесплатно?", "Can I use SmartBudget for free?"),
      a: t("כן! יש 7 ימי ניסיון חינם מלא ללא כרטיס אשראי. לאחר מכן תוכל לבחור מנוי.", "Да! 7 дней полного бесплатного пробного периода без кредитной карты. После этого выберите тарифный план.", "Yes! 7 days full free trial, no credit card required. After that choose a plan."),
    },
    {
      q: t("האם האפליקציה תומכת בעברית ורוסית?", "Поддерживает ли приложение иврит и русский?", "Does the app support Hebrew and Russian?"),
      a: t("כן, SmartBudget זמין בעברית (RTL), רוסית ואנגלית. ניתן לעבור בין שפות בלחיצה אחת.", "Да, SmartBudget доступен на иврите (RTL), русском и английском. Переключайтесь мгновенно.", "Yes, SmartBudget is available in Hebrew (RTL), Russian and English. Switch languages instantly."),
    },
    {
      q: t("האם המידע שלי מאובטח?", "Надёжно ли защищены мои данные?", "Is my data secure?"),
      a: t("כן. כל הנתונים מוצפנים ומאובטחים עם SSL. אנחנו לא מוכרים מידע למפרסמים.", "Да. Все данные зашифрованы и защищены SSL. Мы не продаём данные рекламодателям.", "Yes. All data is encrypted with SSL. We never sell your data to advertisers."),
    },
    {
      q: t("האם אוכל לבטל את המנוי בכל עת?", "Могу ли я отменить подписку в любое время?", "Can I cancel my subscription anytime?"),
      a: t("כן, ביטול בלחיצה אחת, ללא עלויות נסתרות. הגישה נשארת עד סוף תקופת המנוי.", "Да, отмена в один клик, без скрытых платежей. Доступ сохраняется до конца периода.", "Yes, cancel with one click, no hidden fees. Access remains until end of billing period."),
    },
    {
      q: t("מה ההבדל בין המנוי החודשי לשנתי?", "В чём разница между месячной и годовой подпиской?", "What's the difference between monthly and yearly?"),
      a: t(`המנוי השנתי עולה $${PRICING.YEARLY_PRICE}/שנה (חיסכון של $${PRICING.YEARLY_SAVINGS} לעומת חודשי) — ${PRICING.DISCOUNT_PERCENT}% הנחה!`, `Годовая подписка $${PRICING.YEARLY_PRICE}/год (экономия $${PRICING.YEARLY_SAVINGS} по сравнению с месячной) — скидка ${PRICING.DISCOUNT_PERCENT}%!`, `Yearly plan is $${PRICING.YEARLY_PRICE}/year (save $${PRICING.YEARLY_SAVINGS} vs monthly) — ${PRICING.DISCOUNT_PERCENT}% off!`),
    },
  ];

  const monthlyPrice = PRICING.MONTHLY_PRICE;
  const yearlyPrice = PRICING.YEARLY_PRICE;

  return (
    <div className="min-h-screen bg-background text-foreground" dir={isRtl ? "rtl" : "ltr"}>

      {/* ── HEADER ── */}
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur border-b border-border shadow-sm">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 h-16">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-primary" />
            <span className="font-bold text-lg">SmartBudget</span>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <Link href="/auth">
              <Button variant="outline" size="sm">
                {t("התחברות", "Войти", "Login")}
              </Button>
            </Link>
            <Link href="/auth">
              <Button size="sm" className="hidden sm:flex">
                {t("ניסיון חינם", "Попробовать", "Free Trial")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── 1. HERO ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-orange-50 via-background to-amber-50 dark:from-orange-950/30 dark:via-background dark:to-amber-950/20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            {/* Urgency badge */}
            <div className="inline-flex items-center gap-2 bg-orange-50 dark:bg-orange-900/20 border border-orange-300 dark:border-orange-700 rounded-full px-4 py-1.5">
              <Clock className="w-4 h-4 text-orange-600 dark:text-orange-400" />
              <span className="text-sm font-semibold text-orange-700 dark:text-orange-400">
                {t("ההצעה מסתיימת ב-48 שעות", "Предложение истекает через 48 часов", "Offer ends in 48 hours")}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight">
              {t(
                <>הפוך <span className="text-primary">$100 לחודש</span> ל-<span className="text-primary">$173,000</span></>,
                <>Превратите <span className="text-primary">$100/мес</span> в <span className="text-primary">$173,000</span></>,
                <>Turn <span className="text-primary">$100/month</span> into <span className="text-primary">$173,000</span></>
              )}
            </h1>

            <p className="text-lg text-muted-foreground">
              {t(
                "SmartBudget עוזר לך לנהל הכנסות, הוצאות ויעדים פיננסיים — בעברית, רוסית ואנגלית.",
                "SmartBudget помогает управлять доходами, расходами и финансовыми целями — на иврите, русском и английском.",
                "SmartBudget helps you manage income, expenses and financial goals — in Hebrew, Russian and English."
              )}
            </p>

            <div className="flex flex-wrap gap-3">
              <Link href="/auth">
                <Button size="lg" className="gap-2 text-base px-8">
                  {t("נסה חינם 7 ימים", "7 дней бесплатно", "Try Free 7 Days")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <a href="#pricing">
                <Button variant="outline" size="lg" className="text-base">
                  {t("מחירים", "Цены", "Pricing")}
                </Button>
              </a>
            </div>

            <p className="text-xs text-muted-foreground">
              {t("ללא כרטיס אשראי · ביטול בכל עת · מאובטח לחלוטין", "Без карты · Отмена в любой момент · Безопасно", "No credit card · Cancel anytime · Fully secure")}
            </p>
          </div>

          {/* Hero calculator */}
          <Card className="border-2 border-primary/20 shadow-xl">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-5 h-5 text-primary" />
                <h2 className="font-bold text-base">
                  {t("גלה כמה תצבור", "Узнайте, сколько накопите", "See how much you'll save")}
                </h2>
              </div>
              <HeroCalculator isHe={isHe} isRu={isRu} />
              <Link href="/auth">
                <Button className="w-full gap-2 mt-2">
                  {t("התחל לחסוך עכשיו", "Начать экономить", "Start saving now")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
      </section>

      {/* ── 2. SOCIAL PROOF ── */}
      <section className="bg-gradient-to-r from-slate-50 via-white to-slate-50 dark:from-slate-900/50 dark:via-background dark:to-slate-900/50 border-y border-border py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          {/* Stats row */}
          <div className="flex flex-wrap justify-center gap-6 mb-10">
            <div className="text-center bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl px-8 py-4">
              <p className="text-3xl font-extrabold text-green-600 dark:text-green-400">500+</p>
              <p className="text-sm text-muted-foreground">{t("משתמשים פעילים", "Активных пользователей", "Active users")}</p>
            </div>
            <div className="text-center bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl px-8 py-4">
              <p className="text-3xl font-extrabold text-yellow-600 dark:text-yellow-400">4.9</p>
              <div className="flex justify-center gap-0.5 my-0.5">
                {[1,2,3,4,5].map(i => <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />)}
              </div>
              <p className="text-sm text-muted-foreground">{t("דירוג ממוצע", "Средняя оценка", "Average rating")}</p>
            </div>
            <div className="text-center bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl px-8 py-4">
              <p className="text-3xl font-extrabold text-blue-600 dark:text-blue-400">$0</p>
              <p className="text-sm text-muted-foreground">{t("לניסיון 7 ימים", "За 7 дней пробного", "For 7-day trial")}</p>
            </div>
            <div className="text-center bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-xl px-8 py-4">
              <p className="text-3xl font-extrabold text-purple-600 dark:text-purple-400">3</p>
              <p className="text-sm text-muted-foreground">{t("שפות נתמכות", "Поддерживаемых языка", "Languages supported")}</p>
            </div>
          </div>

          {/* Testimonials */}
          <div className="grid sm:grid-cols-3 gap-4">
            {testimonials.map((item, i) => (
              <Card key={i} className="border border-border">
                <CardContent className="p-4 space-y-2">
                  <div className="flex gap-0.5">
                    {[1,2,3,4,5].map(j => <Star key={j} className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />)}
                  </div>
                  <p className="text-sm text-foreground leading-snug">{item.text}</p>
                  <p className="text-xs text-muted-foreground">{item.name} · {item.city}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. FEATURES ── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">
            {t("כל מה שצריך לניהול פיננסי חכם", "Всё для умного финансового управления", "Everything for smart financial management")}
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            {t("כלים מקצועיים שעד עכשיו היו רק לאנשי מקצוע — עכשיו לכולם", "Профессиональные инструменты, которые раньше были только для профи — теперь для всех", "Professional tools previously only for experts — now for everyone")}
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => (
            <Card key={i} className={`border ${f.cardBorder}`}>
              <CardContent className="p-5 space-y-2">
                <div className={`w-10 h-10 rounded-lg ${f.iconBg} flex items-center justify-center mb-3`}>
                  <f.icon className={`w-5 h-5 ${f.iconColor}`} />
                </div>
                <h3 className="font-semibold text-base">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* ── 4. HOW IT WORKS ── */}
      <section className="bg-muted/40 border-y border-border py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-3">
              {t("3 צעדים פשוטים להתחיל", "3 простых шага для начала", "3 simple steps to get started")}
            </h2>
          </div>
          <div className="grid sm:grid-cols-3 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="text-center space-y-3">
                <div className={`w-14 h-14 rounded-full ${s.bg} text-white font-bold text-xl flex items-center justify-center mx-auto shadow-lg ${s.shadow}`}>
                  {s.num}
                </div>
                <h3 className="font-semibold text-lg">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link href="/auth">
              <Button size="lg" className="gap-2 px-10">
                {t("התחל עכשיו", "Начать сейчас", "Get started now")}
                <Zap className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── 5. PRICING ── */}
      <section id="pricing" className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold mb-3">
            {t("מחירים פשוטים ושקופים", "Простые и прозрачные цены", "Simple, transparent pricing")}
          </h2>
          <p className="text-muted-foreground">
            {t("ניסיון חינם 7 ימים — ללא כרטיס אשראי", "7 дней бесплатно — без кредитной карты", "7-day free trial — no credit card")}
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">

          {/* 1. Free trial */}
          <Card className="border border-border">
            <CardContent className="p-6 space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {t("ניסיון", "Пробный", "Trial")}
              </p>
              <h3 className="font-bold text-xl">{t("חינם", "Бесплатно", "Free")}</h3>
              <div>
                <span className="text-4xl font-extrabold">$0</span>
                <span className="text-muted-foreground ms-1 text-sm">/ {t("7 ימים", "7 дней", "7 days")}</span>
              </div>
              <ul className="space-y-2">
                {[
                  t("עד 10 עסקאות", "До 10 транзакций", "Up to 10 transactions"),
                  t("2 יעדי חיסכון", "2 цели накопления", "2 savings goals"),
                  t("מחשבון השקעות", "Инвестиционный калькулятор", "Investment calculator"),
                  t("כל 3 השפות", "Все 3 языка", "All 3 languages"),
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/auth">
                <Button variant="outline" className="w-full">
                  {t("התחל בחינם", "Начать бесплатно", "Start for free")}
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* 2. Monthly */}
          <Card className="border border-border">
            <CardContent className="p-6 space-y-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {t("חודשי", "Ежемесячно", "Monthly")}
              </p>
              <h3 className="font-bold text-xl">{t("פרמיום", "Премиум", "Premium")}</h3>
              <div>
                <span className="text-4xl font-extrabold text-primary">${monthlyPrice}</span>
                <span className="text-muted-foreground ms-1 text-sm">/ {t("חודש", "мес", "mo")}</span>
              </div>
              <ul className="space-y-2">
                {[
                  t("עסקאות ללא הגבלה", "Неограниченные транзакции", "Unlimited transactions"),
                  t("יעדי חיסכון ללא הגבלה", "Неограниченные цели", "Unlimited savings goals"),
                  t("תשלומים חוזרים", "Регулярные платежи", "Recurring payments"),
                  t("חשבוניות וייצוא CSV", "Счета и экспорт CSV", "Invoices & CSV export"),
                  t("לוח Vision Board", "Доска Vision Board", "Vision Board"),
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/auth">
                <Button variant="outline" className="w-full gap-2">
                  {t("נסה 7 ימים חינם", "7 дней бесплатно", "Try 7 days free")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* 3. Yearly — most popular */}
          <Card className="border-2 border-primary shadow-xl relative">
            <div className="absolute -top-3 start-1/2 -translate-x-1/2 rtl:translate-x-1/2">
              <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap">
                {t("הכי משתלם", "Выгоднее всего", "Best Value")}
              </span>
            </div>
            <CardContent className="p-6 space-y-4">
              <p className="text-xs font-semibold text-primary uppercase tracking-wide">
                {t("שנתי", "Ежегодно", "Yearly")}
                <span className="ms-2 bg-primary/10 text-primary rounded px-1.5 py-0.5 text-xs">
                  -{PRICING.DISCOUNT_PERCENT}%
                </span>
              </p>
              <h3 className="font-bold text-xl">{t("פרמיום שנתי", "Годовой премиум", "Annual Premium")}</h3>
              <div>
                <span className="text-4xl font-extrabold text-primary">${yearlyPrice}</span>
                <span className="text-muted-foreground ms-1 text-sm">/ {t("שנה", "год", "year")}</span>
                <p className="text-xs text-muted-foreground mt-1">
                  ≈ ${(yearlyPrice / 12).toFixed(1)} / {t("חודש", "мес", "mo")} · {t(`חיסכון $${PRICING.YEARLY_SAVINGS}`, `Экономия $${PRICING.YEARLY_SAVINGS}`, `Save $${PRICING.YEARLY_SAVINGS}`)}
                </p>
              </div>
              <ul className="space-y-2">
                {[
                  t("עסקאות ללא הגבלה", "Неограниченные транзакции", "Unlimited transactions"),
                  t("יעדי חיסכון ללא הגבלה", "Неограниченные цели", "Unlimited savings goals"),
                  t("תשלומים חוזרים", "Регулярные платежи", "Recurring payments"),
                  t("חשבוניות וייצוא CSV", "Счета и экспорт CSV", "Invoices & CSV export"),
                  t("לוח Vision Board", "Доска Vision Board", "Vision Board"),
                  t("תמיכה מועדפת", "Приоритетная поддержка", "Priority support"),
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-sm">
                    <Check className="w-4 h-4 text-primary shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
              <Link href="/auth">
                <Button className="w-full gap-2">
                  {t("נסה 7 ימים חינם", "7 дней бесплатно", "Try 7 days free")}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

        </div>
      </section>

      {/* ── 6. FAQ ── */}
      <section className="bg-muted/40 border-y border-border py-16">
        <div className="max-w-2xl mx-auto px-4 sm:px-6">
          <h2 className="text-3xl font-bold text-center mb-8">
            {t("שאלות נפוצות", "Частые вопросы", "Frequently Asked Questions")}
          </h2>
          <div className="space-y-3">
            {faqs.map((f, i) => <FAQItem key={i} q={f.q} a={f.a} />)}
          </div>
        </div>
      </section>

      {/* ── 7. FINAL CTA ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary/5 via-orange-50 to-amber-50 dark:from-primary/10 dark:via-orange-950/20 dark:to-amber-950/10 border-t border-border">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_var(--tw-gradient-stops))] from-primary/15 via-transparent to-transparent pointer-events-none" />
      <div className="relative max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-1.5">
            <Users className="w-4 h-4 text-primary" />
            <span className="text-sm font-medium text-primary">
              {t("500+ משתמשים כבר חוסכים יותר", "500+ пользователей уже экономят больше", "500+ users already saving more")}
            </span>
          </div>
          <h2 className="text-4xl font-extrabold">
            {t("התחל עכשיו — חינם!", "Начните сейчас — бесплатно!", "Get started now — free!")}
          </h2>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            {t(
              "7 ימי ניסיון מלא. ללא כרטיס אשראי. ביטול בכל עת. מה יש להפסיד?",
              "7 дней полного доступа. Без карты. Отмена в любой момент. Что вы теряете?",
              "7 days full access. No credit card. Cancel anytime. What do you have to lose?"
            )}
          </p>
          <Link href="/auth">
            <Button size="lg" className="gap-2 px-12 text-lg">
              {t("נסה חינם 7 ימים", "7 дней бесплатно", "Try Free for 7 Days")}
              <ArrowRight className="w-5 h-5" />
            </Button>
          </Link>
          <p className="text-xs text-muted-foreground">
            {t("ללא כרטיס אשראי · ביטול בכל עת · מאובטח עם SSL", "Без карты · Отмена в любой момент · SSL защита", "No credit card · Cancel anytime · SSL secured")}
          </p>
        </div>
      </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-border py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <span className="font-semibold">SmartBudget</span>
            <span className="text-xs text-muted-foreground">© 2025</span>
          </div>
          <div className="flex items-center gap-4">
            <Shield className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground">
              {t("מאובטח · פרטיות מלאה", "Защищено · Полная конфиденциальность", "Secure · Full privacy")}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-primary" />
            <span className="text-xs text-muted-foreground">
              {t("עברית | English | Русский", "עברית | English | Русский", "עברית | English | Русский")}
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}
