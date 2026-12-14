import { Calendar, Search, X } from 'lucide-react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../constants/categories';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  selectActiveDates,
  selectCategoryFilter,
  selectCurrency,
  selectSearchQuery,
  selectSelectedDateFilter,
  selectSelectedDaySummary,
  selectTypeFilter,
  setCategoryFilter,
  setSearchQuery,
  setSelectedDateFilter,
  setTypeFilter,
} from '../store/transactionsSlice';
import {
  formatCompactDate,
  formatDateHeading,
  getOffsetDateString,
  getTodayDateString,
} from '../utils/date';
import { formatCurrency } from '../utils/format';

export function DateFilterBar() {
  const dispatch = useAppDispatch();
  const selectedDateFilter = useAppSelector(selectSelectedDateFilter);
  const selectedDaySummary = useAppSelector(selectSelectedDaySummary);
  const activeDates = useAppSelector(selectActiveDates);
  const typeFilter = useAppSelector(selectTypeFilter);
  const categoryFilter = useAppSelector(selectCategoryFilter);
  const searchQuery = useAppSelector(selectSearchQuery);
  const currency = useAppSelector(selectCurrency);

  const todayStr = getTodayDateString();
  const yesterdayStr = getOffsetDateString(-1);

  const visibleCategoryOptions =
    typeFilter === 'income'
      ? INCOME_CATEGORIES
      : typeFilter === 'expense'
        ? EXPENSE_CATEGORIES
        : [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];

  return (
    <section className="card filter-card" aria-label="Check Transactions by Date and Filters">
      <div className="day-check-row">
        <div>
          <h2 className="card-title">Transactions &amp; Day Check</h2>
        </div>

        <div className="day-check-controls">
          <input
            type="date"
            aria-label="Check specific date"
            className="date-input day-check-input"
            value={selectedDateFilter ?? ''}
            onChange={(e) => {
              const val = e.target.value;
              dispatch(setSelectedDateFilter(val ? val : null));
            }}
          />

          <button
            type="button"
            className={`pill-btn ${selectedDateFilter === null ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedDateFilter(null))}
          >
            All Days
          </button>

          <button
            type="button"
            className={`pill-btn ${selectedDateFilter === todayStr ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedDateFilter(todayStr))}
          >
            Today
          </button>

          <button
            type="button"
            className={`pill-btn ${selectedDateFilter === yesterdayStr ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedDateFilter(yesterdayStr))}
          >
            Yesterday
          </button>
        </div>
      </div>

      {activeDates.length > 0 && (
        <div className="active-dates-strip" aria-label="Days with recorded entries">
          <span className="active-dates-label">Active days:</span>
          {activeDates.slice(0, 6).map((day) => {
            const isSelected = selectedDateFilter === day.date;
            return (
              <button
                key={day.date}
                type="button"
                className={`date-chip ${isSelected ? 'active' : ''}`}
                onClick={() =>
                  dispatch(setSelectedDateFilter(isSelected ? null : day.date))
                }
              >
                <span>
                  {day.date === todayStr
                    ? 'Today'
                    : day.date === yesterdayStr
                      ? 'Yesterday'
                      : formatCompactDate(day.date)}
                </span>
                <span className="date-chip-count">{day.count}</span>
              </button>
            );
          })}
        </div>
      )}

      {selectedDaySummary && (
        <div className="day-summary-banner" role="region" aria-label="Selected day summary">
          <div className="day-summary-title">
            <Calendar size={16} aria-hidden="true" />
            <span>{formatDateHeading(selectedDaySummary.date)}</span>
          </div>

          <div className="day-summary-stats tabular-nums">
            <span className="stat-in">
              Income: +{formatCurrency(selectedDaySummary.totalIncome, currency)}
            </span>
            <span className="stat-out">
              Expense: -{formatCurrency(selectedDaySummary.totalExpense, currency)}
            </span>
            <span className="stat-net">
              Day Net: {formatCurrency(selectedDaySummary.currentBalance, currency, true)}
            </span>
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => dispatch(setSelectedDateFilter(null))}
            >
              Show All Days
            </button>
          </div>
        </div>
      )}

      <div className="filter-controls-row">
        <div className="seg-tabs" role="group" aria-label="Filter by type">
          {['all', 'income', 'expense'].map((item) => (
            <button
              key={item}
              type="button"
              className={`seg-tab ${typeFilter === item ? 'active' : ''}`}
              onClick={() => dispatch(setTypeFilter(item))}
            >
              {item === 'all' ? 'All' : item === 'income' ? 'Income' : 'Expenses'}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by source or category"
          className="select-input"
          value={categoryFilter}
          onChange={(e) => dispatch(setCategoryFilter(e.target.value))}
        >
          <option value="all">All sources &amp; categories</option>
          {visibleCategoryOptions.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>

        <div className="search-wrap">
          <Search size={15} className="search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search transactions"
            className="text-input search-input"
            placeholder="Search notes, sources, dates..."
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear"
              aria-label="Clear search"
              onClick={() => dispatch(setSearchQuery(''))}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
