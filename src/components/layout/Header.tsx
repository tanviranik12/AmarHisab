import React, { useEffect, useState, useRef } from 'react';
import { Search, Bell, User, X, TrendingDown, Target, Zap, TrendingUp, AlertTriangle } from 'lucide-react';
import { toBnNum, cn } from '../../lib/utils';
import { format } from 'date-fns';
import { auth, onAuthStateChanged } from '../../lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';
import { useAppContext } from '../../context/AppContext';
import { iconMap } from '../../lib/iconMap';

interface HeaderProps {
  moduleName: string;
  pageTitle: string;
}

export function Header({ moduleName, pageTitle }: HeaderProps) {
  const currentMonth = new Intl.DateTimeFormat('bn-BD', { month: 'long', year: 'numeric' }).format(new Date());
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const { transactions, debts, monthlyBudget } = useAppContext();
  
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) setIsSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) setIsNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Notifications calculation
  const today = new Date();
  const cMonth = today.getMonth();
  const cYear = today.getFullYear();
  const thisMonthTxs = transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === cMonth && d.getFullYear() === cYear;
  });
  const expenses = thisMonthTxs.filter(t => t.type === 'expense');
  const totalExpense = expenses.reduce((sum, t) => sum + t.amount, 0);
  const budgetUsedPercent = monthlyBudget > 0 ? Math.round((totalExpense / monthlyBudget) * 100) : 0;

  const notifications = [];

  if (budgetUsedPercent >= 90) {
    notifications.push({ id: 'budget-warning', title: 'সাবধান! বাজেট শেষ পর্যায়ে', description: `আপনি ইতিমধ্যেই আপনার মাসিক বাজেটের ${toBnNum(budgetUsedPercent)}% ব্যবহার করেছেন।`, type: 'warning', icon: TrendingDown, color: 'bg-amber-100 text-amber-600' });
  } else if (budgetUsedPercent === 0 && monthlyBudget > 0) {
    notifications.push({ id: 'budget-info-1', title: 'নতুন মাস, নতুন শুরু', description: `এখনো কোনো খরচ হয়নি। ভালোভাবে বাজেট মেনে চলুন।`, type: 'info', icon: Zap, color: 'bg-blue-100 text-blue-600' });
  } else if (monthlyBudget === 0) {
    notifications.push({ id: 'budget-info-2', title: 'বাজেট সেট করুন', description: `আপনার খরচ নিয়ন্ত্রণে রাখতে প্রথমে একটি মাসিক বাজেট সেট করুন।`, type: 'info', icon: Target, color: 'bg-blue-100 text-blue-600' });
  } else {
    notifications.push({ id: 'budget-info-3', title: 'বাজেট ট্র্যাকিং', description: `আপনি মাসিক বাজেটের ${toBnNum(budgetUsedPercent)}% ব্যবহার করেছেন।`, type: 'info', icon: TrendingUp, color: 'bg-emerald-100 text-emerald-600' });
  }

  debts.filter(d => d.status === 'unpaid').forEach(d => {
    let debtDate = d.dueDate ? new Date(d.dueDate) : new Date(d.date);
    if (isNaN(debtDate.getTime())) {
      // Best effort fallback
      debtDate = today;
    }
    const diffTime = today.getTime() - debtDate.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (d.dueDate && diffDays > 0) {
      notifications.push({ id: `debt-${d.id}`, title: 'বকেয়া পরিশোধের সময় পেরিয়েছে', description: `${d.name}-এর কাছে ${d.type === 'i_owe' ? 'দেনা' : 'পাওনা'} ৳${toBnNum(d.amount)}। পরিশোধের শেষ তারিখ ছিল ${format(debtDate, 'dd MMM yyyy')}।`, type: 'warning', icon: AlertTriangle, color: 'bg-red-100 text-red-600' });
    } else if (!d.dueDate && diffDays >= 2) {
      notifications.push({ id: `debt-${d.id}-${diffDays}`, title: 'বকেয়া রিমাইন্ডার', description: `${d.name}-এর হিসাবটি ${toBnNum(diffDays)} দিন ধরে বকেয়া আছে। দ্রুত পরিশোধের অনুরোধ করা হচ্ছে। পরিমাণ: ৳${toBnNum(d.amount)}।`, type: 'alert', icon: Bell, color: 'bg-orange-100 text-orange-600' });
    }
  });

  const hasUnread = notifications.length > 0;

  const searchResults = transactions.filter(t => 
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    t.category.toLowerCase().includes(searchQuery.toLowerCase())
  ).slice(0, 5);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 relative z-20">
      <div className="flex items-center gap-3">
        <div className="md:hidden w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
          <img src="/logo.png" alt="Amar Hisab Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.classList.remove('hidden'); }} />
          <div className="hidden w-full h-full bg-teal-600 text-white font-bold text-lg leading-none justify-center items-center pt-1">আ</div>
        </div>
        <div>
          <div className="text-[10px] md:text-xs font-semibold text-blue-600 mb-0.5">{moduleName}</div>
          <h2 className="text-lg md:text-xl font-bold text-slate-800 leading-none">{pageTitle.replace('রাহুল', user?.displayName ? user.displayName.split(' ')[0] : 'গেস্ট')}</h2>
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-4">
        <div className="hidden md:flex items-center bg-slate-100 rounded-full px-4 py-1.5 border border-slate-200">
          <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
          <span className="text-xs font-medium text-slate-600">{currentMonth}</span>
        </div>
        
        <div className="flex items-center gap-1 md:gap-2">
          {/* Search */}
          <div className="relative" ref={searchRef}>
            <button 
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className={cn("w-8 h-8 flex items-center justify-center rounded-full transition-colors", isSearchOpen ? "bg-blue-50 text-blue-600" : "hover:bg-slate-100 text-slate-500")}
            >
              <Search className="w-4 h-4" />
            </button>
            {isSearchOpen && (
              <div className="absolute right-0 top-12 w-[300px] md:w-[360px] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-30">
                <div className="p-3 border-b border-slate-100 flex items-center gap-2">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="লেনদেন খুঁজুন..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full text-sm outline-none bg-transparent"
                    autoFocus
                  />
                  <button onClick={() => setIsSearchOpen(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4"/></button>
                </div>
                <div className="max-h-[300px] overflow-y-auto p-2">
                  {searchQuery && searchResults.length > 0 ? (
                    searchResults.map(tx => {
                      const IconComponent = iconMap[tx.icon] || Search;
                      return (
                        <div key={tx.id} className="flex items-center justify-between p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                          <div className="flex items-center gap-3">
                            <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center", tx.color)}>
                              <IconComponent className="w-4 h-4" />
                            </div>
                            <div>
                              <p className="text-sm font-bold text-slate-800 leading-tight">{tx.title}</p>
                              <p className="text-[10px] text-slate-500">{tx.category} • {format(new Date(tx.date), 'dd MMM')}</p>
                            </div>
                          </div>
                          <span className={cn("text-xs font-bold", tx.type === 'expense' ? 'text-red-500' : 'text-emerald-500')}>
                            {tx.type === 'expense' ? '-' : '+'}৳{toBnNum(tx.amount)}
                          </span>
                        </div>
                      )
                    })
                  ) : searchQuery ? (
                    <p className="text-xs text-slate-500 text-center py-4">কোনো ফলাফল পাওয়া যায়নি</p>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">খোঁজা শুরু করতে টাইপ করুন</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button 
              onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
              className={cn("w-8 h-8 flex items-center justify-center rounded-full transition-colors relative", isNotificationsOpen ? "bg-blue-50 text-blue-600" : "hover:bg-slate-100 text-slate-500")}
            >
              <Bell className="w-4 h-4" />
              {hasUnread && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border border-white"></span>}
            </button>
            {isNotificationsOpen && (
              <div className="absolute right-0 top-12 w-[320px] md:w-[380px] bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden z-30">
                <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                  <h3 className="font-bold text-slate-800 text-sm">নোটিফিকেশন ও AI পরামর্শ</h3>
                  <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">{toBnNum(notifications.length)}</span>
                </div>
                <div className="max-h-[400px] overflow-y-auto">
                  {notifications.length > 0 ? (
                    notifications.map(n => {
                      const Icon = n.icon;
                      return (
                        <div key={n.id} className="p-3 border-b border-slate-50 hover:bg-slate-50 flex items-start gap-3 transition-colors">
                          <div className={cn("w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5", n.color)}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800 leading-tight mb-0.5">{n.title}</p>
                            <p className="text-xs text-slate-500 leading-snug">{n.description}</p>
                          </div>
                        </div>
                      )
                    })
                  ) : (
                    <p className="text-xs text-slate-500 text-center py-8">কোনো নতুন নোটিফিকেশন নেই</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="hidden md:block w-px h-6 bg-slate-200 mx-2"></div>

        <div className="hidden md:flex w-8 h-8 bg-blue-100 rounded-full overflow-hidden items-center justify-center text-blue-600 font-bold">
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
          ) : (
             <User className="w-4 h-4"/>
          )}
        </div>
      </div>
    </header>
  );
}
