import { CalendarPlus, ReceiptText, RotateCcw, Trash2, X } from 'lucide-react';
import { CATEGORY_MAP } from '../constants/categories';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  clearAllFilters,
  computeSummary,
  deleteTransaction,
  dismissUndo,
  selectAllTransactions,
  selectCurrency,
  selectFilteredTransactions,
  selectLastDeleted,
  selectSelectedDateFilter,
  setSelectedDateFilter,
  undoDelete,
} from '../store/transactionsSlice';
import { formatDateHeading, formatShortDate } from '../utils/date';
import { formatCurrency } from '../utils/format';
import { CategoryIcon } from './CategoryIcon';

function groupByDate(transactions) {
  const groups = new Map();
  for (const tx of transactions) {
    const existing = groups.get(tx.date);
    if (existing) {
      existing.push(tx);
    } else {
      groups.set(tx.date, [tx]);
    }
  }

  return Array.from(groups.entries()).map(([date, items]) => {
    const { currentBalance } = computeSummary(items);
    return {
      date,
      items,
      net: currentBalance,
    };
  });
}

export function TransactionList({ onRequestAddOnDate }) {
  const dispatch = useAppDispatch();
  const allTransactions = useAppSelector(selectAllTransactions);
  const filteredTransactions = useAppSelector(selectFilteredTransactions);
  const selectedDateFilter = useAppSelector(selectSelectedDateFilter);
  const currency = useAppSelector(selectCurrency);
  const lastDeleted = useAppSelector(selectLastDeleted);

  const dateGroups = groupByDate(filteredTransactions);

  return (
    <section className="card" aria-label="Transaction History">
      {lastDeleted && (
        <div className="undo-banner" role="status" style={{ marginBottom: 16 }}>
          <span>
            Deleted{' '}
            <strong>
              {lastDeleted.customSource ||
                (CATEGORY_MAP[lastDeleted.category]?.label ?? lastDeleted.category)}
            </strong>{' '}
            ({formatCurrency(lastDeleted.amount, currency)})
          </span>
          <div className="undo-actions">
            <button
              type="button"
              className="undo-btn"
              onClick={() => dispatch(undoDelete())}
            >
              <RotateCcw
                size={13}
                aria-hidden="true"
                style={{ marginRight: 4, verticalAlign: 'middle' }}
              />
              Undo
            </button>
            <button
              type="button"
              className="undo-dismiss"
              aria-label="Dismiss delete notice"
              onClick={() => dispatch(dismissUndo())}
            >
              <X size={15} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {allTransactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <ReceiptText size={26} />
          </div>
          <h3 className="empty-title">No transactions yet</h3>
          <p className="empty-text">
            Add your first income or expense using the form on the
            left. Your current balance updates automatically.
          </p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon" aria-hidden="true">
            <ReceiptText size={26} />
          </div>
          <h3 className="empty-title">
            {selectedDateFilter
              ? `No entries recorded on ${formatShortDate(selectedDateFilter)}`
              : 'No matching transactions'}
          </h3>
          <p className="empty-text">
            {selectedDateFilter
              ? 'Try picking another day to check, clear filters, or add a new entry for this date.'
              : 'No entries match your active filters. Try clearing your filters or search query.'}
          </p>
          <div className="empty-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => dispatch(clearAllFilters())}
            >
              Reset Filters
            </button>
            {selectedDateFilter && (
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => onRequestAddOnDate(selectedDateFilter)}
              >
                <CalendarPlus size={15} aria-hidden="true" />
                <span>Add entry for {formatShortDate(selectedDateFilter)}</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="date-groups">
          {dateGroups.map((group) => (
            <div key={group.date} className="date-group">
              <div className="date-group-header">
                <button
                  type="button"
                  className="date-group-btn"
                  title="Check only this day"
                  onClick={() =>
                    dispatch(
                      setSelectedDateFilter(
                        selectedDateFilter === group.date ? null : group.date,
                      ),
                    )
                  }
                >
                  {formatDateHeading(group.date)}
                </button>
                <span className="date-group-net tabular-nums">
                  Day net: {formatCurrency(group.net, currency, true)}
                </span>
              </div>

              <ul className="tx-list">
                {group.items.map((tx) => {
                  const meta = CATEGORY_MAP[tx.category] ?? CATEGORY_MAP.other_expense;
                  const displayTitle = tx.customSource || meta.label;
                  const formattedAmount = formatCurrency(
                    tx.type === 'income' ? tx.amount : -tx.amount,
                    currency,
                    tx.type === 'income',
                  );

                  return (
                    <li key={tx.id} className="tx-row" data-testid="transaction-row">
                      <div
                        className="tx-icon"
                        style={{ backgroundColor: meta.bgTint, color: meta.color }}
                        aria-hidden="true"
                      >
                        <CategoryIcon category={tx.category} size={18} />
                      </div>

                      <div className="tx-main">
                        <div className="tx-title-row">
                          <span className="tx-title">{displayTitle}</span>
                          <span
                            className={`tx-tag ${tx.type === 'income' ? 'tx-tag-income' : 'tx-tag-expense'
                              }`}
                          >
                            {tx.customSource
                              ? meta.label
                              : tx.type === 'income'
                                ? 'Income'
                                : 'Expense'}
                          </span>
                        </div>
                        {tx.note && <span className="tx-note">{tx.note}</span>}
                      </div>

                      <div
                        className={`tx-amount tabular-nums ${tx.type === 'income' ? 'tx-amount-income' : 'tx-amount-expense'
                          }`}
                      >
                        {formattedAmount}
                      </div>

                      <button
                        type="button"
                        className="delete-btn"
                        aria-label={`Delete ${displayTitle} ${formattedAmount}`}
                        onClick={() => dispatch(deleteTransaction(tx.id))}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                        <span className="delete-btn-label">Delete</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
