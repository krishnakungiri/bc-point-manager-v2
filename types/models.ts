
import { TransactionType, TransactionCategory, ThemeMode } from './enums';

export interface Company {
  id: string;
  name: string;
  address?: string;
  licenseNo?: string;
  createdAt: string;
  themeColor: string; // RGB or Hex
}

export interface User {
  id: string;
  companyId: string;
  username: string;
  passwordHash: string; // Simple storage for demo
  securityQuestion: string;
  securityAnswer: string;
  role: 'admin' | 'staff';
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  address?: string;
  city?: string;
  dob?: string;
  mobile?: string;
  aadhaar?: string;
  pan?: string;
  photoUrl?: string;
  createdAt: string;
}

export interface Transaction {
  id: string;
  companyId: string;
  customerId?: string; // Optional link to master
  customerName: string; // Snapshot name
  description?: string;
  type: TransactionType;
  category: TransactionCategory;
  mode?: 'CASH' | 'BANK'; // For General entries to specify which wallet
  amount: number;
  commission: number;
  balanceAfter: number;
  remarks?: string;
  date: string; // ISO String
}

export interface AppState {
  companies: Company[];
  users: User[];
  customers: Customer[];
  transactions: Transaction[];
  activeCompanyId: string | null;
  activeUserId: string | null;
  themeMode: ThemeMode;
  workingDate: string; // For "Change Date" utility
}
