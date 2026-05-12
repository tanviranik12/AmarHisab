import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { useAppContext } from '../../context/AppContext';
import { TxType } from '../../types';

export const predefinedCategories = [
  { name: 'বাড়িভাড়া', icon: 'Home', color: 'bg-yellow-100 text-yellow-600', colorCode: '#FCD34D' },
  { name: 'শিক্ষা', icon: 'BookOpen', color: 'bg-purple-100 text-purple-500', colorCode: '#A78BFA' },
  { name: 'কেনাকাটা', icon: 'ShoppingBag', color: 'bg-pink-100 text-pink-500', colorCode: '#F472B6' },
  { name: 'বিল', icon: 'Lightbulb', color: 'bg-blue-100 text-blue-500', colorCode: '#e37e5c' },
  { name: 'খাবার', icon: 'Utensils', color: 'bg-red-100 text-red-500', colorCode: '#F87171' },
  { name: 'যাতায়াত', icon: 'Bus', color: 'bg-cyan-100 text-cyan-500', colorCode: '#CBD5E1' },
  { name: 'চিকিৎসা', icon: 'Stethoscope', color: 'bg-emerald-100 text-emerald-500', colorCode: '#34D399' },
  { name: 'অন্যান্য', icon: 'Coffee', color: 'bg-slate-100 text-slate-500', colorCode: '#9CA3AF' },
];

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TransactionModal({ isOpen, onClose }: TransactionModalProps) {
  const { addTransaction } = useAppContext();
  const [type, setType] = useState<TxType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [categoryName, setCategoryName] = useState('খাবার');

  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !amount) return;

    let catMatch = predefinedCategories.find(c => c.name === categoryName);
    if (!catMatch && type === 'income') {
      catMatch = { name: 'আয়', icon: 'Coins', color: 'bg-teal-100 text-teal-600', colorCode: '#2DD4BF' };
    }

    const txDate = new Date(date);
    txDate.setHours(new Date().getHours());
    txDate.setMinutes(new Date().getMinutes());

    addTransaction({
      title,
      amount: Number(amount),
      type,
      category: categoryName,
      date: txDate.toISOString(),
      icon: catMatch?.icon || 'Coins',
      color: catMatch?.color || 'bg-slate-100 text-slate-500'
    });
    
    setTitle('');
    setAmount('');
    setDate(new Date().toISOString().split('T')[0]);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="নতুন লেনদেন">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex gap-2 p-1 bg-slate-100 rounded-lg">
          <button 
            type="button"
            onClick={() => setType('expense')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'expense' ? 'bg-white text-red-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            খরচ
          </button>
          <button 
            type="button"
            onClick={() => setType('income')}
            className={`flex-1 py-2 text-sm font-semibold rounded-md transition-all ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            আয়
          </button>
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
          <input 
            type="number" 
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-2xl font-bold bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="0.00"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-500 mb-1">বিবরণ</label>
          <input 
            type="text" 
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="যেমন: দুপুরের খাবার"
          />
        </div>

        {type === 'expense' && (
          <div>
            <label className="block text-xs font-semibold text-slate-500 mb-1">ক্যাটাগরি</label>
            <select 
              value={categoryName}
              onChange={(e) => setCategoryName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {predefinedCategories.map(c => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>
        )}

        <button 
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-colors mt-2"
        >
          সংরক্ষণ করুন
        </button>
      </form>
    </Modal>
  );
}
