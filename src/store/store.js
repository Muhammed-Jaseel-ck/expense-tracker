import { configureStore } from '@reduxjs/toolkit';
import { loadPersistedState, savePersistedState } from './storage';
import transactionsReducer, { initialTransactionsState } from './transactionsSlice';

export function createAppStore(preloadedTransactions, options = {}) {
  const { persist = false } = options;

  const store = configureStore({
    reducer: {
      transactions: transactionsReducer,
    },
    preloadedState: preloadedTransactions
      ? {
          transactions: {
            ...initialTransactionsState,
            ...preloadedTransactions,
          },
        }
      : undefined,
  });

  if (persist) {
    let prevItems = store.getState().transactions.items;
    let prevCurrency = store.getState().transactions.currency;

    store.subscribe(() => {
      const { items, currency } = store.getState().transactions;
      if (items !== prevItems || currency !== prevCurrency) {
        prevItems = items;
        prevCurrency = currency;
        savePersistedState({ items, currency });
      }
    });
  }

  return store;
}

const persisted = loadPersistedState();
export const store = createAppStore(persisted, { persist: true });
