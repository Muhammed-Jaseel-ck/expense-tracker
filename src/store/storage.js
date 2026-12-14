import { CATEGORY_MAP, CURRENCIES } from '../constants/categories';
import { isValidDateString } from '../utils/date';
import { roundMoney } from '../utils/format';

export const STORAGE_KEY = 'redux_expense_tracker_v1';

function isValidTransaction(raw) {
  if (!raw || typeof raw !== 'object') return false;
  if (typeof raw.id !== 'string' || !raw.id) return false;
  if (raw.type !== 'income' && raw.type !== 'expense') return false;
  if (typeof raw.amount !== 'number' || !Number.isFinite(raw.amount) || raw.amount <= 0) {
    return false;
  }
  if (typeof raw.category !== 'string' || !(raw.category in CATEGORY_MAP)) return false;
  if (CATEGORY_MAP[raw.category].type !== raw.type) return false;
  if (typeof raw.date !== 'string' || !isValidDateString(raw.date)) return false;
  if (typeof raw.note !== 'string') return false;
  if (typeof raw.createdAt !== 'number' || !Number.isFinite(raw.createdAt)) return false;
  return true;
}

export function loadPersistedState() {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return {};
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return {};

    const items = Array.isArray(parsed.items)
      ? parsed.items.filter(isValidTransaction).map((item) => ({
          ...item,
          amount: roundMoney(item.amount),
        }))
      : [];

    const currency =
      typeof parsed.currency === 'string' && parsed.currency in CURRENCIES
        ? parsed.currency
        : 'USD';

    return { items, currency };
  } catch {
    return {};
  }
}

export function savePersistedState(state) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}
