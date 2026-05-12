import React, { useState } from 'react';
import { 
  ArrowUpRight, ArrowDownRight, ArrowRight, TrendingDown,
  Target, ChevronRight, Sparkles, ShoppingBag, Utensils, Bus, Lightbulb, BookOpen, Coffee
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { cn, toBnNum } from '../../lib/utils';
import { Header } from '../layout/Header';
import { useAppContext } from '../../context/AppContext';
import { BudgetModal } from '../modals/OtherModals';
import { iconMap } from '../../lib/iconMap';
import { predefinedCategories } from '../modals/TransactionModal';
import { format, subDays, isSameDay } from 'date-fns';

export function Dashboard() {
  const { transactions, debts, monthlyBudget, balance } = useAppContext();
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);

  // Derived Data
  const expenses = transactions.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const remainingBudget = monthlyBudget - totalExpense;
  const budgetUsedPercent = monthlyBudget ? Math.min(100, Math.round((totalExpense / monthlyBudget) * 100)) : 0;
  
  const unpaidIOwe = debts.filter(d => d.type === 'i_owe' && d.status === 'unpaid');
  const unpaidIOwed = debts.filter(d => d.type === 'i_owed' && d.status === 'unpaid');
  const iOweAmount = unpaidIOwe.reduce((sum, d) => sum + d.amount, 0);
  const peopleOweMeAmount = unpaidIOwed.reduce((sum, d) => sum + d.amount, 0);

  const today = new Date();
  const todayExpense = expenses.filter(t => isSameDay(new Date(t.date), today)).reduce((sum, t) => sum + t.amount, 0);
  const dailyAverage = today.getDate() > 0 ? Math.round(totalExpense / today.getDate()) : 0;

  // Weekly Chart Data
  const weeklyExpenses = Array.from({length: 7}).map((_, i) => {
    const d = subDays(today, 6 - i);
    const dayAmount = expenses.filter(t => isSameDay(new Date(t.date), d)).reduce((sum, t) => sum + t.amount, 0);
    return { day: format(d, 'EEE'), amount: dayAmount };
  });

  // Expense Categories Data
  const expenseCategories = predefinedCategories.map(cat => ({
    name: cat.name,
    color: cat.colorCode,
    value: expenses.filter(e => e.category === cat.name).reduce((sum, e) => sum + e.amount, 0)
  })).filter(c => c.value > 0).sort((a,b) => b.value - a.value);

  const recentTxs = transactions.slice(0, 5);

  const dynamicSuggestions = [];
  if (budgetUsedPercent >= 90) {
    dynamicSuggestions.push({ id: 1, title: 'সাবধান! বাজেট শেষ পর্যায়ে', description: `আপনি ইতিমধ্যেই আপনার মাসিক বাজেটের ${toBnNum(budgetUsedPercent)}% ব্যবহার করেছেন।`, type: 'warning' });
  } else if (budgetUsedPercent === 0 && monthlyBudget > 0) {
    dynamicSuggestions.push({ id: 1, title: 'নতুন মাস, নতুন শুরু', description: `এখনো কোনো খরচ হয়নি। ভালোভাবে বাজেট মেনে চলুন।`, type: 'info' });
  } else if (monthlyBudget === 0) {
    dynamicSuggestions.push({ id: 1, title: 'বাজেট সেট করুন', description: `আপনার খরচ নিয়ন্ত্রণে রাখতে প্রথমে একটি মাসিক বাজেট সেট করুন।`, type: 'info' });
  } else {
    dynamicSuggestions.push({ id: 1, title: 'বাজেট ট্র্যাকিং', description: `আপনি মাসিক বাজেটের ${toBnNum(budgetUsedPercent)}% ব্যবহার করেছেন।`, type: 'info' });
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="ড্যাশবোর্ড" pageTitle="স্বাগতম, রাহুল" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-5xl mx-auto space-y-4 md:space-y-6">
          
          <div className="bg-blue-600 rounded-2xl p-6 text-white shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
            
            <div className="relative z-10 flex flex-col md:flex-row md:justify-between items-start gap-4 md:gap-0">
              <div>
                <p className="text-blue-100 text-sm font-medium mb-1">অবশিষ্ট বাজেট • {new Intl.DateTimeFormat('bn-BD', { month: 'long', year: 'numeric' }).format(today)}</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-bold">৳</span>
                  <span className="text-4xl md:text-5xl font-bold tracking-tight">{toBnNum(remainingBudget)}</span>
                </div>
                <div className="text-blue-200 text-sm mt-2 md:mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span>মাসিক বাজেট: ৳{toBnNum(monthlyBudget)}</span>
                  <span className="hidden md:inline">•</span>
                  <span>বর্তমান ব্যালেন্স: ৳{toBnNum(balance)}</span>
                </div>
              </div>
              
              <button 
                onClick={() => setIsBudgetModalOpen(true)}
                className="bg-white/20 w-full md:w-auto justify-center hover:bg-white/30 transition-colors text-white text-xs font-medium px-4 py-2 rounded-lg flex items-center gap-1.5 backdrop-blur-sm"
              >
                <Target className="w-4 h-4" />
                বাজেট সম্পাদনা
              </button>
            </div>
            
            <div className="mt-6 md:mt-8 relative z-10">
              <div className="flex justify-between text-[10px] md:text-xs font-medium text-blue-100 mb-2">
                <span>আজকের খরচ<br/><span className="text-white text-sm md:text-base font-bold">৳{toBnNum(todayExpense)}</span></span>
                <span>দৈনিক গড়<br/><span className="text-white text-sm md:text-base font-bold">৳{toBnNum(dailyAverage)}</span></span>
                <span className="text-right">বাজেট ব্যবহার<br/><span className="text-white text-sm md:text-base font-bold">{toBnNum(budgetUsedPercent)}%</span></span>
              </div>
              <div className="h-2 md:h-2.5 bg-blue-800/50 rounded-full overflow-hidden">
                <div className="h-full bg-teal-400 rounded-full transition-all" style={{ width: `${budgetUsedPercent}%` }}></div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <p className="text-xs md:text-sm font-medium text-slate-500">মোট খরচ</p>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                  <TrendingDown className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </div>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(totalExpense)}</span></p>
                <p className="text-[10px] md:text-xs text-red-500 font-medium mt-1 flex items-center gap-1">
                  <ArrowUpRight className="w-3 h-3 inline" /> {toBnNum(budgetUsedPercent)}% বাজেটের
                </p>
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <p className="text-xs md:text-sm font-medium text-slate-500">মাসিক বাজেট</p>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-blue-50 text-blue-500 flex items-center justify-center">
                  <Target className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </div>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(monthlyBudget)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-1">চলতি মাস</p>
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <p className="text-xs md:text-sm font-medium text-slate-500">আমি ধার নিয়েছি</p>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-orange-50 text-orange-500 flex items-center justify-center">
                  <ArrowDownRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </div>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(iOweAmount)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-1">{toBnNum(unpaidIOwe.length)} জন ব্যক্তির কাছে</p>
              </div>
            </div>

            <div className="bg-white p-4 md:p-5 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
              <div className="flex justify-between items-start mb-3 md:mb-4">
                <p className="text-xs md:text-sm font-medium text-slate-500">আমি ধার দিয়েছি</p>
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-green-50 text-green-500 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </div>
              </div>
              <div>
                <p className="text-xl md:text-2xl font-bold text-slate-800">৳ <span className="tracking-tight">{toBnNum(peopleOweMeAmount)}</span></p>
                <p className="text-[10px] md:text-xs text-slate-400 mt-1">{toBnNum(unpaidIOwed.length)} জন ব্যক্তিকে</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col">
              <div className="flex justify-between items-end mb-4 md:mb-6">
                <div>
                  <h3 className="text-sm md:text-base font-bold text-slate-800">সাপ্তাহিক খরচ</h3>
                  <p className="text-[10px] md:text-xs text-slate-500 mt-0.5">গত ৭ দিনের খরচের চিত্র</p>
                </div>
              </div>
              
              <div className="flex-1 min-h-[160px] md:min-h-[200px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={weeklyExpenses} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 500 }} dy={10} />
                    <RechartsTooltip cursor={{fill: '#f1f5f9'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} formatter={(value) => [`৳${toBnNum(value as number)}`, 'খরচ']} />
                    <Bar dataKey="amount" fill="#e37e5c" radius={[4, 4, 4, 4]} barSize={20} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col">
              <h3 className="text-sm md:text-base font-bold text-slate-800 mb-0.5">খরচের ধরন</h3>
              <p className="text-[10px] md:text-xs text-slate-500 mb-4 md:mb-6">এই মাসে শ্রেণী অনুযায়ী</p>
              
              <div className="flex flex-col md:flex-row items-center flex-1 gap-4 md:gap-6">
                <div className="w-32 h-32 md:w-40 md:h-40 relative flex-shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={expenseCategories} cx="50%" cy="50%" innerRadius={45} outerRadius={60} paddingAngle={2} dataKey="value" stroke="none">
                        {expenseCategories.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-[8px] md:text-[10px] text-slate-400 font-medium uppercase tracking-wider">মোট</span>
                    <span className="text-xs md:text-sm font-bold text-slate-800">৳{toBnNum(totalExpense)}</span>
                  </div>
                </div>

                <div className="flex-1 grid grid-cols-2 gap-x-2 gap-y-2 w-full">
                  {expenseCategories.slice(0, 8).map((category, idx) => (
                    <div key={idx} className="flex items-center gap-1.5 md:gap-2">
                       <span className="w-2.5 h-2.5 md:w-3 md:h-3 rounded-full flex-shrink-0" style={{ backgroundColor: category.color }}></span>
                       <span className="text-[10px] md:text-xs font-medium text-slate-600 truncate">{category.name}</span>
                    </div>
                  ))}
                  {expenseCategories.length === 0 && <span className="text-[10px] md:text-xs text-slate-400">কোনো খরচ নেই</span>}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 md:w-4 md:h-4" />
                </div>
                <div>
                  <h3 className="text-sm md:text-base font-bold text-slate-800 leading-tight">AI পরামর্শ</h3>
                  <p className="text-[10px] md:text-xs text-slate-500">আপনার খরচের ধরন বিশ্লেষণ করে তৈরি</p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 md:space-y-3">
              {dynamicSuggestions.map((suggestion) => (
                <div key={suggestion.id} className={cn("p-3 md:p-4 rounded-xl flex gap-2 md:gap-3 items-start", suggestion.type === 'warning' ? "bg-amber-50" : "bg-blue-50")}>
                  <div className={cn("w-5 h-5 md:w-6 md:h-6 rounded-md flex items-center justify-center mt-0.5 shrink-0", suggestion.type === 'warning' ? "bg-amber-500 text-white" : "bg-blue-500 text-white")}>
                    <TrendingDown className="w-3 h-3 md:w-3.5 md:h-3.5" />
                  </div>
                  <div>
                    <h4 className={cn("text-xs md:text-sm font-bold mb-0.5 md:mb-1", suggestion.type === 'warning' ? "text-amber-900" : "text-blue-900")}>{suggestion.title}</h4>
                    <p className={cn("text-[10px] md:text-xs leading-relaxed", suggestion.type === 'warning' ? "text-amber-800/80" : "text-blue-800/80")}>{suggestion.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm">
              <div className="flex justify-between items-center mb-4 md:mb-5">
                <div>
                  <h3 className="text-sm md:text-base font-bold text-slate-800 leading-tight">সাম্প্রতিক হিসাব</h3>
                  <p className="text-[10px] md:text-xs text-slate-500">সর্বশেষ লেনদেনসমূহ</p>
                </div>
              </div>

              <div className="space-y-3 md:space-y-4">
                {recentTxs.map((tx) => {
                  const IconComponent = iconMap[tx.icon] || ShoppingBag;
                  const d = new Date(tx.date);
                  return (
                    <div key={tx.id} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 md:gap-3">
                        <div className={cn("w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center", tx.color)}>
                          <IconComponent className="w-4 h-4 md:w-5 md:h-5" />
                        </div>
                        <div>
                          <p className="text-xs md:text-sm font-bold text-slate-800">{tx.title}</p>
                          <p className="text-[9px] md:text-[11px] text-slate-500">{tx.category} • {format(d, 'dd MMM, hh:mm a')}</p>
                        </div>
                      </div>
                      <span className={cn("text-xs md:text-sm font-bold", tx.type === 'expense' ? 'text-red-500' : 'text-emerald-500')}>
                        {tx.type === 'expense' ? '-' : '+'}৳{toBnNum(tx.amount)}
                      </span>
                    </div>
                  );
                })}
                {recentTxs.length === 0 && <p className="text-[10px] md:text-sm text-slate-500 text-center py-4">কোনো লেনদেন নেই</p>}
              </div>
            </div>

            <div className="bg-white p-4 md:p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col">
              <div className="flex justify-between items-center mb-4 md:mb-5">
                <div>
                  <h3 className="text-sm md:text-base font-bold text-slate-800 leading-tight">দেনা-পাওনা</h3>
                  <p className="text-[10px] md:text-xs text-slate-500">সাম্প্রতিক ধার-পরিচালনা</p>
                </div>
              </div>
              
              <div className="flex-1 flex flex-col md:flex-row gap-3 md:gap-4">
                <div className="flex-1 bg-red-500 rounded-xl p-3 md:p-4 text-white relative overflow-hidden flex flex-col justify-center shadow-inner">
                  <div className="absolute -bottom-6 -right-6 md:-bottom-8 md:-right-8 w-20 h-20 md:w-24 md:h-24 bg-white/10 rounded-full"></div>
                  <p className="text-red-100 text-[10px] md:text-xs font-medium mb-0.5 md:mb-1">আমি ধার নিয়েছি</p>
                  <p className="text-xl md:text-2xl font-bold mb-0.5 md:mb-1">৳{toBnNum(iOweAmount)}</p>
                  <p className="text-red-200 text-[9px] md:text-[10px]">{toBnNum(unpaidIOwe.length)} জনের কাছে</p>
                </div>
                <div className="flex-1 bg-emerald-500 rounded-xl p-3 md:p-4 text-white relative overflow-hidden flex flex-col justify-center shadow-inner">
                  <div className="absolute -bottom-6 -right-6 md:-bottom-8 md:-right-8 w-20 h-20 md:w-24 md:h-24 bg-white/10 rounded-full"></div>
                  <p className="text-emerald-100 text-[10px] md:text-xs font-medium mb-0.5 md:mb-1">আমি ধার দিয়েছি</p>
                  <p className="text-xl md:text-2xl font-bold mb-0.5 md:mb-1">৳{toBnNum(peopleOweMeAmount)}</p>
                  <p className="text-emerald-200 text-[9px] md:text-[10px]">{toBnNum(unpaidIOwed.length)} জনকে</p>
                </div>
              </div>
            </div>

          </div>
          
          <div className="h-10 md:h-20"></div>
        </div>
      </div>
      
      <BudgetModal isOpen={isBudgetModalOpen} onClose={() => setIsBudgetModalOpen(false)} />
    </div>
  );
}
