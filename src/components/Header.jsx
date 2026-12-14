import { Download, Trash2, Wallet, WifiOff } from 'lucide-react';
import { useState } from 'react';
import { CURRENCIES } from '../constants/categories';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  clearAllTransactions,
  selectAllTransactions,
  selectCurrency,
  setCurrency,
} from '../store/transactionsSlice';

export function Header() {
  const dispatch = useAppDispatch();
  const currency = useAppSelector(selectCurrency);
  const transactions = useAppSelector(selectAllTransactions);
  const [confirmForCount, setConfirmForCount] = useState(null);
  const { canInstall, isOnline, promptInstall } = usePwaInstall();

  const showConfirm = confirmForCount !== null && confirmForCount === transactions.length;

  const handleConfirmClear = () => {
    dispatch(clearAllTransactions());
    setConfirmForCount(null);
  };

  return (
    <header className="app-header">
      <div className="brand">
        <div className="brand-mark" aria-hidden="true">
          <Wallet size={22} />
        </div>
        <div>
          <h1 className="brand-title">FlowLedger</h1>
          <p className="brand-subtitle">Personal Income &amp; Expense Tracker</p>
        </div>
      </div>

      <div className="header-controls">
        {!isOnline && (
          <span className="offline-pill" role="status" title="Working offline; changes stay saved locally">
            <WifiOff size={14} aria-hidden="true" />
            <span>Offline</span>
          </span>
        )}

        {canInstall && (
          <button type="button" className="btn btn-install" onClick={promptInstall}>
            <Download size={15} aria-hidden="true" />
            <span>Install App</span>
          </button>
        )}

        <div className="currency-select-wrap">
          <label htmlFor="currency-select">Currency</label>
          <select
            id="currency-select"
            className="currency-select"
            value={currency}
            onChange={(e) => dispatch(setCurrency(e.target.value))}
          >
            {Object.values(CURRENCIES).map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {transactions.length > 0 &&
          (showConfirm ? (
            <div className="confirm-pill" role="group" aria-label="Confirm clearing all entries">
              <span className="confirm-pill-text">Clear all {transactions.length} entries?</span>
              <button
                type="button"
                className="btn btn-sm btn-danger-solid"
                onClick={handleConfirmClear}
              >
                Confirm
              </button>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setConfirmForCount(null)}
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => setConfirmForCount(transactions.length)}
            >
              <Trash2 size={15} aria-hidden="true" />
              <span>Clear All</span>
            </button>
          ))}
      </div>
    </header>
  );
}
