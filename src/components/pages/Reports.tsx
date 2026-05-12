import React from 'react';
import { PieChart, List, FileText } from 'lucide-react';
import { Header } from '../layout/Header';
import { useAppContext } from '../../context/AppContext';
import { predefinedCategories } from '../modals/TransactionModal';
import { toBnNum } from '../../lib/utils';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

export function Reports() {
  const { transactions } = useAppContext();
  
  const expenses = transactions.filter(t => t.type === 'expense');
  
  const categoryData = predefinedCategories.map(cat => {
    const value = expenses.filter(e => e.category === cat.name).reduce((sum, e) => sum + e.amount, 0);
    return { name: cat.name, value, color: cat.colorCode };
  }).filter(c => c.value > 0);

  const total = categoryData.reduce((s, c) => s + c.value, 0);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="প্রতিবেদন" pageTitle="আর্থিক বিশ্লেষণ" />
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
          <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-6 md:gap-8">
            <div className="w-48 h-48 md:w-64 md:h-64 relative flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPie>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                    stroke="none"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `৳${toBnNum(value as number)}`} />
                </RechartsPie>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">মোট খরচ</span>
                <span className="text-xl font-bold text-slate-800 tracking-tight">৳{toBnNum(total)}</span>
              </div>
            </div>
            
            <div className="flex-1 w-full">
              <h3 className="text-base font-bold text-slate-800 mb-4">ক্যাটাগরি অনুযায়ী খরচ</h3>
              <div className="space-y-4">
                {categoryData.sort((a,b)=>b.value-a.value).map(cat => (
                  <div key={cat.name}>
                    <div className="flex justify-between items-center mb-1 text-sm text-slate-700">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{backgroundColor: cat.color}}></div>
                        <span className="font-medium">{cat.name}</span>
                      </div>
                      <span className="font-bold">৳{toBnNum(cat.value)}</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full rounded-full" style={{width: `${(cat.value/total)*100}%`, backgroundColor: cat.color}}></div>
                    </div>
                  </div>
                ))}
                {categoryData.length === 0 && (
                  <p className="text-sm text-slate-500">কোনো খরচের ডেটা নেই।</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
