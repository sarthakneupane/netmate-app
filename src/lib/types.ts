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
  stockSummary: { invested: number; holdings: { stock_name: string; quantity: number | string }[] };
};
export type Wallet = Method & { details: string | null };
export type Wallets = { methods: Wallet[]; available: { id: number; name: string; type: Method['type'] }[] };
