import { useTranslation } from "react-i18next";
import { useTransactions } from "@/hooks/use-financial-data";
import { useSavingsGoals } from "@/hooks/use-financial-data";
import { useGoals } from "@/hooks/use-financial-data";
import { useInvestments } from "@/hooks/use-financial-data";

export function useExpertContact() {
  const { i18n, t } = useTranslation();
  const { data: transactions } = useTransactions();
  const { data: savingsGoals } = useSavingsGoals();
  const { data: goals } = useGoals();
  const { data: investments } = useInvestments();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('he-IL', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const generateContactMessage = () => {
    const currentLang = i18n.language;
    
    // Calculate financial overview
    const totalIncome = transactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
    const totalExpenses = transactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
    const netBalance = totalIncome - totalExpenses;
    
    const totalSavingsGoals = savingsGoals?.length || 0;
    const totalSavingsTarget = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.targetAmount), 0) || 0;
    const currentSavingsAmount = savingsGoals?.reduce((sum, goal) => sum + parseFloat(goal.currentAmount), 0) || 0;
    
    const totalGoals = goals?.length || 0;
    const totalGoalsTarget = goals?.reduce((sum, goal) => sum + parseFloat(goal.targetAmount), 0) || 0;
    const currentGoalsAmount = goals?.reduce((sum, goal) => sum + parseFloat(goal.currentAmount), 0) || 0;
    
    const totalInvestments = investments?.length || 0;
    const totalInvestmentValue = investments?.reduce((sum, inv) => sum + parseFloat(inv.currentAmount), 0) || 0;
    const totalInvestmentTarget = investments?.reduce((sum, inv) => sum + parseFloat(inv.targetAmount || '0'), 0) || 0;

    // Language-specific content
    const content = {
      he: {
        greeting: 'שלום!',
        intro: 'אני משתמש/ת באפליקציית SmartBudget ומעוניין/ת לקבל ליווי מקצועי פיננסי.',
        currentSituation: '📊 המצב הפיננסי הנוכחי שלי:',
        
        incomeExpenses: '💰 הכנסות והוצאות:',
        totalIncome: `סך הכנסות: ${formatCurrency(totalIncome)} ₪`,
        totalExpenses: `סך הוצאות: ${formatCurrency(totalExpenses)} ₪`,
        netBalance: `מאזן נקי: ${formatCurrency(netBalance)} ₪`,
        transactionCount: `מספר עסקאות: ${transactions?.length || 0}`,
        
        savingsSection: '🎯 יעדי חיסכון:',
        savingsCount: `מספר יעדי חיסכון: ${totalSavingsGoals}`,
        savingsTarget: `יעד חיסכון כולל: ${formatCurrency(totalSavingsTarget)} ₪`,
        savingsCurrent: `חיסכון נוכחי: ${formatCurrency(currentSavingsAmount)} ₪`,
        
        goalsSection: '🏆 מטרות פיננסיות:',
        goalsCount: `מספר מטרות: ${totalGoals}`,
        goalsTarget: `יעד מטרות כולל: ${formatCurrency(totalGoalsTarget)} ₪`,
        goalsCurrent: `הושגו עד כה: ${formatCurrency(currentGoalsAmount)} ₪`,
        
        investmentsSection: '📈 השקעות:',
        investmentsCount: `מספר השקעות: ${totalInvestments}`,
        investmentsValue: `ערך השקעות נוכחי: ${formatCurrency(totalInvestmentValue)} ₪`,
        investmentsTarget: `יעד השקעות: ${formatCurrency(totalInvestmentTarget)} ₪`,
        
        request: 'אשמח לקבל ליווי מקצועי לשיפור המצב הפיננסי שלי ולהגיע ליעדים.',
        meeting: 'אשמח לקבוע פגישה לליווי מקצועי 📅',
        thanks: 'תודה רבה!'
      },
      en: {
        greeting: 'Hello!',
        intro: 'I am using the SmartBudget app and would like to receive professional financial advice.',
        currentSituation: '📊 My current financial situation:',
        
        incomeExpenses: '💰 Income and Expenses:',
        totalIncome: `Total Income: ₪${formatCurrency(totalIncome)}`,
        totalExpenses: `Total Expenses: ₪${formatCurrency(totalExpenses)}`,
        netBalance: `Net Balance: ₪${formatCurrency(netBalance)}`,
        transactionCount: `Number of transactions: ${transactions?.length || 0}`,
        
        savingsSection: '🎯 Savings Goals:',
        savingsCount: `Number of savings goals: ${totalSavingsGoals}`,
        savingsTarget: `Total savings target: ₪${formatCurrency(totalSavingsTarget)}`,
        savingsCurrent: `Current savings: ₪${formatCurrency(currentSavingsAmount)}`,
        
        goalsSection: '🏆 Financial Goals:',
        goalsCount: `Number of goals: ${totalGoals}`,
        goalsTarget: `Total goals target: ₪${formatCurrency(totalGoalsTarget)}`,
        goalsCurrent: `Achieved so far: ₪${formatCurrency(currentGoalsAmount)}`,
        
        investmentsSection: '📈 Investments:',
        investmentsCount: `Number of investments: ${totalInvestments}`,
        investmentsValue: `Current investment value: ₪${formatCurrency(totalInvestmentValue)}`,
        investmentsTarget: `Investment target: ₪${formatCurrency(totalInvestmentTarget)}`,
        
        request: 'I would appreciate professional advice to improve my financial situation and achieve my goals.',
        meeting: 'I would like to schedule a consultation meeting 📅',
        thanks: 'Thank you!'
      },
      ru: {
        greeting: 'Здравствуйте!',
        intro: 'Я использую приложение SmartBudget и хотел бы получить профессиональную финансовую консультацию.',
        currentSituation: '📊 Моя текущая финансовая ситуация:',
        
        incomeExpenses: '💰 Доходы и расходы:',
        totalIncome: `Общий доход: ₪${formatCurrency(totalIncome)}`,
        totalExpenses: `Общие расходы: ₪${formatCurrency(totalExpenses)}`,
        netBalance: `Чистый баланс: ₪${formatCurrency(netBalance)}`,
        transactionCount: `Количество транзакций: ${transactions?.length || 0}`,
        
        savingsSection: '🎯 Цели сбережений:',
        savingsCount: `Количество целей сбережений: ${totalSavingsGoals}`,
        savingsTarget: `Общая цель сбережений: ₪${formatCurrency(totalSavingsTarget)}`,
        savingsCurrent: `Текущие сбережения: ₪${formatCurrency(currentSavingsAmount)}`,
        
        goalsSection: '🏆 Финансовые цели:',
        goalsCount: `Количество целей: ${totalGoals}`,
        goalsTarget: `Общая цель: ₪${formatCurrency(totalGoalsTarget)}`,
        goalsCurrent: `Достигнуто на данный момент: ₪${formatCurrency(currentGoalsAmount)}`,
        
        investmentsSection: '📈 Инвестиции:',
        investmentsCount: `Количество инвестиций: ${totalInvestments}`,
        investmentsValue: `Текущая стоимость инвестиций: ₪${formatCurrency(totalInvestmentValue)}`,
        investmentsTarget: `Цель инвестиций: ₪${formatCurrency(totalInvestmentTarget)}`,
        
        request: 'Буду благодарен за профессиональный совет по улучшению моей финансовой ситуации и достижению целей.',
        meeting: 'Буду рад назначить встречу для консультации 📅',
        thanks: 'Спасибо!'
      }
    };

    const lang = content[currentLang as keyof typeof content] || content.en;

    return `${lang.greeting}

${lang.intro}

${lang.currentSituation}

${lang.incomeExpenses}
• ${lang.totalIncome}
• ${lang.totalExpenses}
• ${lang.netBalance}
• ${lang.transactionCount}

${lang.savingsSection}
• ${lang.savingsCount}
• ${lang.savingsTarget}
• ${lang.savingsCurrent}

${lang.goalsSection}
• ${lang.goalsCount}
• ${lang.goalsTarget}
• ${lang.goalsCurrent}

${lang.investmentsSection}
• ${lang.investmentsCount}
• ${lang.investmentsValue}
• ${lang.investmentsTarget}

${lang.request}

${lang.meeting}

${lang.thanks}`;
  };

  const contactViaWhatsApp = () => {
    const message = generateContactMessage();
    const phoneNumber = "972528028352";
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const contactViaEmail = () => {
    const currentLang = i18n.language;
    const subject = currentLang === 'he' ? 'בקשה לליווי מקצועי פיננסי - SmartBudget' :
                   currentLang === 'ru' ? 'Запрос на финансовую консультацию - SmartBudget' :
                   'Financial Consultation Request - SmartBudget';
    
    const message = generateContactMessage();
    const emailUrl = `mailto:finolga10@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.open(emailUrl, '_blank');
  };

  return {
    contactViaWhatsApp,
    contactViaEmail,
    generateContactMessage
  };
}