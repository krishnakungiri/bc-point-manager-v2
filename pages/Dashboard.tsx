
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer
} from 'recharts';
import { useAppStore } from '../context/AppContext';
import { TransactionType, TransactionCategory } from '../types/enums';
import { IMAGES } from '../assets/images';
import { Wallet, Building2 } from 'lucide-react';

export const Dashboard = () => {
  const { transactions, workingDate } = useAppStore();
  
  const today = workingDate.split('T')[0];
  const dailyTx = transactions.filter(t => t.date.startsWith(today));

  // KPI Calculation
  const totalDailyAmount = dailyTx.reduce((acc, t) => acc + t.amount, 0);
  const totalDailyComm = dailyTx.reduce((acc, t) => acc + t.commission, 0);
  const dailyCount = dailyTx.length;

  // --- BALANCE LOGIC ---
  // 1. Cash Wallet (Physical Money)
  // - DMT: Increases (Customer gives cash + comm)
  // - AEPS: Decreases (You give cash) + Commission (User Request: Add Comm to Cash)
  // - GENERAL (Cash Mode): Standard In/Out
  const cashInHand = transactions.reduce((acc, t) => {
    if (t.category === TransactionCategory.DMT) {
       return acc + t.amount + (t.commission || 0); // You collect Amount + Fee from customer
    } else if (t.category === TransactionCategory.AEPS) {
       return acc - t.amount + (t.commission || 0); // You give Cash to customer, Comm added to Cash Wallet
    } else if (t.category === TransactionCategory.GENERAL && t.mode === 'CASH') {
       return t.type === TransactionType.CASH_IN ? acc + t.amount : acc - t.amount;
    }
    return acc;
  }, 0);

  // 2. Bank Wallet (Digital Money)
  // - DMT: Decreases (You send money)
  // - AEPS: Increases (You receive settlement Amount only)
  // - GENERAL (Bank Mode): Standard In/Out
  const bankBalance = transactions.reduce((acc, t) => {
    if (t.category === TransactionCategory.DMT) {
       return acc - t.amount; // Bank deducts amount sent
    } else if (t.category === TransactionCategory.AEPS) {
       return acc + t.amount; // Bank receives Amount only (Comm moved to Cash Wallet)
    } else if (t.category === TransactionCategory.GENERAL && t.mode === 'BANK') {
       return t.type === TransactionType.CASH_IN ? acc + t.amount : acc - t.amount;
    }
    return acc;
  }, 0);

  const chartData = useMemo(() => {
    const data = [];
    for(let i=6; i>=0; i--) {
        const d = new Date(workingDate);
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const dayTxs = transactions.filter(t => t.date.startsWith(dateStr));
        
        // Calculate volume (sum of amounts processed)
        const vol = dayTxs.reduce((acc, t) => acc + t.amount, 0);
        const comm = dayTxs.reduce((acc, t) => acc + t.commission, 0);

        data.push({
            name: dateStr.slice(5), // MM-DD
            volume: vol,
            commission: comm,
        });
    }
    return data;
  }, [transactions, workingDate]);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      {/* BC Point Image Header */}
      <div className="relative h-48 rounded-2xl overflow-hidden shadow-lg mb-8 group">
          <img src={IMAGES.DASHBOARD_BANNER} alt="BC Point" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-900/90 to-transparent flex items-center px-8">
              <div>
                  <h1 className="text-4xl font-bold text-white mb-2">BC Point Dashboard</h1>
                  <p className="text-brand-100">Dual-Ledger Financial Terminal</p>
              </div>
          </div>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-6 rounded-xl shadow-lg text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 p-8 opacity-10">
                  <Wallet size={100} />
              </div>
              <div className="relative z-10">
                  <h3 className="text-emerald-100 font-medium text-lg flex items-center gap-2">
                      <Wallet size={20}/> Cash In Hand (Wallet)
                  </h3>
                  <div className="text-4xl font-bold mt-2">₹{cashInHand.toLocaleString('en-IN')}</div>
                  <p className="text-xs text-emerald-100 mt-4 opacity-80">Physical cash available at center</p>
              </div>
          </div>

          <div className="bg-gradient-to-br from-blue-600 to-brand-700 p-6 rounded-xl shadow-lg text-white relative overflow-hidden">
              <div className="absolute right-0 top-0 p-8 opacity-10">
                  <Building2 size={100} />
              </div>
              <div className="relative z-10">
                  <h3 className="text-blue-100 font-medium text-lg flex items-center gap-2">
                      <Building2 size={20}/> Bank Balance (Digital)
                  </h3>
                  <div className="text-4xl font-bold mt-2">₹{bankBalance.toLocaleString('en-IN')}</div>
                  <p className="text-xs text-blue-100 mt-4 opacity-80">Available limit in Settlement/Bank Account</p>
              </div>
          </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: "Today's Volume", value: totalDailyAmount, color: 'text-gray-800 dark:text-white', border: 'border-l-4 border-brand-500' },
          { label: "Today's Transactions", value: dailyCount, prefix: '', color: 'text-gray-800 dark:text-white', border: 'border-l-4 border-purple-500' },
          { label: "Today's Earnings", value: totalDailyComm, color: 'text-green-600', border: 'border-l-4 border-green-500' },
        ].map((kpi, idx) => (
          <div key={idx} className={`bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm ${kpi.border} transition-transform hover:scale-[1.02]`}>
             <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-1">{kpi.label}</h3>
             <div className={`text-2xl font-bold ${kpi.color}`}>
                {kpi.prefix !== '' && '₹'}{kpi.value.toLocaleString('en-IN')}
             </div>
          </div>
        ))}
      </div>

      {/* Charts & Recent Txs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm">
              <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">7-Day Performance</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                    <XAxis dataKey="name" stroke="#888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `₹${value}`} />
                    <RechartsTooltip 
                       contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }} 
                       itemStyle={{ color: '#fff' }}
                    />
                    <Legend />
                    <Bar dataKey="volume" fill="#3b82f6" name="Tx Volume" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="commission" fill="#10b981" name="Commission" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm flex flex-col">
              <h3 className="text-lg font-bold mb-4 text-gray-800 dark:text-white">Recent Activity</h3>
              <div className="flex-1 overflow-y-auto max-h-[350px] space-y-3 pr-2 custom-scrollbar">
                  {dailyTx.length === 0 ? <p className="text-gray-400 text-center py-8">No transactions today.</p> : 
                    dailyTx.slice(0).reverse().map(tx => (
                      <div key={tx.id} className="flex justify-between items-center p-3 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                          <div>
                              <div className="flex items-center gap-2">
                                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase ${
                                  tx.category === TransactionCategory.DMT ? 'bg-orange-100 text-orange-700' :
                                  tx.category === TransactionCategory.AEPS ? 'bg-blue-100 text-blue-700' :
                                  'bg-gray-100 text-gray-700'
                                }`}>
                                  {tx.category}
                                </span>
                                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200">{tx.customerName}</p>
                              </div>
                              <p className="text-xs text-gray-400 mt-0.5">{new Date(tx.date).toLocaleTimeString()} • {tx.description}</p>
                          </div>
                          <div className="text-right">
                              <div className="font-bold text-gray-800 dark:text-white">₹{tx.amount}</div>
                              {tx.commission > 0 && <div className="text-xs text-green-500 font-medium">+ ₹{tx.commission} Comm</div>}
                          </div>
                      </div>
                  ))}
              </div>
          </div>
      </div>
    </div>
  );
};
