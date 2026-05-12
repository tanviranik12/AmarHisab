import React, { useState } from 'react';
import { Target, Edit } from 'lucide-react';
import { Header } from '../layout/Header';
import { toBnNum } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';
import { BudgetModal } from '../modals/OtherModals';
import { predefinedCategories } from '../modals/TransactionModal';

export function BudgetPlan() {
  const { transactions, monthlyBudget } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);
  const remainingBudget = monthlyBudget - totalExpense;
  const budgetUsedPercent = monthlyBudget ? Math.min(100, Math.round((totalExpense / monthlyBudget) * 100)) : 0;

  const expenseCategories = predefinedCategories.map(cat => {
    return {
      name: cat.name,
      color: cat.colorCode,
      value: expenses.filter(e => e.category === cat.name).reduce((sum, e) => sum + e.amount, 0)
    }
  }).filter(c => c.value > 0).sort((a,b) => b.value - a.value);

  const today = new Date();
  const remainingDays = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate() - today.getDate();

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="বাজেট" pageTitle="মাসিক পরিকল্পনা" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
          
          <div className="bg-white rounded-xl p-4 md:p-6 border border-slate-100 shadow-sm">
            <div className="flex justify-between items-start mb-6 md:mb-8">
              <div>
                <h3 className="text-sm md:text-base font-bold text-slate-800">এই মাসের বাজেট</h3>
                <p className="text-[10px] md:text-xs text-slate-500">চলতি মাস</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] md:text-xs font-semibold px-3 md:px-4 py-2 md:py-2.5 rounded-lg flex items-center gap-1 md:gap-1.5 transition-colors shadow-sm"
              >
                <Edit className="w-3 h-3 md:w-4 md:h-4" />
                বাজেট সম্পাদনা
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-8 mb-6 md:mb-8">
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">মোট বাজেট</p>
                <p className="text-3xl font-bold text-slate-800 tracking-tight">৳{toBnNum(monthlyBudget)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">খরচ হয়েছে</p>
                <p className="text-3xl font-bold text-red-500 tracking-tight">৳{toBnNum(totalExpense)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 font-medium mb-1">বাকি আছে</p>
                <p className="text-3xl font-bold text-teal-600 tracking-tight">৳{toBnNum(remainingBudget)}</p>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-medium text-slate-500 mb-2">
                <span>{toBnNum(budgetUsedPercent)}% ব্যবহৃত</span>
                <span>{toBnNum(remainingDays)} দিন বাকি</span>
              </div>
              <div className="h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-teal-500 rounded-full transition-all" 
                  style={{ width: `${budgetUsedPercent}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl p-6 border border-slate-100 shadow-sm">
            <div className="mb-6">
              <h3 className="text-base font-bold text-slate-800">শ্রেণী অনুযায়ী খরচ</h3>
              <p className="text-xs text-slate-500">প্রতিটি ধরনের খরচের বিশ্লেষণ</p>
            </div>

            <div className="space-y-6">
              {expenseCategories.map((cat, idx) => {
                // Approximate budget allocation per category just for presentation
                const subBudget = Math.max(cat.value * 1.5, monthlyBudget * 0.2); 
                const percent = Math.min(100, Math.round((cat.value / subBudget) * 100));
                
                return (
                  <div key={idx}>
                    <div className="flex justify-between items-center mb-2">
                      <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></span>
                        {cat.name} <span className="text-[10px] text-slate-400 font-normal">{toBnNum(percent)}%</span>
                      </div>
                      <div className="text-sm font-bold text-slate-800">
                        ৳{toBnNum(cat.value)} <span className="text-xs text-slate-400 font-normal">/ ৳{toBnNum(Math.round(subBudget))}</span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ width: `${percent}%`, backgroundColor: cat.color }}
                      ></div>
                    </div>
                  </div>
                );
              })}
              {expenseCategories.length === 0 && <p className="text-sm text-slate-500 text-center py-4">কোনো খরচ নেই।</p>}
            </div>
          </div>
          
          <div className="h-20"></div>
        </div>
      </div>
      
      <BudgetModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
