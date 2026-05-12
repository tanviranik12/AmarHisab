import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useAppContext } from '../../context/AppContext';
import { Dashboard } from '../pages/Dashboard';
import { BudgetPlan } from '../pages/BudgetPlan';
import { DebtManagement } from '../pages/DebtManagement';
import { AllTransactions } from '../pages/AllTransactions';
import { AIAssistant } from '../pages/AIAssistant';

export function BudgetModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { monthlyBudget, updateBudget } = useAppContext();
  const [val, setVal] = useState(monthlyBudget.toString());

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBudget(Number(val));
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="বাজেট সম্পাদনা">
      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">মাসিক বাজেটের পরিমাণ</label>
          <input 
            type="number" 
            required
            value={val}
            onChange={(e) => setVal(e.target.value)}
            className="w-full text-2xl font-bold bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors">
          সেভ করুন
        </button>
      </form>
    </Modal>
  );
}

export function DebtModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const { addDebt } = useAppContext();
  const [type, setType] = useState<'i_owe' | 'i_owed'>('i_owe');
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const txDate = new Date(date);
    txDate.setHours(new Date().getHours());
    txDate.setMinutes(new Date().getMinutes());

    addDebt({
      name,
      amount: Number(amount),
      type,
      status: 'unpaid',
      date: txDate.toISOString(),
    });
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="নতুন দেনা-পাওনা">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
          <button 
            type="button"
            onClick={() => setType('i_owe')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'i_owe' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500'}`}
          >
            আমি ধার নিয়েছি
          </button>
          <button 
            type="button"
            onClick={() => setType('i_owed')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'i_owed' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
          >
            আমি ধার দিয়েছি
          </button>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">কার সাথে?</label>
          <input type="text" value={name} onChange={e=>setName(e.target.value)} required className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm" placeholder="নাম" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">তারিখ</label>
          <input 
            type="date" 
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">পরিমাণ (৳)</label>
          <input type="number" value={amount} onChange={e=>setAmount(e.target.value)} required className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm" />
        </div>
        <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors">
          যুক্ত করুন
        </button>
      </form>
    </Modal>
  );
}
