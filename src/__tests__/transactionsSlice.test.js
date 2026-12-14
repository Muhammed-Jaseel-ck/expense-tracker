import { describe, expect, it } from 'vitest';
import { createAppStore } from '../store/store';
import {
  addTransaction,
  deleteTransaction,
  selectFilteredTransactions,
  selectOverallSummary,
  selectSelectedDaySummary,
  setSelectedDateFilter,
  undoDelete,
} from '../store/transactionsSlice';

describe('transactionsSlice', () => {
  it('calculates current balance from multiple income sources and expenses', () => {
    const store = createAppStore();

    store.dispatch(
      addTransaction({
        type: 'income',
        amount: 2500,
        category: 'work',
        note: 'Salary',
        date: '2026-12-10',
      }),
    );
    store.dispatch(
      addTransaction({
        type: 'income',
        amount: 200,
        category: 'gift',
        note: 'Birthday gift',
        date: '2026-12-12',
      }),
    );
    store.dispatch(
      addTransaction({
        type: 'expense',
        amount: 145.75,
        category: 'food',
        note: 'Groceries',
        date: '2026-12-12',
      }),
    );

    const summary = selectOverallSummary(store.getState());
    expect(summary.totalIncome).toBe(2700);
    expect(summary.totalExpense).toBe(145.75);
    expect(summary.currentBalance).toBe(2554.25);
  });

  it('checks a specific date without altering global current balance', () => {
    const store = createAppStore();

    store.dispatch(
      addTransaction({
        type: 'income',
        amount: 1000,
        category: 'work',
        note: 'Paycheck',
        date: '2026-12-10',
      }),
    );
    store.dispatch(
      addTransaction({
        type: 'income',
        amount: 100,
        category: 'gift',
        note: 'Gift',
        date: '2026-12-14',
      }),
    );
    store.dispatch(
      addTransaction({
        type: 'expense',
        amount: 40,
        category: 'transport',
        note: 'Cab',
        date: '2026-12-14',
      }),
    );

    store.dispatch(setSelectedDateFilter('2026-12-14'));

    const filtered = selectFilteredTransactions(store.getState());
    expect(filtered).toHaveLength(2);
    expect(filtered.every((item) => item.date === '2026-12-14')).toBe(true);

    const daySummary = selectSelectedDaySummary(store.getState());
    expect(daySummary).not.toBeNull();
    expect(daySummary?.totalIncome).toBe(100);
    expect(daySummary?.totalExpense).toBe(40);
    expect(daySummary?.currentBalance).toBe(60);

    const overall = selectOverallSummary(store.getState());
    expect(overall.currentBalance).toBe(1060);
  });

  it('deletes a transaction and supports undoing the deletion', () => {
    const store = createAppStore();

    store.dispatch(
      addTransaction({
        type: 'income',
        amount: 500,
        category: 'freelance',
        note: 'Side project',
        date: '2026-12-14',
      }),
    );
    const id = store.getState().transactions.items[0].id;

    store.dispatch(deleteTransaction(id));
    expect(store.getState().transactions.items).toHaveLength(0);
    expect(selectOverallSummary(store.getState()).currentBalance).toBe(0);

    store.dispatch(undoDelete());
    expect(store.getState().transactions.items).toHaveLength(1);
    expect(selectOverallSummary(store.getState()).currentBalance).toBe(500);
  });
});
