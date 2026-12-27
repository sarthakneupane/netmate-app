export type TxType = 'income' | 'expense' | 'investment' | 'transfer';
export type User = { id: number; name: string; email: string; verified: boolean };
export type Method = { id: number; paymentMethodId: number; name: string; type: 'cash' | 'bank' | 'wallet'; balance: number };
export type Topic = { id: number; name: string; type: string };
export type Options = { topics: Topic[]; paymentMethods: Method[] };
export type TxRow = {
  id: number; date: string; description: string | null; paymentMethod: string;
  category: string; type: TxType; amount: number; editable: boolean;
};
export type TxList = {
  data: TxRow[];
  meta: { page: number; total: number; hasMore: boolean };
  summary: { income: number; expense: number; net: number };
  categories: { name: string; total: number }[];
};
export type TxDetail = {
  id: number; type: TxType; amount: number; date: string; method: number | null;
  topic: number; description: string | null; editable: boolean;
};
export type Dashboard = {
  netWorth: number; monthlyIncome: number; monthlyExpenses: number;
  incomeChange: number; expenseChange: number; incomePercent: number; expensePercent: number;
  paymentMethods: Method[];
  transactions: { id: number; type: TxType; amount: number; date: string; topic: string; paymentMethod: string; description: string }[];
  chart: { categories: string[]; income: number[]; expense: number[] };
  categoryChart: { name: string; y: number }[];
  savingsChart: { months: string[]; data: number[] };
};
export type ExceededBudget = {
  category: string; period: string; window: string; limit: number; spent: number;
  amount: number; total_after: number; over_by: number;
};
export type Analytics = {
  range: { start: string; end: string; days: number; allTime: boolean };
  summary: { totalIncome: number; totalExpense: number; netSavings: number; savingsRate: number; avgDailyExpense: number };
  comparison: { income: number | null; expense: number | null; netSavings: number | null };
  trend: { labels: string[]; income: number[]; expense: number[]; cumulative: number[] };
  expenseByCategory: { name: string; y: number }[];
  netWorth: { accounts: number; stocks: number; netDebt: number; total: number };
  debtSummary: { receivable: number; payable: number; net: number };
  stockSummary: { invested: number; value: number; holdings: { stock_name: string; quantity: number; value: number; current_price: number | null }[] };
};
export type Stock = {
  stock_id: number; stock_name: string; current_holding: number; total_quantity: number; total_sold_quantity: number;
  avg_buy_price: number; avg_sell_price: number; total_invested: number; total_sold_amount: number;
  realized_profit: number; has_sold: boolean;
  current_price: number | null; price_updated_at: string | null; current_value: number;
};
export type Stocks = {
  data: Stock[];
  summary: { total_invested: number; total_sold: number; current_investment: number; current_value: number; net_profit: number };
};
export type Wallet = Method & { details: string | null };
export type Wallets = { methods: Wallet[]; available: { id: number; name: string; type: Method['type'] }[] };
export type Debt = {
  id: number; party: string; type: 'receivable' | 'payable' | 'bad_debt' | 'settled';
  status: 'pending' | 'partial' | 'paid' | 'received' | 'overdue';
  amount: number; remaining: number; dueDate: string; notes: string | null;
};
export type DebtData = { debts: Debt[]; summary: { receivable: number; payable: number; bad: number } };
export type DebtPayment = { id: number; amount: number; date: string; method: string; notes: string | null };
export type Budget = {
  id: number; topic_id: number; category: string; period: 'daily' | 'weekly' | 'monthly' | 'yearly';
  limit: number; spent: number; remaining: number; percent: number; status: 'ok' | 'warning' | 'over'; window: string;
};
export type SavingGoal = {
  id: number; name: string; target: number; saved: number; remaining: number; percent: number;
  status: 'active' | 'completed' | 'cancelled'; deadline: string; deadline_label: string; days_left: number;
};
export type Goals = {
  budgets: Budget[]; savingsGoals: SavingGoal[]; topics: { id: number; name: string }[];
  summary: { totalBudgeted: number; totalSpent: number; overBudgetCount: number; totalSaved: number; totalTarget: number; completedCount: number };
};
