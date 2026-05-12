import React, { useEffect, useState } from 'react';
import { Settings as SettingsIcon, User, Shield, LogOut, Database } from 'lucide-react';
import { Header } from '../layout/Header';
import { auth, googleProvider, signInWithPopup, signOut, onAuthStateChanged } from '../../lib/firebase';
import type { User as FirebaseUser } from 'firebase/auth';

export function Settings() {
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const resetData = () => {
    if(window.confirm('আপনি কি নিশ্চিত যে আপনি সমস্ত ডেটা মুছে ফেলতে চান?')) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="সেটিংস" pageTitle="অ্যাকাউন্ট ও কনফিগারেশন" />
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="bg-white rounded-xl border border-slate-100 shadow-sm p-4 md:p-6 font-sans">
            <h3 className="text-base font-bold text-slate-800 mb-6">সাধারণ সেটিংস</h3>

            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600 overflow-hidden">
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt={user.displayName || ''} className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-5 h-5" />
                    )}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">অ্যাকাউন্টের নাম</p>
                    <p className="text-xs text-slate-500">{user ? user.displayName : 'গেস্ট ইউজার'}</p>
                    {user && <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>}
                  </div>
                </div>
                {user ? (
                  <button onClick={handleLogout} className="text-sm font-semibold text-red-600 flex items-center gap-1.5 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">
                    <LogOut className="w-4 h-4" /> লগআউট 
                  </button>
                ) : (
                  <button onClick={handleLogin} className="text-sm font-semibold text-blue-600">গুগল দিয়ে শুরু করুন</button>
                )}
              </div>

              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-slate-600">
                    <Shield className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">সিকিউরিটি ও পিন</p>
                    <p className="text-xs text-slate-500">অ্যাপ লক কনফিগার করুন</p>
                  </div>
                </div>
                <button className="text-sm font-semibold text-blue-600">সেটআপ</button>
              </div>

              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center text-red-500">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800">অ্যাপ ডেটা রিসেট</p>
                    <p className="text-xs text-slate-500">সমস্ত লেনদেন ডিলিট করুন</p>
                  </div>
                </div>
                <button onClick={resetData} className="text-sm font-semibold text-red-500 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors">রিসেট</button>
              </div>
            </div>
            
          </div>
        </div>
      </div>
    </div>
  );
}
