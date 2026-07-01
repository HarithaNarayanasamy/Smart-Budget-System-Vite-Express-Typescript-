export interface User {
  id: string;
  email: string;
  name: string;
}

export interface BudgetCategory {
  id: string;
  name: string;
  budgeted: number;
  spent: number;
}

export interface MonthlyBudget {
  id: string;
  userId: string;
  month: string; // e.g., "2026-06"
  salary: number;
  categories: BudgetCategory[];
  totalBudgeted: number;
}

export interface Expense {
  id: string;
  userId: string;
  date: string; // "YYYY-MM-DD"
  category: string;
  amount: number;
  notes?: string;
}

export interface SavingHistory {
  month: string; // "January", "February", etc.
  monthCode: string; // "2026-01"
  salary: number;
  spent: number;
  savings: number;
}

export interface NotificationItem {
  id: string;
  type: 'warning' | 'danger' | 'info';
  message: string;
  date: string;
}

export interface AIInsight {
  id: string;
  text: string;
  date: string;
  type: 'motivational' | 'warning' | 'suggestion';
}

// Default list of categories requested by the user
export const DEFAULT_CATEGORIES = [
  "House Rent",
  "EMI",
  "Grocery",
  "Vegetables",
  "Milk",
  "Electricity",
  "Water",
  "Internet",
  "Fuel",
  "School Fees",
  "Medical",
  "Shopping",
  "Dining Out",
  "Entertainment",
  "Other"
];

// Helper to format currency in INR style (e.g., ₹1,50,000)
export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
}
