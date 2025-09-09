import i18next from "i18next";
import { initReactI18next } from "react-i18next";

const he = {
  "app_title": "SmartBudget",
  "tabs": {
    "dashboard": "דשבורד",
    "income_expenses": "הכנסות והוצאות",
    "savings": "חסכונות",
    "goals_wishlist": "יעדים ומשאלות",
    "calculator": "מחשבון חיסכון"
  },
  "dashboard": {
    "title": "דשבורד כללי",
    "subtitle": "סקירה כללית של המצב הפיננסי שלך",
    "total_balance": "יתרה כוללת",
    "monthly_income": "הכנסה חודשית",
    "monthly_expenses": "הוצאות חודשיות",
    "savings_goal": "יעד חיסכון",
    "expense_categories": "הוצאות לפי קטגוריות",
    "recent_transactions": "עסקאות אחרונות"
  },
  "transactions": {
    "title": "הכנסות והוצאות",
    "subtitle": "ניהול ומעקב אחר התנועות הפיננסיות שלך",
    "add_transaction": "הוסף עסקה",
    "new_transaction": "הוסף עסקה חדשה",
    "description": "תיאור",
    "amount": "סכום",
    "category": "קטגוריה",
    "type": "סוג",
    "income": "הכנסה",
    "expense": "הוצאה",
    "save_transaction": "שמור עסקה",
    "all_transactions": "כל העסקאות",
    "date": "תאריך",
    "actions": "פעולות"
  },
  "savings": {
    "title": "חסכונות",
    "subtitle": "עקוב אחר החסכונות שלך ויעדי החיסכון",
    "total_savings": "סך החסכונות",
    "monthly_savings": "חיסכון חודשי",
    "goal_achieved": "יעד הושג",
    "savings_goals": "יעדי חיסכון",
    "add_goal": "הוסף יעד",
    "emergency_fund": "קרן חירום",
    "emergency_fund_desc": "חיסכון לעתיד בעמום",
    "completed": "הושלם",
    "months_remaining": "עוד {count} חודשים",
    "monthly_needed": "נדרש ₪{amount} לחודש"
  },
  "goals": {
    "title": "יעדים ומשאלות",
    "subtitle": "תכנון ומעקב אחר המטרות הפיננסיות שלך",
    "new_goal": "יעד חדש",
    "high_priority": "עדיפות גבוהה",
    "medium_priority": "עדיפות בינונית",
    "low_priority": "עדיפות נמוכה",
    "progress": "התקדמות",
    "target_date": "תאריך יעד",
    "monthly_required": "נדרש לחודש",
    "add_amount": "הוסף סכום",
    "new_car": "רכב חדש",
    "vacation": "חופשה באירופה",
    "laptop": "מחשב נייד חדש"
  },
  "calculator": {
    "title": "מחשבון חיסכון",
    "subtitle": "חשב ריבית משוככת והשקעות עתידיות",
    "investment_calculation": "חישוב השקעה",
    "initial_investment": "השקעה ראשונית (₪)",
    "monthly_investment": "השקעה חודשית (₪)",
    "annual_return": "תשואה שנתית (%)",
    "period_years": "תקופה (שנים)",
    "compound_frequency": "תדירות ריבית",
    "monthly": "חודשית",
    "quarterly": "רבעונית",
    "annually": "שנתית",
    "calculate_now": "חשב עכשיו",
    "calculation_results": "תוצאות החישוב",
    "total_end_period": "סך הכל בסוף התקופה",
    "total_investment": "סך השקעות",
    "interest_profit": "רווח מריבית",
    "yearly_breakdown": "פירוט שנתי",
    "year": "שנה {number}",
    "investment": "השקעה: ₪{amount}",
    "additional_tools": "כלים נוספים",
    "save_calculation": "שמור חישוב",
    "export_pdf": "ייצא PDF"
  },
  "actions": {
    "change_language": "שנה שפה",
    "contact_expert": "פנה למומחה",
    "upgrade": "שדרוג",
    "edit": "ערוך",
    "delete": "מחק",
    "save": "שמור",
    "cancel": "בטל",
    "add": "הוסף"
  },
  "categories": {
    "food_drinks": "מזון ומשקאות",
    "transportation": "תחבורה",
    "entertainment": "בידור",
    "health": "בריאות",
    "shopping": "קניות",
    "utilities": "חשבונות",
    "salary": "משכורת",
    "freelance": "עבודה עצמאית",
    "investments": "השקעות",
    "other_income": "הכנסה אחרת"
  },
  "messages": {
    "success": "הפעולה בוצעה בהצלחה!",
    "error": "אירעה שגיאה, נא לנסות שוב.",
    "transaction_saved": "העסקה נשמרה בהצלחה",
    "goal_created": "היעד נוצר בהצלחה",
    "required_field": "שדה חובה"
  }
};

const en = {
  "app_title": "SmartBudget",
  "tabs": {
    "dashboard": "Dashboard",
    "income_expenses": "Income & Expenses",
    "savings": "Savings",
    "goals_wishlist": "Goals & Wishlist",
    "calculator": "Savings Calculator"
  },
  "dashboard": {
    "title": "General Dashboard",
    "subtitle": "Overview of your financial status",
    "total_balance": "Total Balance",
    "monthly_income": "Monthly Income",
    "monthly_expenses": "Monthly Expenses",
    "savings_goal": "Savings Goal",
    "expense_categories": "Expenses by Categories",
    "recent_transactions": "Recent Transactions"
  },
  "transactions": {
    "title": "Income & Expenses",
    "subtitle": "Manage and track your financial movements",
    "add_transaction": "Add Transaction",
    "new_transaction": "Add New Transaction",
    "description": "Description",
    "amount": "Amount",
    "category": "Category",
    "type": "Type",
    "income": "Income",
    "expense": "Expense",
    "save_transaction": "Save Transaction",
    "all_transactions": "All Transactions",
    "date": "Date",
    "actions": "Actions"
  },
  "savings": {
    "title": "Savings",
    "subtitle": "Track your savings and savings goals",
    "total_savings": "Total Savings",
    "monthly_savings": "Monthly Savings",
    "goal_achieved": "Goal Achieved",
    "savings_goals": "Savings Goals",
    "add_goal": "Add Goal",
    "emergency_fund": "Emergency Fund",
    "emergency_fund_desc": "Savings for future emergencies",
    "completed": "Completed",
    "months_remaining": "{count} months remaining",
    "monthly_needed": "₪{amount} needed per month"
  },
  "goals": {
    "title": "Goals & Wishlist",
    "subtitle": "Plan and track your financial goals",
    "new_goal": "New Goal",
    "high_priority": "High Priority",
    "medium_priority": "Medium Priority",
    "low_priority": "Low Priority",
    "progress": "Progress",
    "target_date": "Target Date",
    "monthly_required": "Monthly Required",
    "add_amount": "Add Amount",
    "new_car": "New Car",
    "vacation": "Europe Vacation",
    "laptop": "New Laptop"
  },
  "calculator": {
    "title": "Savings Calculator",
    "subtitle": "Calculate compound interest and future investments",
    "investment_calculation": "Investment Calculation",
    "initial_investment": "Initial Investment (₪)",
    "monthly_investment": "Monthly Investment (₪)",
    "annual_return": "Annual Return (%)",
    "period_years": "Period (Years)",
    "compound_frequency": "Compound Frequency",
    "monthly": "Monthly",
    "quarterly": "Quarterly",
    "annually": "Annually",
    "calculate_now": "Calculate Now",
    "calculation_results": "Calculation Results",
    "total_end_period": "Total at End of Period",
    "total_investment": "Total Investment",
    "interest_profit": "Interest Profit",
    "yearly_breakdown": "Yearly Breakdown",
    "year": "Year {number}",
    "investment": "Investment: ₪{amount}",
    "additional_tools": "Additional Tools",
    "save_calculation": "Save Calculation",
    "export_pdf": "Export PDF"
  },
  "actions": {
    "change_language": "Change Language",
    "contact_expert": "Contact Expert",
    "upgrade": "Upgrade",
    "edit": "Edit",
    "delete": "Delete",
    "save": "Save",
    "cancel": "Cancel",
    "add": "Add"
  },
  "categories": {
    "food_drinks": "Food & Drinks",
    "transportation": "Transportation",
    "entertainment": "Entertainment",
    "health": "Health",
    "shopping": "Shopping",
    "utilities": "Utilities",
    "salary": "Salary",
    "freelance": "Freelance",
    "investments": "Investments",
    "other_income": "Other Income"
  },
  "messages": {
    "success": "Operation completed successfully!",
    "error": "An error occurred, please try again.",
    "transaction_saved": "Transaction saved successfully",
    "goal_created": "Goal created successfully",
    "required_field": "Required field"
  }
};

const ru = {
  "app_title": "SmartBudget",
  "tabs": {
    "dashboard": "Панель",
    "income_expenses": "Доходы и расходы",
    "savings": "Сбережения",
    "goals_wishlist": "Цели и желания",
    "calculator": "Калькулятор сбережений"
  },
  "dashboard": {
    "title": "Общая панель",
    "subtitle": "Обзор вашего финансового статуса",
    "total_balance": "Общий баланс",
    "monthly_income": "Ежемесячный доход",
    "monthly_expenses": "Ежемесячные расходы",
    "savings_goal": "Цель сбережений",
    "expense_categories": "Расходы по категориям",
    "recent_transactions": "Последние транзакции"
  },
  "transactions": {
    "title": "Доходы и расходы",
    "subtitle": "Управление и отслеживание ваших финансовых движений",
    "add_transaction": "Добавить транзакцию",
    "new_transaction": "Добавить новую транзакцию",
    "description": "Описание",
    "amount": "Сумма",
    "category": "Категория",
    "type": "Тип",
    "income": "Доход",
    "expense": "Расход",
    "save_transaction": "Сохранить транзакцию",
    "all_transactions": "Все транзакции",
    "date": "Дата",
    "actions": "Действия"
  },
  "savings": {
    "title": "Сбережения",
    "subtitle": "Отслеживайте свои сбережения и цели сбережений",
    "total_savings": "Общие сбережения",
    "monthly_savings": "Ежемесячные сбережения",
    "goal_achieved": "Цель достигнута",
    "savings_goals": "Цели сбережений",
    "add_goal": "Добавить цель",
    "emergency_fund": "Резервный фонд",
    "emergency_fund_desc": "Сбережения на будущие чрезвычайные ситуации",
    "completed": "Завершено",
    "months_remaining": "осталось {count} месяцев",
    "monthly_needed": "₪{amount} нужно в месяц"
  },
  "goals": {
    "title": "Цели и желания",
    "subtitle": "Планируйте и отслеживайте свои финансовые цели",
    "new_goal": "Новая цель",
    "high_priority": "Высокий приоритет",
    "medium_priority": "Средний приоритет",
    "low_priority": "Низкий приоритет",
    "progress": "Прогресс",
    "target_date": "Целевая дата",
    "monthly_required": "Ежемесячно требуется",
    "add_amount": "Добавить сумму",
    "new_car": "Новая машина",
    "vacation": "Отпуск в Европе",
    "laptop": "Новый ноутбук"
  },
  "calculator": {
    "title": "Калькулятор сбережений",
    "subtitle": "Рассчитайте сложные проценты и будущие инвестиции",
    "investment_calculation": "Расчет инвестиций",
    "initial_investment": "Начальная инвестиция (₪)",
    "monthly_investment": "Ежемесячная инвестиция (₪)",
    "annual_return": "Годовая доходность (%)",
    "period_years": "Период (лет)",
    "compound_frequency": "Частота начисления",
    "monthly": "Ежемесячно",
    "quarterly": "Ежеквартально",
    "annually": "Ежегодно",
    "calculate_now": "Рассчитать сейчас",
    "calculation_results": "Результаты расчета",
    "total_end_period": "Итого в конце периода",
    "total_investment": "Общие инвестиции",
    "interest_profit": "Прибыль от процентов",
    "yearly_breakdown": "Годовая разбивка",
    "year": "Год {number}",
    "investment": "Инвестиция: ₪{amount}",
    "additional_tools": "Дополнительные инструменты",
    "save_calculation": "Сохранить расчет",
    "export_pdf": "Экспорт PDF"
  },
  "actions": {
    "change_language": "Сменить язык",
    "contact_expert": "Связаться со специалистом",
    "upgrade": "Обновление",
    "edit": "Редактировать",
    "delete": "Удалить",
    "save": "Сохранить",
    "cancel": "Отмена",
    "add": "Добавить"
  },
  "categories": {
    "food_drinks": "Еда и напитки",
    "transportation": "Транспорт",
    "entertainment": "Развлечения",
    "health": "Здоровье",
    "shopping": "Покупки",
    "utilities": "Коммунальные услуги",
    "salary": "Зарплата",
    "freelance": "Фриланс",
    "investments": "Инвестиции",
    "other_income": "Другой доход"
  },
  "messages": {
    "success": "Операция выполнена успешно!",
    "error": "Произошла ошибка, попробуйте еще раз.",
    "transaction_saved": "Транзакция сохранена успешно",
    "goal_created": "Цель создана успешно",
    "required_field": "Обязательное поле"
  }
};

const fallbackLng = "he";
const detectBrowserLanguage = () => {
  const browserLang = navigator.language.split('-')[0];
  return ["he", "en", "ru"].includes(browserLang) ? browserLang : fallbackLng;
};

i18next
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources: {
      he: { translation: he },
      en: { translation: en },
      ru: { translation: ru },
    },
    lng: detectBrowserLanguage(),
    fallbackLng,
    interpolation: { escapeValue: false },
  });

export default i18next;
