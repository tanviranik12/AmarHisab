import React from 'react';
import { Bell, Clock, Calendar } from 'lucide-react';
import { Header } from '../layout/Header';
import { useAppContext } from '../../context/AppContext';
import { toBnNum, cn } from '../../lib/utils';
import { format } from 'date-fns';

export function Reminders() {
  const { debts } = useAppContext();
  
  const unpaidDebts = debts.filter(d => d.status === 'unpaid');

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="রিমাইন্ডার" pageTitle="নোটিফিকেশন ও বকেয়া" />
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 md:p-6">
            <h3 className="text-sm md:text-base font-bold text-slate-800 mb-4 md:mb-6 flex items-center gap-2">
              <Bell className="w-5 h-5 text-blue-500" />
              আপনার রিমাইন্ডার
            </h3>
            
            <div className="space-y-4">
              {unpaidDebts.length > 0 ? unpaidDebts.map(debt => (
                <div key={debt.id} className="p-3 md:p-4 rounded-xl border border-slate-100 bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-3 md:gap-0">
                  <div className="flex gap-3 md:gap-4 items-center">
                    <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0", debt.type === 'i_owe' ? "bg-red-100 text-red-600" : "bg-emerald-100 text-emerald-600")}>
                      <Clock className="w-4 h-4 md:w-5 md:h-5" />
                    </div>
                    <div>
                      <h4 className="text-xs md:text-sm font-bold text-slate-800">
                        {debt.type === 'i_owe' ? `আপনি ${debt.name}-কে দিবেন` : `${debt.name} আপনাকে দিবে`}
                      </h4>
                      <p className="text-[10px] md:text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        নিবন্ধিত: {(()=>{
                          const d = new Date(debt.date);
                          return isNaN(d.getTime()) ? debt.date : format(d, 'dd MMM yyyy');
                        })()} {debt.dueDate ? `• মেয়াদ: ${debt.dueDate}` : ''}
                      </p>
                    </div>
                  </div>
                  <div className={cn("text-base md:text-lg font-bold self-end md:self-auto", debt.type === 'i_owe' ? "text-red-500" : "text-emerald-500")}>
                    ৳{toBnNum(debt.amount)}
                  </div>
                </div>
              )) : (
                <div className="text-center py-10">
                  <p className="text-slate-500 text-[10px] md:text-xs lg:text-sm">কোনো বকেয়া রিমাইন্ডার নেই।</p>
                </div>
              )}
            </div>
            <div className="h-10 md:h-0"></div>
          </div>
        </div>
      </div>
    </div>
  );
}
