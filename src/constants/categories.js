export const INCOME_CATEGORIES = [
  {
    id: 'work',
    label: 'Work / Salary',
    type: 'income',
    color: '#059669',
    bgTint: '#ECFDF5',
    placeholder: 'e.g., Monthly paycheck, overtime pay',
  },
  {
    id: 'gift',
    label: 'Gift',
    type: 'income',
    color: '#0D9488',
    bgTint: '#F0FDFA',
    placeholder: 'e.g., Birthday gift, family transfer',
  },
  {
    id: 'freelance',
    label: 'Freelance',
    type: 'income',
    color: '#2563EB',
    bgTint: '#EFF6FF',
    placeholder: 'e.g., Client project, consulting',
  },
  {
    id: 'bonus',
    label: 'Bonus',
    type: 'income',
    color: '#7C3AED',
    bgTint: '#F5F3FF',
    placeholder: 'e.g., Performance bonus, commission',
  },
  {
    id: 'investment',
    label: 'Investment',
    type: 'income',
    color: '#0284C7',
    bgTint: '#F0F9FF',
    placeholder: 'e.g., Dividends, interest, stock sale',
  },
  {
    id: 'refund',
    label: 'Refund / Cashback',
    type: 'income',
    color: '#16A34A',
    bgTint: '#F0FDF4',
    placeholder: 'e.g., Store return, reward cashback',
  },
  {
    id: 'other_income',
    label: 'Other Income',
    type: 'income',
    color: '#475569',
    bgTint: '#F8FAFC',
    placeholder: 'e.g., Sold old item, allowance',
  },
];

export const EXPENSE_CATEGORIES = [
  {
    id: 'food',
    label: 'Food & Dining',
    type: 'expense',
    color: '#E11D48',
    bgTint: '#FFF1F2',
    placeholder: 'e.g., Groceries, lunch, coffee',
  },
  {
    id: 'housing',
    label: 'Housing & Rent',
    type: 'expense',
    color: '#DC2626',
    bgTint: '#FEF2F2',
    placeholder: 'e.g., Monthly rent, home repair',
  },
  {
    id: 'transport',
    label: 'Transport',
    type: 'expense',
    color: '#EA580C',
    bgTint: '#FFF7ED',
    placeholder: 'e.g., Fuel, metro pass, cab ride',
  },
  {
    id: 'shopping',
    label: 'Shopping',
    type: 'expense',
    color: '#DB2777',
    bgTint: '#FDF2F8',
    placeholder: 'e.g., Clothing, electronics, essentials',
  },
  {
    id: 'bills',
    label: 'Bills & Utilities',
    type: 'expense',
    color: '#D97706',
    bgTint: '#FFFBEB',
    placeholder: 'e.g., Electricity, internet, phone bill',
  },
  {
    id: 'health',
    label: 'Health',
    type: 'expense',
    color: '#0891B2',
    bgTint: '#ECFEFF',
    placeholder: 'e.g., Pharmacy, gym, clinic visit',
  },
  {
    id: 'entertainment',
    label: 'Entertainment',
    type: 'expense',
    color: '#9333EA',
    bgTint: '#FAF5FF',
    placeholder: 'e.g., Movie tickets, streaming, games',
  },
  {
    id: 'other_expense',
    label: 'Other Expense',
    type: 'expense',
    color: '#475569',
    bgTint: '#F8FAFC',
    placeholder: 'e.g., Miscellaneous purchase',
  },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

export const CATEGORY_MAP = ALL_CATEGORIES.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {});

export const DEFAULT_INCOME_CATEGORY = 'work';
export const DEFAULT_EXPENSE_CATEGORY = 'food';

export const CURRENCIES = {
  USD: { code: 'USD', symbol: '$', locale: 'en-US', label: 'USD ($)' },
  INR: { code: 'INR', symbol: '₹', locale: 'en-IN', label: 'INR (₹)' },
};
