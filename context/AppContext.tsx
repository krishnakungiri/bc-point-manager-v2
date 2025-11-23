
import React, { useState, useEffect, useContext, createContext } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { AppState, Company, User, Transaction, Customer } from '../types/models';
import { ThemeMode } from '../types/enums';
import { INITIAL_STATE } from '../constants/initialState';
import { API_URL } from '../constants/appConstants';

const TOKEN_KEY = 'bc_point_auth_token';
const MOCK_DB_KEY = 'bc_point_mock_db_v2';

interface AppContextType extends AppState {
  setThemeMode: (mode: ThemeMode) => void;
  createCompany: (company: Omit<Company, 'id' | 'createdAt'>) => Promise<void>;
  updateCompany: (id: string, data: Partial<Company>) => Promise<void>;
  deleteCompany: (id: string) => void;
  setCurrentCompany: (id: string) => void;
  registerUser: (user: Omit<User, 'id'>) => Promise<void>;
  updateUser: (id: string, data: Partial<User>) => Promise<void>;
  updateUserProfile: (password: string) => Promise<void>;
  loginUser: (username: string, passwordHash: string) => Promise<boolean>;
  logoutUser: () => void;
  addTransaction: (tx: Omit<Transaction, 'id' | 'balanceAfter'>) => Promise<void>;
  updateTransaction: (id: string, data: Partial<Transaction>) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  deleteMultipleTransactions: (ids: string[]) => Promise<void>;
  fetchPaginatedTransactions: (page: number, limit: number, category?: string, search?: string) => Promise<{ transactions: Transaction[], totalPages: number, totalTransactions: number }>;
  addCustomer: (cust: Omit<Customer, 'id' | 'createdAt'>) => Promise<void>;
  updateCustomer: (id: string, data: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  setWorkingDate: (date: string) => void;
  refreshAllData: () => Promise<void>;
  resetApplication: () => void;
  isLoading: boolean;
  isOfflineMode: boolean;
}

const AppContext = createContext<AppContextType | null>(null);

export const useAppStore = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error("useAppStore must be used within AppProvider");
  return context;
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(true);
  const [isOfflineMode, setIsOfflineMode] = useState(false);

  // --- MOCK API HANDLER (Fallback for when Backend is offline) ---
  const mockApiHandler = async (endpoint: string, method: string, body?: any) => {
    // console.log(`[OfflineMode] Handling ${method} ${endpoint}`);
    let db = JSON.parse(localStorage.getItem(MOCK_DB_KEY) || 'null');

    // Initialize Mock DB if not exists
    if (!db) {
        db = {
            companies: [{ 
                id: 'comp-offline-1', 
                name: 'My BC Point (Offline Mode)', 
                themeColor: '#3b82f6', 
                address: 'Local Browser Storage', 
                licenseNo: 'OFFLINE-DEMO',
                createdAt: new Date().toISOString()
            }],
            users: [{ 
                id: 'user-admin', 
                username: 'admin', 
                passwordHash: 'admin', 
                companyId: 'comp-offline-1', 
                role: 'admin',
                securityQuestion: 'default',
                securityAnswer: 'default'
            }],
            customers: [],
            transactions: []
        };
        localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));
    }

    const saveDb = () => localStorage.setItem(MOCK_DB_KEY, JSON.stringify(db));

    await new Promise(r => setTimeout(r, 400)); // Simulate network latency

    // Parse URL to properly handle query parameters in endpoint string
    // e.g. "/transactions?page=1&limit=10" -> path: "/transactions"
    const url = new URL(`http://dummy${endpoint}`);
    const path = url.pathname;

    // --- MOCK ROUTES ---

    // Auth
    if (path === '/auth/login') {
        const u = db.users.find((u:any) => u.username === body.username && u.passwordHash === body.password);
        if (u) {
             const c = db.companies.find((c:any) => c.id === u.companyId);
             return { token: 'mock-offline-token', user: u, company: c };
        }
        return null; // 400 equivalent
    }

    if (path === '/auth/verify') {
        const u = db.users[0];
        const c = db.companies.find((c:any) => c.id === u.companyId);
        return { user: u, company: c };
    }

    // Dashboard Data
    if (path === '/dashboard') {
        return {
            transactions: db.transactions,
            customers: db.customers,
            users: db.users,
            company: db.companies[0]
        };
    }

    // Company
    if (path === '/company' && method === 'PUT') {
        db.companies[0] = { ...db.companies[0], ...body };
        saveDb();
        return db.companies[0];
    }

    // Users
    if (path === '/users' && method === 'POST') {
        const newUser = { ...body, id: uuidv4() };
        db.users.push(newUser);
        saveDb();
        return newUser;
    }

    if (path === '/users/profile' && method === 'PUT') {
        if (db.users[0] && body.password) {
            db.users[0].passwordHash = body.password;
            saveDb();
        }
        return { message: 'Updated' };
    }

    // Transactions
    if (path === '/transactions') {
        if (method === 'GET') {
            // Parse query params using the URL object created earlier
            const page = parseInt(url.searchParams.get('page') || '1');
            const limit = parseInt(url.searchParams.get('limit') || '10');
            const category = url.searchParams.get('category');
            const search = url.searchParams.get('search');
            
            // Ensure transactions array exists
            if (!db.transactions) db.transactions = [];
            
            let filtered = db.transactions.sort((a:any, b:any) => new Date(b.date).getTime() - new Date(a.date).getTime());
            
            if (category && category !== 'undefined' && category !== 'null') {
                filtered = filtered.filter((t:any) => t.category === category);
            }

            if (search) {
                const lowerSearch = search.toLowerCase();
                filtered = filtered.filter((t:any) => 
                    (t.customerName && t.customerName.toLowerCase().includes(lowerSearch)) ||
                    (t.description && t.description.toLowerCase().includes(lowerSearch))
                );
            }
            
            const totalTransactions = filtered.length;
            const totalPages = Math.ceil(totalTransactions / limit) || 1;
            const paginated = filtered.slice((page - 1) * limit, page * limit);
            
            return {
                transactions: paginated,
                totalPages,
                totalTransactions,
                currentPage: page
            };
        }
        
        if (method === 'POST') {
            const newTx = { ...body, id: uuidv4(), date: new Date().toISOString() };
            if (!db.transactions) db.transactions = [];
            db.transactions.unshift(newTx);
            saveDb();
            return newTx;
        }
    }
    
    // Update Transaction
    if (path.startsWith('/transactions/') && method === 'PUT') {
        const id = path.split('/').pop();
        const idx = db.transactions.findIndex((t:any) => t.id === id);
        if (idx > -1) {
            db.transactions[idx] = { ...db.transactions[idx], ...body };
            saveDb();
            return db.transactions[idx];
        }
        return null;
    }

    if (path === '/transactions/bulk-delete' && method === 'POST') {
        const { ids } = body;
        db.transactions = db.transactions.filter((t:any) => !ids.includes(t.id));
        saveDb();
        return { message: 'Deleted' };
    }

    if (path.startsWith('/transactions/') && method === 'DELETE') {
        const id = path.split('/').pop();
        db.transactions = db.transactions.filter((t:any) => t.id !== id);
        saveDb();
        return { message: 'Deleted' };
    }

    // Customers
    if (path === '/customers') {
        if (method === 'POST') {
            const newCust = { ...body, id: uuidv4(), createdAt: new Date().toISOString() };
            db.customers.unshift(newCust);
            saveDb();
            return newCust;
        }
    }

    if (path.startsWith('/customers/') && method === 'DELETE') {
        const id = path.split('/').pop();
        db.customers = db.customers.filter((c:any) => c.id !== id);
        saveDb();
        return { message: 'Deleted' };
    }

    return null;
  };

  // Helper for API calls
  const apiCall = async (endpoint: string, method = 'GET', body?: any) => {
    const token = localStorage.getItem(TOKEN_KEY);
    const headers: HeadersInit = {
        'Content-Type': 'application/json',
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
        let fullUrl = `${API_URL}${endpoint}`;
        // If GET request has params in endpoint string, fetch handles it fine.
        
        const res = await fetch(fullUrl, {
            method,
            headers,
            body: body ? JSON.stringify(body) : undefined
        });
        
        if (!res.ok) {
           if(res.status === 401) {
             localStorage.removeItem(TOKEN_KEY);
             return null;
           }
           const errText = await res.text();
           console.error(`API Error (${res.status}):`, errText);
           return null;
        }
        setIsOfflineMode(false);
        return await res.json();
    } catch (e) {
        if (!isOfflineMode) {
             console.warn("Backend unreachable. Switching to Offline Mode.");
             setIsOfflineMode(true);
        }
        return await mockApiHandler(endpoint, method, body);
    }
  };

  useEffect(() => {
    const initApp = async () => {
        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
            const data = await apiCall('/auth/verify', 'POST');
            if (data && data.user) {
                setState(s => ({
                    ...s,
                    activeUserId: data.user._id || data.user.id,
                    activeCompanyId: data.user.companyId,
                    users: [data.user],
                    companies: [data.company],
                    themeMode: data.company.themeColor ? ThemeMode.LIGHT : s.themeMode
                }));
                await loadDashboardData();
            } else {
                localStorage.removeItem(TOKEN_KEY);
            }
        }
        setIsLoading(false);
    };
    initApp();
  }, []);

  const loadDashboardData = async () => {
      const data = await apiCall('/dashboard');
      if (data) {
          setState(s => ({
              ...s,
              transactions: data.transactions || [],
              customers: data.customers || [],
              users: data.users || [],
              companies: data.company ? [data.company] : s.companies
          }));
      }
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (state.themeMode === ThemeMode.DARK) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.themeMode]);

  const actions: AppContextType = {
    ...state,
    isLoading,
    isOfflineMode,
    setThemeMode: (mode) => setState(s => ({ ...s, themeMode: mode })),
    
    loginUser: async (username, password) => {
      const res = await apiCall('/auth/login', 'POST', { username, password });
      if (res && res.token) {
          localStorage.setItem(TOKEN_KEY, res.token);
          setState(s => ({
              ...s,
              activeUserId: res.user.id || res.user._id,
              activeCompanyId: res.user.companyId,
              companies: [res.company],
              users: [res.user]
          }));
          await loadDashboardData();
          return true;
      }
      return false;
    },

    logoutUser: () => {
        localStorage.removeItem(TOKEN_KEY);
        setState(INITIAL_STATE);
        window.location.reload();
    },

    createCompany: async (data) => {
       await apiCall('/company', 'POST', data);
    },
    updateCompany: async (id, data) => {
        const res = await apiCall('/company', 'PUT', { ...data, id });
        if (res) {
            setState(s => ({
                ...s, 
                companies: s.companies.map(c => c.id === id || c.id === res._id ? {...c, ...res} : c)
            }));
        }
    },
    deleteCompany: (id) => {},
    setCurrentCompany: (id) => setState(s => ({ ...s, activeCompanyId: id })),

    registerUser: async (data) => {
        const res = await apiCall('/users', 'POST', data);
        if (res) {
            setState(s => ({ ...s, users: [...s.users, res] }));
        }
    },
    updateUser: async (id, data) => {}, 
    updateUserProfile: async (password) => {
        await apiCall('/users/profile', 'PUT', { password });
    },

    addTransaction: async (txData) => {
        const res = await apiCall('/transactions', 'POST', txData);
        if (res) {
            const newTx = { ...res, id: res._id || res.id };
            setState(s => ({ ...s, transactions: [newTx, ...s.transactions] }));
        }
    },
    updateTransaction: async (id, data) => {
        const res = await apiCall(`/transactions/${id}`, 'PUT', data);
        if (res) {
            setState(s => ({
                ...s,
                transactions: s.transactions.map(t => t.id === id ? { ...t, ...res } : t)
            }));
        }
    },
    deleteTransaction: async (id) => {
        await apiCall(`/transactions/${id}`, 'DELETE');
        setState(s => ({ ...s, transactions: s.transactions.filter(t => t.id !== id && t.id !== id) }));
    },
    deleteMultipleTransactions: async (ids) => {
        await apiCall('/transactions/bulk-delete', 'POST', { ids });
        setState(s => ({ 
            ...s, 
            transactions: s.transactions.filter(t => !ids.includes(t.id)) 
        }));
    },
    fetchPaginatedTransactions: async (page, limit, category, search) => {
        let query = `?page=${page}&limit=${limit}`;
        if (category) query += `&category=${category}`;
        if (search) query += `&search=${encodeURIComponent(search)}`;
        const res = await apiCall(`/transactions${query}`, 'GET');
        return res || { transactions: [], totalPages: 0, totalTransactions: 0 };
    },

    addCustomer: async (data) => {
        const res = await apiCall('/customers', 'POST', data);
        if (res) {
            const newCust = { ...res, id: res._id || res.id };
            setState(s => ({ ...s, customers: [newCust, ...s.customers] }));
        }
    },
    updateCustomer: async (id, data) => {},
    deleteCustomer: async (id) => {
        await apiCall(`/customers/${id}`, 'DELETE');
        setState(s => ({ ...s, customers: s.customers.filter(c => c.id !== id) }));
    },
    
    setWorkingDate: (date) => setState(s => ({ ...s, workingDate: date })),
    
    refreshAllData: async () => {
        await loadDashboardData();
    },
    
    resetApplication: () => {
        localStorage.clear();
        setState(INITIAL_STATE);
        window.location.reload();
    }
  };

  if (isLoading) return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-100 dark:bg-gray-900 text-gray-500 gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-500"></div>
          <div className="font-mono text-sm">Loading System...</div>
      </div>
  );

  return <AppContext.Provider value={actions}>{children}</AppContext.Provider>;
};
