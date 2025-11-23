
import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Send, Download, Receipt, ChevronLeft, ChevronRight, AlertTriangle, CheckSquare, Square, X, Pencil, Search, Printer, FileText } from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { TransactionType, TransactionCategory } from '../types/enums';
import { Transaction } from '../types/models';
import { APP_NAME } from '../constants/appConstants';

export const Transactions = () => {
  const { customers, addTransaction, updateTransaction, fetchPaginatedTransactions, deleteMultipleTransactions, deleteTransaction, companies, activeCompanyId } = useAppStore();
  
  const activeCompany = companies.find(c => c.id === activeCompanyId);

  const [activeTab, setActiveTab] = useState<TransactionCategory>(TransactionCategory.DMT);
  const [txList, setTxList] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selection & Delete State
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  // Edit State
  const [editingId, setEditingId] = useState<string | null>(null);

  // Receipt State
  const [receiptTx, setReceiptTx] = useState<Transaction | null>(null);

  const [formData, setFormData] = useState({
    customerId: '',
    customerName: '',
    description: '',
    type: TransactionType.CASH_IN,
    mode: 'CASH' as 'CASH' | 'BANK',
    amount: '',
    commission: '',
    remarks: ''
  });

  // Explicitly fetch data for a specific page
  const loadTransactions = async (page: number) => {
      setLoading(true);
      const res = await fetchPaginatedTransactions(page, pagination.limit, activeTab, searchQuery);
      if (res) {
          setTxList(res.transactions);
          setPagination(prev => ({ 
              ...prev, 
              page: page, 
              totalPages: res.totalPages, 
              total: res.totalTransactions 
          }));
      }
      setLoading(false);
  };

  // Reload when tab changes (always reset to page 1)
  useEffect(() => {
      loadTransactions(1);
      setSelectedIds([]); 
      // Reset edit mode when switching tabs to avoid context mismatch
      if (editingId) {
          handleCancelEdit();
      }
  }, [activeTab]);

  // Debounce Search
  useEffect(() => {
    const timer = setTimeout(() => {
        loadTransactions(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handlePageChange = (newPage: number) => {
      if (newPage >= 1 && newPage <= pagination.totalPages) {
          loadTransactions(newPage);
      }
  };

  const handleCustomerSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const cust = customers.find(c => c.id === e.target.value);
    if (cust) {
      setFormData(prev => ({ ...prev, customerId: cust.id, customerName: cust.name }));
    } else {
        setFormData(prev => ({ ...prev, customerId: '', customerName: '' }));
    }
  };

  const handleEdit = (tx: Transaction) => {
      setEditingId(tx.id);
      setFormData({
        customerId: tx.customerId || '',
        customerName: tx.customerName,
        description: tx.description || '',
        type: tx.type,
        mode: tx.mode || 'CASH',
        amount: String(tx.amount),
        commission: String(tx.commission),
        remarks: tx.remarks || ''
      });
      // Scroll to top to see form
      window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
      setEditingId(null);
      setFormData({
          customerId: '',
          customerName: '',
          description: '',
          type: TransactionType.CASH_IN,
          mode: 'CASH',
          amount: '',
          commission: '',
          remarks: ''
      });
  };

  // Commission Helpers
  const calculateCommission = (pct: number) => {
      const amt = parseFloat(formData.amount);
      if (!isNaN(amt)) {
          // Calculate percentage and remove trailing zeros
          const comm = parseFloat((amt * (pct / 100)).toFixed(2));
          setFormData(prev => ({ ...prev, commission: String(comm) }));
      }
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value;
      const amt = parseFloat(val);
      let newComm = '';
      
      // Default 1% logic: Only if amount is valid
      if (!isNaN(amt)) {
         newComm = String(parseFloat((amt * 0.01).toFixed(2)));
      }
      
      setFormData(prev => ({ ...prev, amount: val, commission: newComm }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.customerName || !formData.amount) return;

    let finalType = formData.type;
    // Enforce type rules for simple tabs if creating new, but for update respect form
    if (!editingId) {
        if (activeTab === TransactionCategory.DMT) finalType = TransactionType.CASH_IN;
        if (activeTab === TransactionCategory.AEPS) finalType = TransactionType.CASH_OUT;
    }

    const payload = {
      customerId: formData.customerId || undefined,
      customerName: formData.customerName,
      description: formData.description || (activeTab === TransactionCategory.DMT ? 'Money Transfer' : activeTab === TransactionCategory.AEPS ? 'Cash Withdrawal' : 'General Entry'),
      type: finalType,
      category: activeTab,
      mode: formData.mode,
      amount: parseFloat(formData.amount),
      commission: parseFloat(formData.commission) || 0,
      remarks: formData.remarks,
      // If adding, add date. If editing, backend/mock usually preserves date unless sent. 
      // Here we only send date for new transactions to keep original timestamp on edits.
      ...(editingId ? {} : { date: new Date().toISOString() })
    };

    if (editingId) {
        await updateTransaction(editingId, payload);
        handleCancelEdit(); // Reset form and mode
    } else {
        await addTransaction(payload as any); // Cast because we added date conditionally but type expects it usually (or backend adds it)
        setFormData({
            customerId: '',
            customerName: '',
            description: '',
            type: TransactionType.CASH_IN,
            mode: 'CASH',
            amount: '',
            commission: '',
            remarks: ''
        });
    }
    
    // Force reload current page to see changes
    loadTransactions(pagination.page);
  };

  const handleSelectAll = () => {
      if (selectedIds.length === txList.length) {
          setSelectedIds([]);
      } else {
          setSelectedIds(txList.map(t => t.id));
      }
  };

  const handleSelectRow = (id: string) => {
      if (selectedIds.includes(id)) {
          setSelectedIds(selectedIds.filter(sid => sid !== id));
      } else {
          setSelectedIds([...selectedIds, id]);
      }
  };

  const confirmDelete = async () => {
      if (itemToDelete) {
          await deleteTransaction(itemToDelete);
          // If the item being deleted is currently being edited, cancel edit
          if (itemToDelete === editingId) handleCancelEdit();
      } else if (selectedIds.length > 0) {
          await deleteMultipleTransactions(selectedIds);
          if (selectedIds.includes(editingId || '')) handleCancelEdit();
      }
      setShowDeleteConfirm(false);
      setItemToDelete(null);
      setSelectedIds([]);
      // Reload current page to reflect deletions
      loadTransactions(pagination.page);
  };

  const initiateDelete = (id?: string) => {
      if (id) {
          setItemToDelete(id);
      } else {
          setItemToDelete(null);
      }
      setShowDeleteConfirm(true);
  };

  const handleExport = () => {
    if (txList.length === 0) return;

    const headers = ["Date", "Category", "Customer", "Type", "Mode", "Amount", "Commission", "Description", "Remarks"];
    
    const escapeCsv = (str: any) => {
        if (str === null || str === undefined) return '';
        const stringValue = String(str);
        if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
            return `"${stringValue.replace(/"/g, '""')}"`;
        }
        return stringValue;
    };

    const csvRows = [
        headers.join(','),
        ...txList.map(t => [
            new Date(t.date).toLocaleString(),
            t.category,
            t.customerName,
            t.type,
            t.mode || '-',
            t.amount,
            t.commission,
            t.description || '',
            t.remarks || ''
        ].map(escapeCsv).join(','))
    ];

    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `transactions_${activeTab.toLowerCase()}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const inputClass = "w-full p-2 rounded-lg border form-input border-gray-400 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in slide-in-from-bottom-4 duration-500">
       
       {/* Receipt Modal */}
       {receiptTx && (
         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col max-h-[95vh] border border-gray-200">
                {/* Modal Header - No Print */}
                <div className="p-4 border-b flex justify-between items-center bg-gray-50 no-print">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Receipt size={18} className="text-brand-600"/> Transaction Receipt
                    </h3>
                    <button onClick={() => setReceiptTx(null)} className="text-gray-500 hover:text-gray-800 p-1 rounded-full hover:bg-gray-200"><X size={20}/></button>
                </div>
                
                {/* Printable Content Area */}
                <div className="print-area p-8 bg-white text-black flex-1 overflow-auto custom-scrollbar print:overflow-visible print:h-auto">
                    <div className="text-center border-b-2 border-dashed border-gray-300 pb-6 mb-6">
                        <h2 className="text-2xl font-black uppercase tracking-wider text-gray-900">{activeCompany?.name || 'BC POINT'}</h2>
                        <p className="text-sm text-gray-600 mt-1">{activeCompany?.address || 'Official Correspondent Point'}</p>
                        {activeCompany?.licenseNo && <p className="text-xs text-gray-500 mt-1 font-mono">License: {activeCompany.licenseNo}</p>}
                    </div>

                    <div className="flex justify-between items-end mb-6">
                        <div className="text-left">
                            <p className="text-xs text-gray-500 uppercase font-bold">Date & Time</p>
                            <p className="text-sm font-mono font-semibold">{new Date(receiptTx.date).toLocaleString()}</p>
                        </div>
                        <div className="text-right">
                             <p className="text-xs text-gray-500 uppercase font-bold">Receipt No</p>
                             <p className="text-sm font-mono font-semibold">#{receiptTx.id.slice(-8).toUpperCase()}</p>
                        </div>
                    </div>

                    <div className="space-y-4 mb-8">
                        <div className="flex justify-between border-b border-gray-100 pb-2">
                            <span className="text-sm text-gray-600">Transaction Type</span>
                            <span className="text-sm font-bold uppercase">{receiptTx.category} / {receiptTx.type === TransactionType.CASH_IN ? 'CREDIT' : 'DEBIT'}</span>
                        </div>
                        <div className="flex justify-between border-b border-gray-100 pb-2">
                            <span className="text-sm text-gray-600">Customer Name</span>
                            <span className="text-sm font-bold">{receiptTx.customerName}</span>
                        </div>
                        {receiptTx.remarks && (
                            <div className="flex justify-between border-b border-gray-100 pb-2">
                                <span className="text-sm text-gray-600">Remarks</span>
                                <span className="text-sm font-medium">{receiptTx.remarks}</span>
                            </div>
                        )}
                        <div className="flex justify-between border-b border-gray-100 pb-2">
                            <span className="text-sm text-gray-600">Payment Mode</span>
                            <span className="text-sm font-bold uppercase">{receiptTx.mode || 'CASH'}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2">
                            <span className="text-lg font-bold text-gray-800">TOTAL AMOUNT</span>
                            <span className="text-2xl font-black text-black">₹{receiptTx.amount.toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    <div className="text-center space-y-8 mt-12">
                        <div className="flex justify-between items-center px-4">
                            <div className="w-24 border-t border-gray-400"></div>
                            <span className="text-xs text-gray-400 uppercase font-bold">Status: SUCCESS</span>
                            <div className="w-24 border-t border-gray-400"></div>
                        </div>
                        
                        <div className="pt-8">
                            <p className="text-sm font-bold text-gray-800">Thank you for banking with us!</p>
                            <p className="text-[10px] text-gray-400 mt-1">Computer Generated Receipt • {APP_NAME}</p>
                        </div>
                    </div>
                </div>

                {/* Footer Actions - No Print */}
                <div className="p-4 border-t bg-gray-50 flex justify-end gap-3 no-print">
                     <button onClick={() => setReceiptTx(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg font-medium transition-colors">
                        Close
                     </button>
                     <button onClick={() => window.print()} className="bg-brand-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-bold shadow-lg shadow-brand-500/30 hover:bg-brand-700 transition-colors">
                        <Printer size={18} /> Print Receipt
                     </button>
                </div>
            </div>
         </div>
       )}

       {/* Delete Confirmation Modal */}
       {showDeleteConfirm && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 w-full max-w-sm border border-gray-200 dark:border-gray-700">
                   <div className="flex flex-col items-center text-center">
                       <div className="h-12 w-12 rounded-full bg-red-100 text-red-500 flex items-center justify-center mb-4">
                           <AlertTriangle size={24} />
                       </div>
                       <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-2">Confirm Deletion</h3>
                       <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                           Are you sure you want to delete {itemToDelete ? 'this transaction' : `${selectedIds.length} selected transactions`}? This action cannot be undone.
                       </p>
                       <div className="flex gap-3 w-full">
                           <button onClick={() => setShowDeleteConfirm(false)} className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-lg font-medium transition-colors">Cancel</button>
                           <button onClick={confirmDelete} className="flex-1 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors">Delete</button>
                       </div>
                   </div>
               </div>
           </div>
       )}

       {/* Entry Form */}
       <div className="tx-card bg-white dark:bg-gray-800 rounded-xl shadow-lg h-fit lg:sticky lg:top-24 overflow-hidden border border-gray-200 dark:border-gray-700">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700">
             <button 
                onClick={() => setActiveTab(TransactionCategory.DMT)}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === TransactionCategory.DMT ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 border-b-2 border-brand-500' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
             >
                <Send size={16} /> DMT
             </button>
             <button 
                onClick={() => setActiveTab(TransactionCategory.AEPS)}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === TransactionCategory.AEPS ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 border-b-2 border-brand-500' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
             >
                <Download size={16} /> AePS
             </button>
             <button 
                onClick={() => setActiveTab(TransactionCategory.GENERAL)}
                className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 transition-colors ${activeTab === TransactionCategory.GENERAL ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-600 border-b-2 border-brand-500' : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
             >
                <Receipt size={16} /> General
             </button>
          </div>

          <div className="p-6">
             <div className="mb-6 p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50 text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                {activeTab === TransactionCategory.DMT && (
                    <div>
                       <span className="font-bold text-brand-600">Money Transfer:</span> Customer gives you <span className="font-bold text-green-600">CASH</span>. You transfer from <span className="font-bold text-red-500">BANK</span>.
                       <div className="mt-1 opacity-70">Result: Cash Wallet (+), Bank Wallet (-)</div>
                    </div>
                )}
                {activeTab === TransactionCategory.AEPS && (
                    <div>
                       <span className="font-bold text-brand-600">Withdrawal:</span> Customer gets <span className="font-bold text-red-500">CASH</span>. You receive in <span className="font-bold text-green-600">BANK</span>.
                       <div className="mt-1 opacity-70">Result: Bank Wallet (+ Amount), Cash Wallet (- Amount + Comm)</div>
                    </div>
                )}
                {activeTab === TransactionCategory.GENERAL && (
                    <div>
                       <span className="font-bold text-brand-600">General Entry:</span> Manual adjustment for Expenses, Income, or Settlement.
                    </div>
                )}
             </div>

             {editingId && (
                 <div className="mb-4 flex items-center justify-between bg-blue-50 dark:bg-blue-900/20 p-2 rounded-lg border border-blue-200 dark:border-blue-800">
                     <span className="text-xs font-bold text-blue-700 dark:text-blue-300 px-2">Editing Mode Active</span>
                     <button onClick={handleCancelEdit} className="p-1 hover:bg-blue-100 dark:hover:bg-blue-800 rounded text-blue-500">
                         <X size={14} />
                     </button>
                 </div>
             )}

             <form onSubmit={handleSubmit} className="space-y-4">
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Customer</label>
                    <select 
                        className={inputClass}
                        value={formData.customerId} 
                        onChange={handleCustomerSelect}
                    >
                        <option value="">Select Customer (Optional)</option>
                        {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <input 
                       className={inputClass}
                       placeholder="Or Enter Name Manually" 
                       value={formData.customerName} 
                       onChange={e => setFormData({...formData, customerName: e.target.value})} 
                       required
                    />
                 </div>
                 
                 {activeTab === TransactionCategory.GENERAL && (
                     <div className="space-y-4 p-4 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg">
                        <div className="grid grid-cols-2 gap-2">
                            <label className="text-xs font-bold text-gray-500 col-span-2 uppercase">Select Wallet</label>
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, mode: 'CASH'})}
                                className={`p-2 text-sm border rounded-lg ${formData.mode === 'CASH' ? 'bg-green-100 border-green-500 text-green-800 font-bold' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                            >
                                Cash Wallet
                            </button>
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, mode: 'BANK'})}
                                className={`p-2 text-sm border rounded-lg ${formData.mode === 'BANK' ? 'bg-blue-100 border-blue-500 text-blue-800 font-bold' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                            >
                                Bank Wallet
                            </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <label className="text-xs font-bold text-gray-500 col-span-2 uppercase">Flow Type</label>
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, type: TransactionType.CASH_IN})}
                                className={`p-2 text-sm border rounded-lg ${formData.type === TransactionType.CASH_IN ? 'bg-brand-600 text-white font-bold' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                            >
                                IN (+)
                            </button>
                            <button 
                                type="button"
                                onClick={() => setFormData({...formData, type: TransactionType.CASH_OUT})}
                                className={`p-2 text-sm border rounded-lg ${formData.type === TransactionType.CASH_OUT ? 'bg-red-600 text-white font-bold' : 'hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200'}`}
                            >
                                OUT (-)
                            </button>
                        </div>
                     </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Amount (₹)</label>
                    <input type="number" className={inputClass} value={formData.amount} onChange={handleAmountChange} required />
                 </div>
                 <div className="space-y-2">
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Your Commission / Fee (₹)</label>
                        <div className="flex gap-1">
                            {[1, 2, 5, 10].map(pct => (
                                <button 
                                    key={pct}
                                    type="button"
                                    onClick={() => calculateCommission(pct)}
                                    className="px-2 py-0.5 text-[10px] font-bold bg-gray-100 dark:bg-gray-700 hover:bg-brand-100 dark:hover:bg-brand-900/30 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-600 rounded transition-colors"
                                >
                                    {pct}%
                                </button>
                            ))}
                        </div>
                    </div>
                    <input type="number" className={inputClass} value={formData.commission} onChange={e => setFormData({...formData, commission: e.target.value})} placeholder="0" />
                 </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description / Tx ID</label>
                    <input className={inputClass} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Optional" />
                 </div>
                 
                 <div className="flex gap-2 pt-4">
                    <button 
                        type="submit" 
                        className={`flex-1 py-3 text-white rounded-lg font-medium transition-colors shadow-lg ${editingId ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-500/30' : 'bg-brand-600 hover:bg-brand-700 shadow-brand-500/30'}`}
                    >
                        {editingId ? 'Update Transaction' : 'Record Transaction'}
                    </button>
                    
                    {editingId ? (
                         <button type="button" className="px-4 py-3 border border-red-200 text-red-600 bg-red-50 rounded-lg hover:bg-red-100" onClick={handleCancelEdit}>Cancel</button>
                    ) : (
                         <button type="button" className="px-4 py-3 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" onClick={() => setFormData({...formData, amount: '', customerName: ''})}>Clear</button>
                    )}
                 </div>
             </form>
          </div>
       </div>

       {/* List */}
       <div className="tx-card lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl shadow-lg flex flex-col h-[80vh] border border-gray-200 dark:border-gray-700">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-wrap gap-4">
             <div className="flex items-center gap-3">
                 <h3 className="text-lg font-bold text-gray-800 dark:text-white">Transaction Ledger</h3>
                 {selectedIds.length > 0 && (
                     <button onClick={() => initiateDelete()} className="px-3 py-1 bg-red-100 text-red-600 text-xs font-bold rounded-lg flex items-center gap-1 hover:bg-red-200 transition-colors">
                         <Trash2 size={12} /> Delete Selected ({selectedIds.length})
                     </button>
                 )}
             </div>
             
             <div className="flex items-center gap-4 flex-1 justify-end">
                 <div className="relative">
                     <input 
                         type="text" 
                         placeholder="Search..." 
                         className="search-input pl-9 pr-4 py-1.5 rounded-lg border border-gray-400 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 text-sm w-40 sm:w-64 focus:ring-2 focus:ring-brand-500 outline-none text-gray-900 dark:text-white placeholder:text-gray-400"
                         value={searchQuery}
                         onChange={(e) => setSearchQuery(e.target.value)}
                     />
                     <Search className="absolute left-3 top-2 text-gray-400" size={14} />
                 </div>

                 <button 
                    onClick={handleExport}
                    disabled={txList.length === 0}
                    className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    title="Export visible rows to CSV"
                 >
                    <Download size={14} /> Export
                 </button>
                 <div className="hidden sm:block text-xs text-gray-400 whitespace-nowrap">Total: {pagination.total}</div>
             </div>
          </div>
          
          <div className="flex-1 overflow-auto p-0 relative">
             {loading && (
                 <div className="absolute inset-0 bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm flex items-center justify-center z-20">
                     <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
                 </div>
             )}
             <table className="w-full text-left border-collapse">
                <thead className="bg-gray-50 dark:bg-gray-700/50 sticky top-0 z-10 text-xs uppercase text-gray-500 font-semibold">
                   <tr>
                      <th className="p-4 w-[40px]">
                          <button onClick={handleSelectAll} className="text-gray-400 hover:text-brand-500">
                             {selectedIds.length > 0 && selectedIds.length === txList.length ? <CheckSquare size={18}/> : <Square size={18} />}
                          </button>
                      </th>
                      <th className="p-4">Cat.</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Mode</th>
                      <th className="p-4">Amount</th>
                      <th className="p-4">Comm.</th>
                      <th className="p-4 w-[120px]">Actions</th>
                   </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                   {txList.length === 0 ? (
                       <tr><td colSpan={7} className="p-8 text-center text-gray-400">No records found.</td></tr>
                   ) : txList.map(t => (
                      <tr key={t.id} className={`hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors text-sm ${selectedIds.includes(t.id) ? 'bg-brand-50/50 dark:bg-brand-900/10' : ''}`}>
                         <td className="p-4">
                             <button onClick={() => handleSelectRow(t.id)} className={`${selectedIds.includes(t.id) ? 'text-brand-500' : 'text-gray-300'}`}>
                                 {selectedIds.includes(t.id) ? <CheckSquare size={18}/> : <Square size={18} />}
                             </button>
                         </td>
                         <td className="p-4">
                             <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${
                                 t.category === TransactionCategory.DMT ? 'bg-orange-100 text-orange-700' :
                                 t.category === TransactionCategory.AEPS ? 'bg-blue-100 text-blue-700' :
                                 'bg-gray-100 text-gray-700'
                             }`}>
                                 {t.category}
                             </span>
                         </td>
                         <td className="p-4 font-medium text-gray-900 dark:text-white">
                             {t.customerName}
                             <div className="text-[10px] text-gray-400">{new Date(t.date).toLocaleString()}</div>
                         </td>
                         <td className="p-4 text-xs text-gray-500">
                            {t.category === TransactionCategory.GENERAL ? (
                                <span>{t.mode} {t.type === TransactionType.CASH_IN ? '(+)' : '(-)'}</span>
                            ) : t.category === TransactionCategory.DMT ? (
                                'Wallet(+)/Bank(-)'
                            ) : (
                                'Bank(+)/Wallet(-)'
                            )}
                         </td>
                         <td className="p-4 font-bold text-gray-800 dark:text-gray-200">₹{t.amount}</td>
                         <td className="p-4 text-gray-500">₹{t.commission}</td>
                         <td className="p-4">
                             <div className="flex items-center gap-1">
                                <button onClick={() => setReceiptTx(t)} className="p-1.5 text-purple-500 hover:text-purple-700 hover:bg-purple-50 dark:hover:bg-purple-900/20 rounded transition-colors" title="Receipt">
                                    <FileText size={16} />
                                </button>
                                <button onClick={() => handleEdit(t)} className="p-1.5 text-blue-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded transition-colors" title="Edit">
                                    <Pencil size={16} />
                                </button>
                                <button onClick={() => initiateDelete(t.id)} className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors" title="Delete">
                                    <Trash2 size={16} />
                                </button>
                             </div>
                         </td>
                      </tr>
                   ))}
                </tbody>
             </table>
          </div>

          {/* Pagination Footer */}
          <div className="p-4 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-800/50 rounded-b-xl">
             <button 
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
             >
                <ChevronLeft size={20} />
             </button>
             <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                 Page {pagination.page} of {pagination.totalPages || 1}
             </span>
             <button 
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="p-2 rounded-lg hover:bg-white dark:hover:bg-gray-700 disabled:opacity-30 disabled:hover:bg-transparent transition-all"
             >
                <ChevronRight size={20} />
             </button>
          </div>
       </div>
    </div>
  );
};
