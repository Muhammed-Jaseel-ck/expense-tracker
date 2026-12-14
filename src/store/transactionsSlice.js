import { createSelector, createSlice, nanoid } from '@reduxjs/toolkit';
import { CATEGORY_MAP, CURRENCIES } from '../constants/categories';
import { getTodayDateString, isValidDateString } from '../utils/date';
import { roundMoney } from '../utils/format';

export const initialTransactionsState = {
  items: [],
  selectedDateFilter: null,
  typeFilter: 'all',
  categoryFilter: 'all',
  searchQuery: '',
  currency: 'USD',
  lastDeleted: null,
};

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState: initialTransactionsState,
  reducers: {
    addTransaction: {
      reducer(state, action) {
        state.items.unshift(action.payload);
        // If user was viewing another single day, clear the day filter so the newly added entry is visible.
        if (state.selectedDateFilter !== null && state.selectedDateFilter !== action.payload.date) {
          state.selectedDateFilter = null;
        }
        state.lastDeleted = null;
      },
      prepare(payload) {
        const rawAmount = Number.isFinite(payload.amount) ? payload.amount : 0;
        const sanitizedAmount = roundMoney(Math.max(0.01, Math.abs(rawAmount)));
        const sanitizedDate = isValidDateString(payload.date) ? payload.date : getTodayDateString();
        const trimmedCustomSource = payload.customSource?.trim();
        return {
          payload: {
            id: nanoid(),
            type: payload.type,
            amount: sanitizedAmount,
            category: payload.category,
            ...(trimmedCustomSource ? { customSource: trimmedCustomSource } : {}),
            note: (payload.note ?? '').trim(),
            date: sanitizedDate,
            createdAt: Date.now(),
          },
        };
      },
    },
    deleteTransaction(state, action) {
      const index = state.items.findIndex((item) => item.id === action.payload);
      if (index !== -1) {
        state.lastDeleted = state.items[index];
        state.items.splice(index, 1);
      }
    },
    undoDelete(state) {
      if (state.lastDeleted) {
        const exists = state.items.some((item) => item.id === state.lastDeleted.id);
        if (!exists) {
          state.items.unshift(state.lastDeleted);
        }
        state.lastDeleted = null;
      }
    },
    dismissUndo(state) {
      state.lastDeleted = null;
    },
    setSelectedDateFilter(state, action) {
      if (action.payload === null || isValidDateString(action.payload)) {
        state.selectedDateFilter = action.payload;
      }
    },
    setTypeFilter(state, action) {
      state.typeFilter = action.payload;
      if (
        action.payload !== 'all' &&
        state.categoryFilter !== 'all' &&
        CATEGORY_MAP[state.categoryFilter]?.type !== action.payload
      ) {
        state.categoryFilter = 'all';
      }
    },
    setCategoryFilter(state, action) {
      state.categoryFilter = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    clearAllFilters(state) {
      state.selectedDateFilter = null;
      state.typeFilter = 'all';
      state.categoryFilter = 'all';
      state.searchQuery = '';
    },
    setCurrency(state, action) {
      if (typeof action.payload === 'string' && action.payload in CURRENCIES) {
        state.currency = action.payload;
      }
    },
    clearAllTransactions(state) {
      state.items = [];
      state.selectedDateFilter = null;
      state.lastDeleted = null;
    },
  },
});

export const {
  addTransaction,
  deleteTransaction,
  undoDelete,
  dismissUndo,
  setSelectedDateFilter,
  setTypeFilter,
  setCategoryFilter,
  setSearchQuery,
  clearAllFilters,
  setCurrency,
  clearAllTransactions,
} = transactionsSlice.actions;

export default transactionsSlice.reducer;

export const selectTransactionsState = (state) => state.transactions;
export const selectAllTransactions = (state) => state.transactions.items;
export const selectSelectedDateFilter = (state) => state.transactions.selectedDateFilter;
export const selectTypeFilter = (state) => state.transactions.typeFilter;
export const selectCategoryFilter = (state) => state.transactions.categoryFilter;
export const selectSearchQuery = (state) => state.transactions.searchQuery;
export const selectCurrency = (state) => state.transactions.currency;
export const selectLastDeleted = (state) => state.transactions.lastDeleted;

export function computeSummary(items) {
  let totalIncome = 0;
  let totalExpense = 0;
  let incomeCount = 0;
  let expenseCount = 0;

  for (const item of items) {
    if (item.type === 'income') {
      totalIncome += item.amount;
      incomeCount += 1;
    } else {
      totalExpense += item.amount;
      expenseCount += 1;
    }
  }

  const roundedIncome = roundMoney(totalIncome);
  const roundedExpense = roundMoney(totalExpense);

  return {
    currentBalance: roundMoney(roundedIncome - roundedExpense),
    totalIncome: roundedIncome,
    totalExpense: roundedExpense,
    incomeCount,
    expenseCount,
    totalCount: items.length,
  };
}

export const selectOverallSummary = createSelector([selectAllTransactions], (items) =>
  computeSummary(items),
);

export const selectSortedTransactions = createSelector([selectAllTransactions], (items) =>
  [...items].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt - a.createdAt;
  }),
);

export const selectFilteredTransactions = createSelector(
  [
    selectSortedTransactions,
    selectSelectedDateFilter,
    selectTypeFilter,
    selectCategoryFilter,
    selectSearchQuery,
  ],
  (items, selectedDateFilter, typeFilter, categoryFilter, searchQuery) => {
    const query = searchQuery.trim().toLowerCase();

    return items.filter((item) => {
      if (selectedDateFilter && item.date !== selectedDateFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (query) {
        const categoryLabel = CATEGORY_MAP[item.category].label.toLowerCase();
        const customSource = item.customSource?.toLowerCase() ?? '';
        const note = item.note.toLowerCase();
        if (
          !categoryLabel.includes(query) &&
          !customSource.includes(query) &&
          !note.includes(query) &&
          !item.date.includes(query)
        ) {
          return false;
        }
      }
      return true;
    });
  },
);

export const selectSelectedDaySummary = createSelector(
  [selectAllTransactions, selectSelectedDateFilter],
  (items, selectedDateFilter) => {
    if (!selectedDateFilter) return null;
    const dayItems = items.filter((item) => item.date === selectedDateFilter);
    return {
      date: selectedDateFilter,
      ...computeSummary(dayItems),
    };
  },
);

export const selectActiveDates = createSelector([selectSortedTransactions], (items) => {
  const map = new Map();
  for (const item of items) {
    const existing = map.get(item.date) ?? {
      date: item.date,
      count: 0,
      net: 0,
      income: 0,
      expense: 0,
    };
    existing.count += 1;
    if (item.type === 'income') {
      existing.income = roundMoney(existing.income + item.amount);
    } else {
      existing.expense = roundMoney(existing.expense + item.amount);
    }
    existing.net = roundMoney(existing.income - existing.expense);
    map.set(item.date, existing);
  }
  return Array.from(map.values());
});
