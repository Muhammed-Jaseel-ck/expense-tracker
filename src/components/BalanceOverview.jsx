import { ArrowDownLeft, ArrowUpRight, Landmark } from 'lucide-react';
import { useAppSelector } from '../store/hooks';
import { selectCurrency, selectOverallSummary } from '../store/transactionsSlice';
import { formatCurrency } from '../utils/format';

export function BalanceOverview() {
  const summary = useAppSelector(selectOverallSummary);
  const currency = useAppSelector(selectCurrency);

  const balanceStatus =
    summary.currentBalance > 0
      ? { label: 'Net Positive', className: 'status-pill-positive' }
      : summary.currentBalance < 0
        ? { label: 'Net Deficit', className: 'status-pill-negative' }
        : { label: 'Balanced', className: 'status-pill-neutral' };

  const expenseRatio =
    summary.totalIncome > 0
      ? Math.min(100, Math.round((summary.totalExpense / summary.totalIncome) * 100))
      : summary.totalExpense > 0
        ? 100
        : 0;

  return (
    <section className="summary-grid" aria-label="Financial Summary">
      <article className="summary-card summary-card-hero">
        <div className="summary-top">
          <span className="summary-label">Current Balance</span>
          <span className="summary-icon summary-icon-hero" aria-hidden="true">
            <Landmark size={18} />
          </span>
        </div>

        <p
          className="summary-value summary-value-hero tabular-nums"
          data-testid="current-balance"
        >
          {formatCurrency(summary.currentBalance, currency)}
        </p>

        <div className="summary-meta">
          <span className={`status-pill ${balanceStatus.className}`}>{balanceStatus.label}</span>
          <span>
            {summary.totalCount} {summary.totalCount === 1 ? 'transaction' : 'transactions'} recorded
          </span>
        </div>
      </article>

      <article className="summary-card">
        <div className="summary-top">
          <span className="summary-label">Total Income</span>
          <span className="summary-icon summary-icon-income" aria-hidden="true">
            <ArrowDownLeft size={18} />
          </span>
        </div>

        <p
          className="summary-value summary-value-income tabular-nums"
          data-testid="total-income"
        >
          {formatCurrency(summary.totalIncome, currency)}
        </p>

        <div className="summary-meta">
          <span>
            {summary.incomeCount} {summary.incomeCount === 1 ? 'income entry' : 'income entries'}
          </span>
        </div>
      </article>

      <article className="summary-card">
        <div className="summary-top">
          <span className="summary-label">Total Expenses</span>
          <span className="summary-icon summary-icon-expense" aria-hidden="true">
            <ArrowUpRight size={18} />
          </span>
        </div>

        <p
          className="summary-value summary-value-expense tabular-nums"
          data-testid="total-expense"
        >
          {formatCurrency(summary.totalExpense, currency)}
        </p>

        <div>
          <div className="summary-meta">
            <span>
              {summary.expenseCount} {summary.expenseCount === 1 ? 'expense entry' : 'expense entries'}
            </span>
            <span>
              {summary.totalIncome > 0
                ? `${expenseRatio}% of income`
                : summary.totalExpense > 0
                  ? 'No income yet'
                  : '0% spent'}
            </span>
          </div>
          <div className="ratio-track" aria-hidden="true">
            <div className="ratio-fill" style={{ width: `${expenseRatio}%` }} />
          </div>
        </div>
      </article>
    </section>
  );
}
