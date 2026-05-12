import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const engToBn: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯'
};

export function toBnNum(num: number | string): string {
  // Format with commas first (Indian numbering system format if needed, but standard locale string is usually fine)
  // The screenshot shows standard thousand separators: 25,000 -> ২৫,০০০
  const str = typeof num === 'number' ? num.toLocaleString('en-IN') : String(num);
  return str.replace(/[0-9]/g, w => engToBn[w] || w);
}

// Convert English month/day to Bengali
const bnMonths = ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"];
const bnDays = ["রবি", "সোম", "মঙ্গল", "বুধ", "বৃহস্পতি", "শুক্র", "শনি"];

export function getBnMonth(index: number) {
  return bnMonths[index] || "";
}

export function getBnDay(index: number) {
  return bnDays[index] || "";
}
