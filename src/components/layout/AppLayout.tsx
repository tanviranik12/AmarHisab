import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Sparkles, 
  List, 
  HandCoins, 
  Target, 
  PieChart, 
  Bell, 
  Settings,
  Plus
} from 'lucide-react';
import { cn, toBnNum } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';
import { TransactionModal } from '../modals/TransactionModal';
import { auth, onAuthStateChanged } from '../../lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';

interface AppLayoutProps {
  children: React.ReactNode;
  activePath: string;
  onNavigate: (path: string) => void;
}

export function AppLayout({ children, activePath, onNavigate }: AppLayoutProps) {
  const { debts } = useAppContext();
  const unpaidDebtsCount = debts.filter(d => d.status === 'unpaid').length;
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const navItems = [
    { id: 'dashboard', label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
    { id: 'ai', label: 'AI সহায়ক', icon: Sparkles },
    { id: 'transactions', label: 'লেনদেন', icon: List },
    { id: 'debts', label: 'দেনা-পাওনা', icon: HandCoins, badge: unpaidDebtsCount > 0 ? toBnNum(unpaidDebtsCount) : undefined },
    { id: 'budget', label: 'বাজেট', icon: Target },
    { type: 'divider', id: 'div1' },
    { id: 'reports', label: 'প্রতিবেদন', icon: PieChart },
    { id: 'reminders', label: 'রিমাইন্ডার', icon: Bell },
    { id: 'settings', label: 'সেটিংস', icon: Settings },
  ];

  const mobileNavItems = [
    { id: 'dashboard', label: 'হোম', icon: LayoutDashboard },
    { id: 'transactions', label: 'লেনদেন', icon: List },
    { id: 'add', label: 'যোগ', icon: Plus, isAction: true },
    { id: 'ai', label: 'AI', icon: Sparkles },
    { id: 'settings', label: 'সেটিংস', icon: Settings },
  ];

  return (
    <div className="flex h-screen bg-slate-50 text-slate-800 font-sans flex-col md:flex-row">
      {/* Sidebar - Desktop Only */}
      <aside className="hidden md:flex w-64 bg-white border-r border-slate-200 flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="h-16 flex items-center px-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center">
                <img src="/logo.png" alt="Amar Hisab Logo" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; e.currentTarget.nextElementSibling!.classList.remove('hidden'); }} />
                <div className="hidden w-full h-full bg-teal-600 text-white font-bold text-lg leading-none justify-center items-center pt-1">আ</div>
              </div>
              <div>
                <h1 className="font-bold leading-tight text-slate-800">আমার হিসাব</h1>
                <p className="text-[10px] text-slate-500 font-medium">ব্যক্তিগত অর্থ</p>
              </div>
            </div>
          </div>

          <div className="p-4 flex flex-col gap-1">
            <button 
              onClick={() => setIsTxModalOpen(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow-sm rounded-lg py-2.5 px-4 mb-4 flex items-center justify-center gap-2 font-medium transition-colors"
            >
              <Plus className="w-4 h-4" />
              হিসাব যোগ করুন
            </button>

            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3 mt-2">মূল মেনু</div>
            
            {navItems.map((item) => {
              if (item.type === 'divider') {
                return <div key={item.id} className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-3 mt-6">অন্যান্য</div>
              }
              const Icon = item.icon as React.ElementType;
              const isActive = activePath === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(item.id!)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm transition-colors",
                    isActive 
                      ? "bg-blue-50 text-blue-700 font-medium" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={cn("w-5 h-5", isActive ? "text-blue-600" : "text-slate-400")} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-red-100 text-red-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* User Profile */}
        <div className="p-4 border-t border-slate-100 flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-teal-600 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
            {user?.photoURL ? <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" /> : (user?.displayName?.[0] || 'গ')}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-900 truncate">{user?.displayName || 'গেস্ট ইউজার'}</p>
            <p className="text-xs text-slate-500 truncate">{user?.email || 'লগইন করুন'}</p>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden pb-16 md:pb-0 relative">
        {children}
      </main>

      {/* Bottom Navigation - Mobile Only */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 h-16 flex items-center justify-around px-2 z-40 pb-safe">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePath === item.id;
          
          if (item.isAction) {
            return (
              <button 
                key={item.id}
                onClick={() => setIsTxModalOpen(true)}
                className="w-12 h-12 -mt-6 bg-blue-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-blue-700 transition-all active:scale-95"
              >
                <Icon className="w-6 h-6" />
              </button>
            )
          }

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex flex-col items-center justify-center w-16 h-full gap-1 transition-colors",
                isActive ? "text-blue-600" : "text-slate-500 hover:text-slate-800"
              )}
            >
              <Icon className={cn("w-5 h-5", isActive ? "text-blue-600" : "text-slate-400")} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Floating Action Button - Desktop Only */}
      <button onClick={() => setIsTxModalOpen(true)} className="hidden md:flex fixed bottom-8 right-8 w-14 h-14 bg-blue-600 text-white rounded-full items-center justify-center shadow-lg hover:bg-blue-700 transition-all hover:scale-105 active:scale-95 z-40">
        <Plus className="w-6 h-6" />
      </button>

      <TransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} />
    </div>
  );
}
