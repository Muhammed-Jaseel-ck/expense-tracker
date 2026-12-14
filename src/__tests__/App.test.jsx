import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { createAppStore } from '../store/store';

function renderWithStore() {
  const store = createAppStore();
  return {
    store,
    ...render(
      <Provider store={store}>
        <App />
      </Provider>,
    ),
  };
}

describe('App integration with Redux', () => {
  it('adds income from work and gift, checks by date, and deletes entries', () => {
    renderWithStore();

    expect(screen.getByTestId('current-balance')).toHaveTextContent('$0.00');

    // Add Work income on 2026-12-10
    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '1200' } });
    fireEvent.change(screen.getByLabelText(/^Date$/i), { target: { value: '2026-12-10' } });
    fireEvent.change(screen.getByLabelText(/Note/i), { target: { value: 'December paycheck' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Work \/ Salary/i }));

    expect(screen.getByTestId('current-balance')).toHaveTextContent('$1,200.00');

    // Add Gift income on 2026-12-14
    fireEvent.click(screen.getByRole('radio', { name: /Gift/i }));
    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '300' } });
    fireEvent.change(screen.getByLabelText(/^Date$/i), { target: { value: '2026-12-14' } });
    fireEvent.change(screen.getByLabelText(/Note/i), { target: { value: 'Gift from aunt' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Gift/i }));

    expect(screen.getByTestId('current-balance')).toHaveTextContent('$1,500.00');

    // Add Expense on 2026-12-14
    fireEvent.click(screen.getByRole('tab', { name: /Expense/i }));
    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '150' } });
    fireEvent.change(screen.getByLabelText(/^Date$/i), { target: { value: '2026-12-14' } });
    fireEvent.change(screen.getByLabelText(/Note/i), { target: { value: 'Dinner & groceries' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Food & Dining/i }));

    expect(screen.getByTestId('current-balance')).toHaveTextContent('$1,350.00');
    expect(screen.getAllByTestId('transaction-row')).toHaveLength(3);

    // Check specific date: 2026-12-10
    fireEvent.change(screen.getByLabelText(/Check specific date/i), {
      target: { value: '2026-12-10' },
    });

    expect(screen.getAllByTestId('transaction-row')).toHaveLength(1);
    expect(screen.getByText('December paycheck')).toBeInTheDocument();
    expect(screen.getByTestId('current-balance')).toHaveTextContent('$1,350.00');

    // Delete the 2026-12-10 entry
    fireEvent.click(screen.getByRole('button', { name: /Delete Work \/ Salary/i }));
    expect(screen.getByTestId('current-balance')).toHaveTextContent('$150.00');
    expect(screen.getByText(/No entries recorded on Dec 10, 2026/i)).toBeInTheDocument();

    // Undo deletion restores it
    fireEvent.click(screen.getByRole('button', { name: /Undo/i }));
    expect(screen.getByTestId('current-balance')).toHaveTextContent('$1,350.00');
    expect(screen.getAllByTestId('transaction-row')).toHaveLength(1);
  });

  it('supports custom income ways and adding entries on an empty checked date', () => {
    renderWithStore();

    // Add custom income source via Other Income
    fireEvent.click(screen.getByRole('radio', { name: /Other Income/i }));
    fireEvent.change(screen.getByLabelText(/Amount/i), { target: { value: '250' } });
    fireEvent.change(screen.getByLabelText(/Custom Income Way/i), {
      target: { value: 'Weekend Tutoring' },
    });
    fireEvent.change(screen.getByLabelText(/^Date$/i), { target: { value: '2026-12-09' } });
    fireEvent.click(screen.getByRole('button', { name: /Add Weekend Tutoring/i }));

    expect(screen.getByTestId('current-balance')).toHaveTextContent('$250.00');
    expect(screen.getByText('Weekend Tutoring')).toBeInTheDocument();

    // Check an empty date and use "Add entry for ..." shortcut
    fireEvent.change(screen.getByLabelText(/Check specific date/i), {
      target: { value: '2026-12-01' },
    });
    expect(screen.getByText(/No entries recorded on Dec 1, 2026/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Add entry for Dec 1, 2026/i }));
    expect(screen.getByLabelText(/^Date$/i)).toHaveValue('2026-12-01');
  });

  it('shows PWA install button on beforeinstallprompt and displays offline badge when offline', async () => {
    renderWithStore();

    expect(screen.queryByRole('button', { name: /Install App/i })).not.toBeInTheDocument();

    const promptMock = vi.fn().mockResolvedValue(undefined);
    const installEvent = new Event('beforeinstallprompt', { cancelable: true });
    installEvent.prompt = promptMock;
    installEvent.userChoice = Promise.resolve({ outcome: 'accepted', platform: 'web' });

    act(() => {
      window.dispatchEvent(installEvent);
    });

    const installButton = screen.getByRole('button', { name: /Install App/i });
    expect(installButton).toBeInTheDocument();
    expect(installEvent.defaultPrevented).toBe(true);

    fireEvent.click(installButton);
    expect(promptMock).toHaveBeenCalledTimes(1);

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Install App/i })).not.toBeInTheDocument();
    });

    act(() => {
      window.dispatchEvent(new Event('offline'));
    });
    expect(screen.getByText('Offline')).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new Event('online'));
    });
    expect(screen.queryByText('Offline')).not.toBeInTheDocument();
  });

  it('supports only USD and INR currency options', () => {
    renderWithStore();

    const currencySelect = screen.getByLabelText(/Currency/i);
    const options = Array.from(currencySelect.querySelectorAll('option')).map((opt) => opt.value);
    expect(options).toEqual(['USD', 'INR']);

    fireEvent.change(currencySelect, { target: { value: 'INR' } });
    expect(screen.getByTestId('current-balance')).toHaveTextContent('₹0.00');
  });
});
