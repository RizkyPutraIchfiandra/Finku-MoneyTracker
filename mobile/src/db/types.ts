/** Row shapes for the on-device store. */

export interface Category {
  id: string;
  name: string;
  color: string;
  emoji: string;
  created_at: string;
}

export interface Budget {
  id: string;
  category_id: string | null;
  name: string;
  monthly_limit: number;
  created_at: string;
}

export interface SavingsGoal {
  id: string;
  monthly_goal: number;
  monthly_income: number;
  daily_limit: number;
  created_at: string;
  updated_at: string;
}

export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  category_id: string | null;
  amount: number;
  description: string;
  type: TransactionType;
  is_debt: boolean;
  spent_at: string;
  created_at: string;
}
