// ============================================================
// SmartBudget — Savings Page: Empty State + Progress bars
// מצא את האזור שמציג "No savings goals yet" והחלף בזה:
// ============================================================

// --- SAVINGS GOALS EMPTY STATE ---
// החלף את:  <p>No savings goals yet</p>  (או הכרטיס הריק)
// ב:

{savingsGoals.length === 0 ? (
  <div className="empty-state">
    <div className="empty-state-icon green">🐷</div>
    <h3>{t('savings.no_goals_title', 'עוד לא הגדרת יעד חיסכון')}</h3>
    <p>{t('savings.no_goals_desc',
      'הגדר יעד — חופשה, רכב, קרן חירום — ותראה כמה קרוב אתה מדי חודש'
    )}</p>
    <button
      className="empty-state-cta green"
      onClick={() => setShowAddGoal(true)}
    >
      + {t('savings.add_first_goal', 'הגדר יעד ראשון')}
    </button>
  </div>
) : (
  // רשימת יעדים קיימים עם progress bars:
  savingsGoals.map((goal) => {
    const pct = goal.targetAmount > 0
      ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
      : 0;
    return (
      <div key={goal.id} className="savings-goal-card">
        <div className="savings-goal-header">
          <div>
            <div className="savings-goal-name">{goal.name}</div>
            <div className="savings-goal-target">
              {t('savings.target', 'יעד')}: {formatCurrency(goal.targetAmount)}
            </div>
          </div>
          <div className="savings-goal-pct">{pct}%</div>
        </div>
        <div className="savings-progress-bar-track">
          <div
            className="savings-progress-bar-fill"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="savings-goal-footer">
          <span>{formatCurrency(goal.currentAmount)} {t('savings.saved', 'נחסכו')}</span>
          <span>{formatCurrency(goal.targetAmount - goal.currentAmount)} {t('savings.remaining', 'נותרו')}</span>
        </div>
      </div>
    );
  })
)}


// ============================================================
// Income & Expenses: Search Bar
// הוסף את זה מעל לרשימת העסקאות (מעל ה-tabs):
// ============================================================

const [searchQuery, setSearchQuery] = React.useState('');

// סנן עסקאות לפי חיפוש:
const filteredTransactions = transactions?.filter(tx =>
  searchQuery === '' ||
  tx.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
  tx.category?.toLowerCase().includes(searchQuery.toLowerCase())
);

// JSX — הוסף לפני הטאבים All / Income / Expense:
<div className="transactions-search">
  <svg className="transactions-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
  <input
    type="text"
    placeholder={t('transactions.search_placeholder', 'חפש עסקה, קטגוריה...')}
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />
</div>


// ============================================================
// Goals & Wishlist: Progress bar לכל Financial Goal
// מצא את מקום שמציג כל goal card והוסף בתחתית הכרטיס:
// ============================================================

// בתוך כל goal card, אחרי שם היעד והסכום, הוסף:
{(() => {
  const pct = goal.targetAmount > 0
    ? Math.min(100, Math.round((goal.savedAmount / goal.targetAmount) * 100))
    : 0;
  return (
    <div className="goal-card-progress">
      <div className="goal-card-progress-track">
        <div
          className="goal-card-progress-fill"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="goal-card-footer">
        <span>{pct}% {t('goals.complete', 'הושלם')}</span>
        <span>{formatCurrency(goal.targetAmount - (goal.savedAmount || 0))} {t('goals.to_go', 'נותרו')}</span>
      </div>
    </div>
  );
})()}


// ============================================================
// Invoices: שמור בחירת Employment Type
// הוסף בראש הקומפוננטה:
// ============================================================

const [employmentType, setEmploymentType] = React.useState<'employee' | 'self-employed'>(
  () => (localStorage.getItem('sb_employment_type') as any) || 'employee'
);

const handleEmploymentSelect = (type: 'employee' | 'self-employed') => {
  setEmploymentType(type);
  localStorage.setItem('sb_employment_type', type);
};

// JSX — החלף את כפתורי הבחירה הקיימים:
<div className="employment-selector">
  <button
    className={`employment-btn ${employmentType === 'employee' ? 'selected' : ''}`}
    onClick={() => handleEmploymentSelect('employee')}
  >
    <span>👔</span>
    <div>
      <div>{t('invoices.employee', 'שכיר')}</div>
      <div style={{fontSize: '11px', fontWeight: 400, opacity: 0.7}}>
        {t('invoices.employee_desc', 'עובד אצל מעסיק')}
      </div>
    </div>
  </button>
  <button
    className={`employment-btn ${employmentType === 'self-employed' ? 'selected' : ''}`}
    onClick={() => handleEmploymentSelect('self-employed')}
  >
    <span>💼</span>
    <div>
      <div>{t('invoices.self_employed', 'עצמאי')}</div>
      <div style={{fontSize: '11px', fontWeight: 400, opacity: 0.7}}>
        {t('invoices.self_employed_desc', 'עסק / פרילנסר')}
      </div>
    </div>
  </button>
</div>


// ============================================================
// כותרות עמוד — החלפות
// ============================================================

// Income & Expenses — תת-כותרת:
// החלף: "Manage and track your financial movements"
// ב:    "כל הכנסה והוצאה במקום אחד"

// Savings — תת-כותרת:
// החלף: "Track your savings and savings goals"
// ב:    "לאן הולך הכסף שנשאר? תעקוב, חסוך, השג"

// Goals & Wishlist — תת-כותרת:
// החלף: "Plan and track your financial goals"
// ב:    "מה תעשה עם הכסף שתחסוך?"
