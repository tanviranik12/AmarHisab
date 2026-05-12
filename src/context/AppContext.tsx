import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Transaction, Debt, CategorySpec, TxType } from '../types';

interface AppState {
  transactions: Transaction[];
  debts: Debt[];
  monthlyBudget: number;
  balance: number;
}

interface AppContextType extends AppState {
  addTransaction: (tx: Omit<Transaction, 'id'>) => void;
  addDebt: (debt: Omit<Debt, 'id'>) => void;
  updateBudget: (amount: number) => void;
  toggleDebtStatus: (id: string) => void;
  deleteTransaction: (id: string) => void;
  deleteDebt: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const saved = localStorage.getItem('hisab_v2_tx');
    return saved ? JSON.parse(saved) : [];
  });

  const [debts, setDebts] = useState<Debt[]>(() => {
    const saved = localStorage.getItem('hisab_v2_debts');
    return saved ? JSON.parse(saved) : [];
  });

  const [monthlyBudget, setMonthlyBudget] = useState<number>(() => {
    const saved = localStorage.getItem('hisab_v2_budget');
    return saved ? JSON.parse(saved) : 0;
  });

  const balance = transactions.reduce((acc, tx) => {
    return tx.type === 'income' ? acc + tx.amount : acc - tx.amount;
  }, 0);

  useEffect(() => {
    localStorage.setItem('hisab_v2_tx', JSON.stringify(transactions));
    localStorage.setItem('hisab_v2_debts', JSON.stringify(debts));
    localStorage.setItem('hisab_v2_budget', JSON.stringify(monthlyBudget));
  }, [transactions, debts, monthlyBudget]);

  const addTransaction = (tx: Omit<Transaction, 'id'>) => {
    const newTx = { ...tx, id: Date.now().toString() };
    setTransactions(prev => [newTx, ...prev]);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const addDebt = (debt: Omit<Debt, 'id'>) => {
    const newDebt = { ...debt, id: Date.now().toString() };
    setDebts(prev => [newDebt, ...prev]);
  };

  const deleteDebt = (id: string) => {
    setDebts(prev => prev.filter(d => d.id !== id));
  };

  const toggleDebtStatus = (id: string) => {
    setDebts(prev => prev.map(d => {
      if (d.id === id) {
        return { ...d, status: d.status === 'paid' ? 'unpaid' : 'paid' };
      }
      return d;
    }));
  };

  const updateBudget = (amount: number) => {
    setMonthlyBudget(amount);
  };

  return (
    <AppContext.Provider value={{
      transactions, debts, monthlyBudget, balance,
      addTransaction, deleteTransaction, addDebt, deleteDebt, toggleDebtStatus, updateBudget
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useAppContext must be used within AppProvider');
  return context;
}
