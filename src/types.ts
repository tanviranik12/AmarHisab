export type TxType = 'expense' | 'income';
export type DebtType = 'i_owe' | 'i_owed';
export type DebtStatus = 'unpaid' | 'paid';

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TxType;
  category: string;
  date: string;
  icon: string;
  color: string;
}

export interface Debt {
  id: string;
  name: string;
  amount: number;
  type: DebtType;
  date: string;
  dueDate?: string;
  status: DebtStatus;
}

export interface CategorySpec {
  name: string;
  icon: string;
  color: string;
  colorCode: string;
}
