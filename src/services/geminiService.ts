import { GoogleGenAI } from "@google/genai";
import { Transaction, Debt } from "../types";
import { toBnNum } from "../lib/utils";

// Initialize Gemini client using the environment variable exposed by Vite
// Note: In a production app, the key should be kept server-side.
// For this demo/prototype, we use the VITE_ prefixed env var.
// To use Gemini through AI studio environment, it is already injected.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function askAiAssistant(question: string, transactions: Transaction[], debts: Debt[], monthlyBudget: number): Promise<string> {
  const context = `
    You are an AI financial assistant for a Bengali language personal finance app. 
    The user is asking a question in Bengali. 
    Provide a concise, friendly, and helpful answer in Bengali based strictly on the user's data provided below.
    If the question is unrelated to the provided financial data or personal finance, politely decline to answer.

    [User Financial Data]
    Monthly Budget: BDT ${monthlyBudget}
    Total Transactions: ${transactions.length}
    Total Debts: ${debts.length}
    
    Transactions:
    ${transactions.map(t => `- ${t.date.split('T')[0]}: ${t.title} (${t.category}) -> ${t.type === 'expense' ? 'Expense' : 'Income'} of BDT ${t.amount}`).join('\n')}
    
    Debts:
    ${debts.map(d => `- ${d.name}: ${d.type === 'i_owe' ? 'User owes' : 'User is owed'} BDT ${d.amount} (Status: ${d.status}, Date: ${d.date.split('T')[0]})`).join('\n')}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: context + "\n\nUser Question: " + question }] }
      ],
    });

    return response.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "দুঃখিত, এই মুহূর্তে AI পরিষেবা অনুপলব্ধ। দয়া করে একটু পর আবার চেষ্টা করুন।";
  }
}
