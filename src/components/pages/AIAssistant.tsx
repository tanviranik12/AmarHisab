import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Loader2, User } from 'lucide-react';
import { Header } from '../layout/Header';
import { cn } from '../../lib/utils';
import { useAppContext } from '../../context/AppContext';
import { askAiAssistant } from '../../services/geminiService';

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  content: string;
}

export function AIAssistant() {
  const { transactions, debts, monthlyBudget } = useAppContext();
  const [question, setQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const quickPrompts = [
    "গত মাসে আমি খাবার খাতে কত টাকা খরচ করেছি?",
    "এই মাসে সবচেয়ে বেশি খরচ কোন খাতে?",
    "আমার কি কোনো বকেয়া ধার আছে?",
    "গত ৭ দিনে আমার মোট খরচ কত?"
  ];

  const handleAskQuestion = async (text: string) => {
    if (!text.trim()) return;
    
    const newMsg: ChatMessage = { id: Date.now().toString(), role: 'user', content: text };
    setChatHistory(prev => [...prev, newMsg]);
    setQuestion('');
    setIsLoading(true);

    try {
      const response = await askAiAssistant(text, transactions, debts, monthlyBudget);
      const aiMsg: ChatMessage = { id: (Date.now() + 1).toString(), role: 'ai', content: response };
      setChatHistory(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isLoading]);

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden">
      <Header moduleName="AI সহায়ক" pageTitle="আপনার আর্থিক বুদ্ধিমত্তা" />
      
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-4xl mx-auto space-y-4 md:space-y-6">
          
          <div className="bg-gradient-to-r from-teal-600 to-teal-500 rounded-xl p-6 md:p-8 text-white relative overflow-hidden shadow-sm flex flex-col md:flex-row items-center md:items-start gap-4 md:gap-6 text-center md:text-left">
            <div className="absolute -top-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
            <div className="w-12 h-12 md:w-16 md:h-16 bg-white/20 rounded-2xl flex items-center justify-center shrink-0 backdrop-blur-sm z-10">
              <Sparkles className="w-6 h-6 md:w-8 md:h-8 text-white" />
            </div>
            <div className="z-10">
              <p className="text-teal-100 text-[10px] md:text-xs font-semibold uppercase tracking-wider mb-1 mt-2 md:mt-0">আপনার আর্থিক সহায়ক</p>
              <h2 className="text-xl md:text-2xl font-bold mb-2">আপনার খরচ বুঝে পরামর্শ দিই</h2>
              <p className="text-teal-50 text-xs md:text-sm opacity-90 max-w-xl mx-auto md:mx-0">
                বাংলায় প্রশ্ন করুন — আমি আপনার লেনদেন বিশ্লেষণ করে উত্তর দেব। যেমন: "গত সপ্তাহে কত খরচ হয়েছে?" বা "সবচেয়ে বেশি কোন খাতে খরচ হয়েছে?"
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col h-[60vh] md:h-[500px]">
             
             <div className="flex-1 p-6 overflow-y-auto space-y-4">
                {chatHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center px-4">
                    <Sparkles className="w-10 h-10 text-teal-200 mb-4" />
                    <p className="text-slate-500 text-sm">উপরের কোনো প্রশ্ন চাপুন বা নিচে আপনার প্রশ্নটি লিখুন।</p>
                    <div className="flex flex-wrap items-center justify-center gap-2 mt-6 max-w-lg">
                      {quickPrompts.map((prompt, i) => (
                        <button 
                          key={i} 
                          onClick={() => handleAskQuestion(prompt)}
                          className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-600 px-4 py-2 rounded-full transition-colors"
                        >
                          {prompt}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {chatHistory.map(msg => (
                      <div key={msg.id} className={cn("flex gap-3 max-w-[85%]", msg.role === 'user' ? "ml-auto flex-row-reverse" : "")}>
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                          msg.role === 'user' ? "bg-slate-200 text-slate-600" : "bg-teal-100 text-teal-600"
                        )}>
                          {msg.role === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                        </div>
                        <div className={cn(
                          "p-4 rounded-xl text-sm leading-relaxed",
                          msg.role === 'user' ? "bg-blue-600 text-white rounded-tr-none" : "bg-slate-100 text-slate-700 rounded-tl-none"
                        )}>
                          {msg.content}
                        </div>
                      </div>
                    ))}
                    {isLoading && (
                      <div className="flex gap-3 max-w-[85%]">
                        <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-600 flex items-center justify-center shrink-0">
                          <Sparkles className="w-4 h-4" />
                        </div>
                        <div className="p-4 rounded-xl text-sm bg-slate-100 text-slate-700 rounded-tl-none flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin text-teal-600" /> ভাবছি...
                        </div>
                      </div>
                    )}
                    <div ref={chatEndRef} />
                  </>
                )}
             </div>
             
             <div className="px-6 py-4 border-t border-slate-100">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleAskQuestion(question); }} 
                  className="relative"
                >
                  <input 
                    type="text" 
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="হিসাব সম্পর্কে প্রশ্ন করুন..." 
                    disabled={isLoading}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-4 pr-12 py-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all shadow-sm disabled:opacity-50"
                  />
                  <button 
                    type="submit" 
                    disabled={isLoading || !question.trim()}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-lg transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}
