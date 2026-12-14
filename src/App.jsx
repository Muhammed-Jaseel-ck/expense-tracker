import { useState } from 'react';
import { BalanceOverview } from './components/BalanceOverview';
import { DateFilterBar } from './components/DateFilterBar';
import { Header } from './components/Header';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';
import { getTodayDateString } from './utils/date';

export function App() {
  const [formDate, setFormDate] = useState(() => getTodayDateString());
  const [focusTrigger, setFocusTrigger] = useState(0);

  const handleRequestAddOnDate = (date) => {
    setFormDate(date);
    setFocusTrigger((prev) => prev + 1);
  };

  return (
    <div className="app-shell">
      <div className="app-container">
        <Header />
        <BalanceOverview />

        <main className="workspace-grid">
          <div className="column-stack">
            <TransactionForm
              date={formDate}
              onDateChange={setFormDate}
              focusTrigger={focusTrigger}
            />
          </div>

          <div className="column-stack">
            <DateFilterBar />
            <TransactionList onRequestAddOnDate={handleRequestAddOnDate} />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
