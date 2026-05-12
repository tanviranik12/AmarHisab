import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Header } from '../layout/Header';
import { toBnNum, cn } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';
import { DebtModal } from '../modals/OtherModals';
import { DebtType } from '../../types';
import { format } from 'date-fns';

export function DebtManagement() {
  const { debts, toggleDebtStatus } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'i_owe' | 'i_owed'>('all');

  const unpaidIOwe = debts.filter(d => d.type === 'i_owe' && d.status === 'unpaid');
  const unpaidIOwed = debts.filter(d => d.type === 'i_owed' && d.status === 'unpaid');
  
  const iOweAmount = unpaidIOwe.reduce((sum, d) => sum + d.amount, 0);
  const peopleOweMeAmount = unpaidIOwed.reduce((sum, d) => sum + d.amount, 0);
  const netAmount = peopleOweMeAmount - iOweAmount;

  const filteredDebts = debts.filter(d => filter === 'all' ? true : d.type === filter);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="দেনা-পাওনা" pageTitle="ধার-পরিচালনা" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
          
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 md:flex-[2] bg-red-500 rounded-xl p-6 text-white relative overflow-hidden flex flex-col justify-center min-h-[140px] shadow-sm">
              <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-white/10 rounded-full"></div>
              <p className="text-red-50 text-sm font-medium mb-2">আমি ধার নিয়েছি</p>
              <p className="text-3xl md:text-4xl font-bold tracking-tight mb-2">৳{toBnNum(iOweAmount)}</p>
              <p className="text-red-100 text-xs">{toBnNum(unpaidIOwe.length)} জন ব্যক্তির কাছে দিতে হবে</p>
            </div>
            
            <div className="flex-1 md:flex-[2] bg-emerald-500 rounded-xl p-6 text-white relative overflow-hidden flex flex-col justify-center min-h-[140px] shadow-sm">
              <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-white/10 rounded-full"></div>
              <p className="text-emerald-50 text-sm font-medium mb-2">আমি ধার দিয়েছি</p>
              <p className="text-3xl md:text-4xl font-bold tracking-tight mb-2">৳{toBnNum(peopleOweMeAmount)}</p>
              <p className="text-emerald-100 text-xs">{toBnNum(unpaidIOwed.length)} জন ব্যক্তির কাছে থেকে পাব</p>
            </div>

            <div className="flex-1 bg-white rounded-xl p-6 border border-slate-100 shadow-sm flex flex-col justify-center relative">
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>
              </div>
              <p className="text-sm font-medium text-slate-500 mb-2">নেট পাওনা</p>
              <p className={cn("text-2xl font-bold tracking-tight mb-1", netAmount >= 0 ? "text-teal-600" : "text-red-600")}>
                ৳{toBnNum(Math.abs(netAmount))}
              </p>
              <p className="text-xs text-slate-400">{netAmount >= 0 ? 'মোট পাওনা বেশি' : 'মোট দেনা বেশি'}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm md:text-base font-bold text-slate-800">দেনা-পাওনার তালিকা</h3>
                <p className="text-[10px] md:text-xs text-slate-500">আপনার সকল ব্যক্তিগত লেনদেন</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] md:text-xs font-semibold px-3 md:px-4 py-2 md:py-2.5 rounded-lg flex items-center gap-1 md:gap-1.5 transition-colors shadow-sm"
              >
                <Plus className="w-3 h-3 md:w-4 md:h-4" />
                নতুন যোগ করুন
              </button>
            </div>

            <div className="flex gap-2 mb-8 bg-slate-50 p-1 rounded-lg w-full md:w-fit border border-slate-100 overflow-x-auto scrollbar-hide">
              <button 
                onClick={() => setFilter('all')}
                className={cn("flex-1 md:flex-none px-4 md:px-5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap", filter === 'all' ? "bg-white text-slate-800 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700")}
              >সব</button>
              <button 
                onClick={() => setFilter('i_owe')}
                className={cn("flex-1 md:flex-none px-4 md:px-5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap", filter === 'i_owe' ? "bg-white text-slate-800 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700")}
              >ধার নেওয়া</button>
              <button 
                onClick={() => setFilter('i_owed')}
                className={cn("flex-1 md:flex-none px-4 md:px-5 py-1.5 text-xs md:text-sm font-medium rounded-md transition-colors whitespace-nowrap", filter === 'i_owed' ? "bg-white text-slate-800 shadow-sm border border-slate-200" : "text-slate-500 hover:text-slate-700")}
              >ধার দেওয়া</button>
            </div>

            <div className="space-y-3 md:space-y-4">
              {filteredDebts.length > 0 ? filteredDebts.map((debt) => (
                <div key={debt.id} className="flex items-center justify-between p-3 md:p-4 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100">
                  <div className="flex items-center gap-3 md:gap-4">
                    <div className={cn(
                      "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center text-white font-bold text-xs md:text-sm",
                      debt.type === 'i_owed' ? "bg-emerald-500" : "bg-blue-500",
                      debt.status === 'paid' && "bg-slate-300"
                    )}>
                      {debt.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className={cn("text-xs md:text-sm font-bold", debt.status === 'paid' ? "text-slate-500 line-through" : "text-slate-800")}>{debt.name}</h4>
                      <p className="text-[10px] md:text-xs text-slate-500 mt-0.5">{(()=>{
                        const d = new Date(debt.date);
                        return isNaN(d.getTime()) ? debt.date : format(d, 'dd MMM yyyy');
                      })()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 md:gap-6">
                    <div className={cn(
                      "font-bold text-sm md:text-base text-right",
                      debt.status === 'paid' ? "text-slate-400" : (debt.type === 'i_owed' ? "text-emerald-500" : "text-red-500")
                    )}>
                      {debt.type === 'i_owed' ? '+' : '-'}৳{toBnNum(Math.abs(debt.amount))}
                    </div>
                    <button 
                      onClick={() => toggleDebtStatus(debt.id)}
                      className={cn(
                        "px-3 md:px-4 py-1.5 border rounded-lg text-[10px] md:text-xs font-semibold shadow-sm transition-colors",
                        debt.status === 'paid' ? "border-emerald-200 text-emerald-600 bg-emerald-50 hover:bg-emerald-100" : "border-slate-200 text-slate-600 hover:bg-slate-100 bg-white"
                      )}
                    >
                      {debt.status === 'paid' ? 'সম্পন্ন' : 'মিটানো'}
                    </button>
                  </div>
                </div>
              )) : (
                <p className="text-xs md:text-sm text-slate-500 text-center py-8">কোনো হিসাব নেই।</p>
              )}
            </div>
          </div>
          
          <div className="h-10 md:h-20"></div>
        </div>
      </div>
      
      <DebtModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}
