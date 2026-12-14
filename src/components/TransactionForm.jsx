import { Check, Minus, Plus } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  CATEGORY_MAP,
  CURRENCIES,
  DEFAULT_EXPENSE_CATEGORY,
  DEFAULT_INCOME_CATEGORY,
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
} from '../constants/categories';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { addTransaction, selectCurrency } from '../store/transactionsSlice';
import { getOffsetDateString, getTodayDateString, isValidDateString } from '../utils/date';
import { CategoryIcon } from './CategoryIcon';

export function TransactionForm({ date, onDateChange, focusTrigger }) {
  const dispatch = useAppDispatch();
  const currency = useAppSelector(selectCurrency);
  const currencyConfig = CURRENCIES[currency] ?? CURRENCIES.USD;

  const [type, setType] = useState('income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(DEFAULT_INCOME_CATEGORY);
  const [customSource, setCustomSource] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState(null);
  const [justAdded, setJustAdded] = useState(false);

  const amountInputRef = useRef(null);

  useEffect(() => {
    if (focusTrigger > 0) {
      amountInputRef.current?.focus();
    }
  }, [focusTrigger]);

  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1800);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  const activeCategories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const selectedMeta = CATEGORY_MAP[category] ?? CATEGORY_MAP[DEFAULT_INCOME_CATEGORY];
  const isCustomCategory = category === 'other_income' || category === 'other_expense';

  const todayStr = getTodayDateString();
  const yesterdayStr = getOffsetDateString(-1);

  const handleTypeSwitch = (nextType) => {
    if (nextType === type) return;
    setType(nextType);
    setCategory(nextType === 'income' ? DEFAULT_INCOME_CATEGORY : DEFAULT_EXPENSE_CATEGORY);
    setCustomSource('');
    setError(null);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const numericAmount = Number.parseFloat(amount);

    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Please enter a valid amount greater than 0.');
      amountInputRef.current?.focus();
      return;
    }

    if (!isValidDateString(date)) {
      setError('Please choose a valid date.');
      return;
    }

    dispatch(
      addTransaction({
        type,
        amount: numericAmount,
        category,
        customSource: isCustomCategory ? customSource : undefined,
        note,
        date,
      }),
    );

    setAmount('');
    setCustomSource('');
    setNote('');
    setError(null);
    setJustAdded(true);
  };

  return (
    <section className="card" aria-label="Add Transaction">
      <div className="card-header">
        <div>
          <h2 className="card-title">Add Entry</h2>
        </div>
        {justAdded && (
          <span className="saved-flash" role="status">
            <Check size={15} aria-hidden="true" />
            Saved
          </span>
        )}
      </div>

      <div className="type-toggle" role="tablist" aria-label="Transaction type">
        <button
          type="button"
          role="tab"
          aria-selected={type === 'income'}
          className={`type-btn ${type === 'income' ? 'active-income' : ''}`}
          onClick={() => handleTypeSwitch('income')}
        >
          <Plus size={16} aria-hidden="true" />
          <span>Income</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={type === 'expense'}
          className={`type-btn ${type === 'expense' ? 'active-expense' : ''}`}
          onClick={() => handleTypeSwitch('expense')}
        >
          <Minus size={16} aria-hidden="true" />
          <span>Expense</span>
        </button>
      </div>

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="field-label" htmlFor="tx-amount">
            Amount ({currencyConfig.code})
          </label>
          <div className="amount-input-wrap">
            <span className="amount-prefix" aria-hidden="true">
              {currencyConfig.symbol}
            </span>
            <input
              ref={amountInputRef}
              id="tx-amount"
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              className="amount-input tabular-nums"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                if (error) setError(null);
              }}
            />
          </div>
        </div>

        <div className="field">
          <div className="field-label-row">
            <span className="field-label">
              {type === 'income' ? 'Income Way / Source' : 'Expense Category'}
            </span>
            <span className="field-hint">{selectedMeta.label}</span>
          </div>
          <div
            className="category-grid"
            role="radiogroup"
            aria-label={type === 'income' ? 'Income source' : 'Expense category'}
          >
            {activeCategories.map((cat) => {
              const isSelected = cat.id === category;
              const selectedClass = isSelected
                ? type === 'income'
                  ? 'selected-income'
                  : 'selected-expense'
                : '';

              return (
                <button
                  key={cat.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`category-chip ${selectedClass}`}
                  onClick={() => setCategory(cat.id)}
                >
                  <span
                    className="category-chip-icon"
                    style={{ backgroundColor: cat.bgTint, color: cat.color }}
                  >
                    <CategoryIcon category={cat.id} size={14} />
                  </span>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {isCustomCategory && (
          <div className="field">
            <label className="field-label" htmlFor="tx-custom-source">
              {type === 'income' ? 'Custom Income Way (optional)' : 'Custom Category Name (optional)'}
            </label>
            <input
              id="tx-custom-source"
              type="text"
              maxLength={40}
              className="text-input"
              placeholder={
                type === 'income' ? 'e.g., Rental, Side Hustle, Allowance' : 'e.g., Pet Care, Donation'
              }
              value={customSource}
              onChange={(e) => setCustomSource(e.target.value)}
            />
          </div>
        )}

        <div className="field">
          <label className="field-label" htmlFor="tx-date">
            Date
          </label>
          <div className="date-row">
            <input
              id="tx-date"
              type="date"
              className="date-input"
              value={date}
              onChange={(e) => {
                onDateChange(e.target.value);
                if (error) setError(null);
              }}
            />
            <button
              type="button"
              className={`quick-date-btn ${date === todayStr ? 'active' : ''}`}
              onClick={() => onDateChange(todayStr)}
            >
              Today
            </button>
            <button
              type="button"
              className={`quick-date-btn ${date === yesterdayStr ? 'active' : ''}`}
              onClick={() => onDateChange(yesterdayStr)}
            >
              Yesterday
            </button>
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="tx-note">
            Note (optional)
          </label>
          <input
            id="tx-note"
            type="text"
            maxLength={100}
            className="text-input"
            placeholder={selectedMeta.placeholder}
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </div>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <button
          type="submit"
          className={`submit-btn ${type === 'income' ? 'submit-btn-income' : 'submit-btn-expense'}`}
        >
          {type === 'income' ? (
            <Plus size={18} aria-hidden="true" />
          ) : (
            <Minus size={18} aria-hidden="true" />
          )}
          <span>
            Add {customSource.trim() && isCustomCategory ? customSource.trim() : selectedMeta.label}
          </span>
        </button>
      </form>
    </section>
  );
}
