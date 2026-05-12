import React, { useState } from 'react';
import { Search, TrendingDown, Calendar, TrendingUp, Filter } from 'lucide-react';
import { Header } from '../layout/Header';
import { toBnNum, cn } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';
import { iconMap } from '../../lib/iconMap';
import { predefinedCategories } from '../modals/TransactionModal';
import { format, isSameDay, isYesterday, isToday, parseISO } from 'date-fns';
import { bn } from 'date-fns/locale';

export function AllTransactions() {
  const { transactions } = useAppContext();
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((s, t) => s + t.amount, 0);

  const daysWithTx = new Set(transactions.map(t => new Date(t.date).toDateString())).size;
  const dailyAverage = daysWithTx > 0 ? Math.round(totalExpense / daysWithTx) : 0;
  
  const highestExpense = expenses.length > 0 ? Math.max(...expenses.map(e => e.amount)) : 0;

  const filteredTxs = transactions.filter(t => {
    const matchesCategory = filter === 'all' || t.category === filter;
    const matchesSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Group by date string (YYYY-MM-DD)
  const groupedTxs: Record<string, typeof transactions> = {};
  filteredTxs.forEach(tx => {
    const dStr = tx.date.split('T')[0];
    if(!groupedTxs[dStr]) groupedTxs[dStr] = [];
    groupedTxs[dStr].push(tx);
  });

  const sortedDates = Object.keys(groupedTxs).sort((a,b) => new Date(b).getTime() - new Date(a).getTime());

  const getFormatDateLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    if (isToday(d)) return `আজ • ${format(d, 'EEEE')}`;
    if (isYesterday(d)) return `গতকাল • ${format(d, 'EEEE')}`;
    return format(d, 'dd MMM • EEEE');
  };

  const getGroupTotal = (txs: typeof transactions) => {
    return txs.reduce((sum, tx) => sum + (tx.type === 'expense' ? -tx.amount : tx.amount), 0);
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="লেনদেন" pageTitle="সকল হিসাব" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between md:block relative">
              <div>
                <p className="text-xs md:text-sm font-medium text-slate-500 mb-1 md:mb-4">মোট খরচ</p>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(totalExpense)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-0.5 md:mt-1">{toBnNum(expenses.length)}টি লেনদেন</p>
              </div>
              <div className="w-10 h-10 md:w-8 md:h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center md:absolute md:top-5 md:right-5">
                <TrendingDown className="w-5 h-5 md:w-4 md:h-4" />
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between md:block relative">
              <div>
                <p className="text-xs md:text-sm font-medium text-slate-500 mb-1 md:mb-4">দৈনিক গড়</p>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(dailyAverage)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-0.5 md:mt-1">{toBnNum(daysWithTx)} দিনে</p>
              </div>
              <div className="w-10 h-10 md:w-8 md:h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center md:absolute md:top-5 md:right-5">
                <Calendar className="w-5 h-5 md:w-4 md:h-4" />
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex items-center justify-between md:block relative">
              <div>
                <p className="text-xs md:text-sm font-medium text-slate-500 mb-1 md:mb-4">সর্বোচ্চ</p>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(highestExpense)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-0.5 md:mt-1">একদিনের সর্বোচ্চ</p>
              </div>
              <div className="w-10 h-10 md:w-8 md:h-8 rounded-full bg-yellow-50 text-yellow-500 flex items-center justify-center md:absolute md:top-5 md:right-5">
                <TrendingUp className="w-5 h-5 md:w-4 md:h-4" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 md:p-6 mt-2">
            <div className="flex flex-col md:flex-row md:justify-between md:items-center mb-4 md:mb-6 gap-4">
              <div>
                <h3 className="text-sm md:text-base font-bold text-slate-800">সকল লেনদেন</h3>
                <p className="text-[10px] md:text-xs text-slate-500 mt-0.5">তারিখ ও ধরন অনুযায়ী ফিল্টার করুন</p>
              </div>
              <div className="relative w-full md:w-64">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-slate-400" />
                </div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="খুঁজুন..."
                />
              </div>
            </div>

            <div className="flex gap-2 mb-8 overflow-x-auto pb-2 scrollbar-hide">
              <button 
                onClick={() => setFilter('all')}
                className={cn("px-4 py-1.5 text-xs font-semibold rounded-full whitespace-nowrap shadow-sm transition-colors", filter === 'all' ? "bg-blue-600 text-white" : "bg-white border text-slate-600 hover:bg-slate-50")}
              >সব ধরন</button>
              {predefinedCategories.map(cat => {
                const Icon = cat.icon;
                return (
                  <button 
                    key={cat.name}
                    onClick={() => setFilter(cat.name)}
                    className={cn(
                      "px-4 py-1.5 text-xs font-medium border rounded-full whitespace-nowrap flex items-center gap-1.5 transition-colors",
                      filter === cat.name ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    <Icon className={cn("w-3 h-3 text-[var(--tw-color)]")} style={{color: cat.colorCode}}/>
                    {cat.name}
                  </button>
                )
              })}
            </div>

            <div className="space-y-8">
              {sortedDates.map(dateStr => {
                const txs = groupedTxs[dateStr];
                const total = getGroupTotal(txs);
                return (
                  <div key={dateStr}>
                    <div className="flex justify-between text-xs font-semibold text-slate-500 border-b border-slate-100 pb-2 mb-4 uppercase tracking-wider">
                      <span>{getFormatDateLabel(dateStr)}</span>
                      <span className={total >= 0 ? "text-emerald-500" : "text-slate-500"}>{total >= 0 ? '+' : ''}৳{toBnNum(total)}</span>
                    </div>
                    <div className="space-y-4">
                      {txs.map((tx) => {
                        const catInfo = predefinedCategories.find(c => c.name === tx.category);
                        const IconComponent = catInfo?.icon || Filter;
                        return (
                          <div key={tx.id} className="flex items-center justify-between group py-1">
                            <div className="flex items-center gap-4">
                              <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center text-white")} style={{backgroundColor: catInfo?.colorCode || '#slate-500'}}>
                                <IconComponent className="w-5 h-5" />
                              </div>
                              <div>
                                <h4 className="text-sm font-bold text-slate-800">{tx.title}</h4>
                                <p className="text-xs text-slate-500 mt-0.5">{tx.category} • {format(new Date(tx.date), 'hh:mm a')}</p>
                              </div>
                            </div>
                            <span className={cn("font-bold", tx.type === 'expense' ? "text-red-500" : "text-emerald-500")}>
                              {tx.type === 'expense' ? '-' : '+'}৳{toBnNum(tx.amount)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
              {sortedDates.length === 0 && <p className="text-center text-slate-500 text-sm py-8">কোনো লেনদেন পাওয়া যায়নি।</p>}
            </div>
          </div>
          <div className="h-20"></div>
        </div>
      </div>
    </div>
  );
}
