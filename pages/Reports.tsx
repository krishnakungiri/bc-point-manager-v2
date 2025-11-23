
import React, { useState, useMemo } from 'react';
import { FileText, BrainCircuit, Download, Printer } from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { TransactionType } from '../types/enums';
import { generateReportAnalysis } from '../services/geminiService';
import { APP_NAME } from '../constants/appConstants';

export const Reports = () => {
  const { transactions } = useAppStore();
  const [filter, setFilter] = useState<'daily' | 'weekly' | 'monthly' | 'yearly'>('daily');
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const filteredTx = useMemo(() => {
    const now = new Date();
    return transactions.filter(t => {
      const d = new Date(t.date);
      if(filter === 'daily') return d.toDateString() === now.toDateString();
      if(filter === 'weekly') {
        const diff = now.getTime() - d.getTime();
        return diff < 7 * 24 * 60 * 60 * 1000;
      }
      if(filter === 'monthly') return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      if(filter === 'yearly') return d.getFullYear() === now.getFullYear();
      return true;
    });
  }, [transactions, filter]);

  const handleAiAnalyze = async () => {
    setLoadingAi(true);
    const start = filteredTx.length > 0 ? filteredTx[filteredTx.length-1].date : new Date().toISOString();
    const end = new Date().toISOString();
    const result = await generateReportAnalysis(filteredTx, start, end);
    setAiAnalysis(result);
    setLoadingAi(false);
  };

  const handleExportCSV = () => {
    if (filteredTx.length === 0) return;

    const headers = ["Date", "Customer", "Description", "Type", "Category", "Amount", "Commission"];
    const escapeCsv = (str: any) => {
        if (str === null || str === undefined) return '';
        const stringValue = String(str);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };

    const csvContent = [
        headers.join(','),
        ...filteredTx.map(t => [
            new Date(t.date).toLocaleString(),
            t.customerName,
            t.description || '',
            t.type,
            t.category,
            t.amount,
            t.commission
        ].map(escapeCsv).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `report_${filter}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
       <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm flex flex-col xl:flex-row items-center justify-between gap-4 border border-gray-100 dark:border-gray-700">
          <div className="flex items-center gap-2 text-xl font-bold text-gray-800 dark:text-white">
              <div className="p-2 bg-brand-100 dark:bg-brand-900/30 rounded-lg text-brand-600">
                  <FileText size={24} />
              </div>
              Financial Reports
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto no-print">
             <div className="flex bg-gray-100 dark:bg-gray-700 p-1 rounded-lg">
                {['daily', 'weekly', 'monthly', 'yearly'].map(f => (
                    <button 
                    key={f} 
                    onClick={() => setFilter(f as any)} 
                    className={`px-4 py-1.5 rounded-md capitalize text-sm font-medium transition-all ${filter === f ? 'bg-white dark:bg-gray-600 text-brand-600 dark:text-brand-400 shadow-sm' : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                    >
                    {f}
                    </button>
                ))}
             </div>

             <div className="flex gap-2">
                 <button onClick={handleExportCSV} className="flex items-center gap-2 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors shadow-sm">
                    <Download size={16} /> <span className="hidden sm:inline">Export CSV</span>
                 </button>
                 <button onClick={() => window.print()} className="flex items-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg text-sm font-medium transition-colors shadow-sm border border-gray-200 dark:border-gray-600">
                    <Printer size={16} /> <span className="hidden sm:inline">Print</span>
                 </button>
             </div>
          </div>
       </div>

       {/* AI Section */}
       <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-gray-900 dark:to-gray-800 p-6 rounded-xl border border-purple-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
              <h3 className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-bold text-lg">
                 <BrainCircuit className="h-5 w-5" /> AI Insights (Gemini)
              </h3>
              <button 
                 onClick={handleAiAnalyze} 
                 disabled={loadingAi}
                 className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 no-print"
              >
                 {loadingAi ? 'Analyzing...' : 'Analyze Report'}
              </button>
          </div>
          
          <div className="bg-white/50 dark:bg-black/20 p-4 rounded-lg border border-purple-100 dark:border-gray-700 text-sm leading-relaxed text-gray-800 dark:text-gray-300 min-h-[100px]">
              {aiAnalysis ? (
                  <div className="whitespace-pre-wrap">{aiAnalysis}</div>
              ) : (
                  <p className="text-gray-500 italic">Click analyze to generate an AI summary of this report period.</p>
              )}
          </div>
       </div>
       
       <div className="print-area bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700">
          <div className="hidden print:block p-6 text-center border-b border-gray-200 mb-4">
              <h1 className="text-2xl font-bold text-black">{APP_NAME}</h1>
              <p className="text-sm text-gray-600 uppercase tracking-widest font-bold mt-1">{filter} Transaction Report</p>
              <p className="text-xs text-gray-500 mt-2">Generated on {new Date().toLocaleString()}</p>
          </div>
          <div className="overflow-x-auto">
             <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-700/50 text-xs uppercase text-gray-500">
                   <tr>
                      <th className="p-4 font-semibold">Date</th>
                      <th className="p-4 font-semibold">Customer</th>
                      <th className="p-4 font-semibold">Description</th>
                      <th className="p-4 font-semibold">Type</th>
                      <th className="p-4 font-semibold text-right">Amount</th>
                      <th className="p-4 font-semibold text-right">Commission</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                   {filteredTx.length === 0 ? (
                       <tr>
                           <td colSpan={6} className="text-center py-8 text-gray-400">No records found for this period.</td>
                       </tr>
                   ) : filteredTx.map(t => (
                      <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                         <td className="p-4">{new Date(t.date).toLocaleString()}</td>
                         <td className="p-4 font-medium text-gray-900 dark:text-gray-100">{t.customerName}</td>
                         <td className="p-4 text-gray-500">{t.description}</td>
                         <td className="p-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold ${t.type === TransactionType.CASH_IN ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                               {t.type}
                            </span>
                         </td>
                         <td className="p-4 text-right font-bold text-gray-800 dark:text-gray-200">₹{t.amount}</td>
                         <td className="p-4 text-right text-gray-500">₹{t.commission}</td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>
       </div>
    </div>
  );
};
