
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Plus, Trash2, User, X, AlertCircle, Search } from 'lucide-react';
import { useAppStore } from '../context/AppContext';

export const Customers = () => {
  const { customers, addCustomer, deleteCustomer, activeCompanyId } = useAppStore();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', mobile: '', address: '', aadhaar: '', pan: '' });
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Virtual Scroll State
  const containerRef = useRef<HTMLDivElement>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!containerRef.current) return;
    const resizeObserver = new ResizeObserver(entries => {
      for (let entry of entries) {
        setContainerSize({
            width: entry.contentRect.width,
            height: entry.contentRect.height
        });
      }
    });
    resizeObserver.observe(containerRef.current);
    return () => resizeObserver.disconnect();
  }, []);

  const filteredCustomers = useMemo(() => {
      if (!searchQuery) return customers;
      const q = searchQuery.toLowerCase();
      return customers.filter(c => 
        c.name.toLowerCase().includes(q) || 
        (c.mobile && c.mobile.includes(q)) ||
        (c.aadhaar && c.aadhaar.includes(q))
      );
  }, [customers, searchQuery]);

  // Virtualization Constants
  const GAP = 24; // 1.5rem (gap-6) equivalent
  const PADDING = 24; // Padding around the grid
  const CARD_HEIGHT = 240; 
  
  const columns = useMemo(() => {
     if (containerSize.width === 0) return 1;
     // Mimic grid-cols-1 md:grid-cols-2 lg:grid-cols-3
     if (containerSize.width >= 1024) return 3;
     if (containerSize.width >= 768) return 2;
     return 1;
  }, [containerSize.width]);

  const columnWidth = useMemo(() => {
      if (containerSize.width === 0) return 0;
      const availableWidth = containerSize.width - (PADDING * 2);
      if (columns === 1) return availableWidth;
      return (availableWidth - (columns - 1) * GAP) / columns;
  }, [containerSize.width, columns]);

  const totalRows = Math.ceil(filteredCustomers.length / columns);
  const totalHeight = Math.max(0, totalRows * CARD_HEIGHT + (totalRows - 1) * GAP + (PADDING * 2));

  // Calculate visible range with buffer
  const visibleRowStart = Math.max(0, Math.floor((scrollTop - PADDING) / (CARD_HEIGHT + GAP)));
  const visibleRowEnd = Math.min(
      totalRows,
      visibleRowStart + Math.ceil(containerSize.height / (CARD_HEIGHT + GAP)) + 1
  );

  const visibleItems = [];
  for (let row = visibleRowStart; row < visibleRowEnd; row++) {
      for (let col = 0; col < columns; col++) {
          const index = row * columns + col;
          if (index < filteredCustomers.length) {
              visibleItems.push({
                  data: filteredCustomers[index],
                  top: PADDING + row * (CARD_HEIGHT + GAP),
                  left: PADDING + col * (columnWidth + GAP),
              });
          }
      }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validation Logic
    if (formData.mobile) {
        if (!/^\d{10}$/.test(formData.mobile)) {
            setError("Mobile Number must be exactly 10 digits.");
            return;
        }
    }

    if (formData.aadhaar) {
        if (!/^\d{12}$/.test(formData.aadhaar)) {
            setError("Aadhaar Number must be exactly 12 digits.");
            return;
        }
    }

    if (formData.pan) {
        const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
        if (!panRegex.test(formData.pan.toUpperCase())) {
            setError("Invalid PAN format. Example: ABCDE1234F");
            return;
        }
    }

    addCustomer({
        ...formData,
        pan: formData.pan.toUpperCase(),
        companyId: activeCompanyId || ''
    });
    setFormData({ name: '', mobile: '', address: '', aadhaar: '', pan: '' });
    setShowForm(false);
  };

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.replace(/\D/g, '');
      if (val.length <= 10) {
          setFormData({ ...formData, mobile: val });
      }
  };

  const handleAadhaarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = e.target.value.replace(/\D/g, '');
      if (val.length <= 12) {
          setFormData({ ...formData, aadhaar: val });
      }
  };

  const inputClass = "w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500";

  return (
    <div className="space-y-6 h-[calc(100vh-100px)] flex flex-col">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shrink-0">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white tracking-tight">Customer Master</h2>
          
          <div className="flex items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 md:w-64">
                 <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                 <input 
                    type="text" 
                    placeholder="Search customers..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none transition-all"
                 />
              </div>
              <button 
                 onClick={() => setShowForm(true)} 
                 className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg font-medium transition-all shadow-lg shadow-brand-500/20 whitespace-nowrap"
              >
                  <Plus size={18} /> <span className="hidden sm:inline">Add New</span>
              </button>
          </div>
       </div>

       {/* Add Customer Modal */}
       {showForm && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
            <div className="bg-white dark:bg-gray-800 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-700/50">
                    <h3 className="font-bold text-lg text-gray-800 dark:text-white">Add New Customer</h3>
                    <button onClick={() => setShowForm(false)} className="text-gray-400 hover:text-gray-600"><X size={20} /></button>
                </div>
                <div className="p-6">
                    {error && (
                        <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg flex items-center gap-2 border border-red-100 dark:border-red-800">
                            <AlertCircle size={16} />
                            {error}
                        </div>
                    )}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Full Name <span className="text-red-500">*</span></label>
                            <input className={inputClass} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required placeholder="Enter customer name"/>
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Mobile No.</label>
                            <input 
                                className={inputClass} 
                                value={formData.mobile} 
                                onChange={handleMobileChange} 
                                type="tel"
                                placeholder="10-digit Mobile Number"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-500 uppercase">Address</label>
                            <input className={inputClass} value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} placeholder="City, Area" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">Aadhaar No.</label>
                                <input 
                                    className={inputClass} 
                                    value={formData.aadhaar} 
                                    onChange={handleAadhaarChange} 
                                    placeholder="12-digit UID"
                                />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-bold text-gray-500 uppercase">PAN No.</label>
                                <input 
                                    className={`${inputClass} uppercase`} 
                                    value={formData.pan} 
                                    onChange={e => setFormData({...formData, pan: e.target.value})} 
                                    maxLength={10}
                                    placeholder="ABCDE1234F"
                                />
                            </div>
                        </div>
                        <div className="pt-4 flex gap-3">
                            <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2 text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 rounded-lg transition-colors">Cancel</button>
                            <button type="submit" className="flex-1 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors font-medium">Save Customer</button>
                        </div>
                    </form>
                </div>
            </div>
         </div>
       )}

       {/* Virtual Grid Container */}
       <div 
          ref={containerRef}
          onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
          className="flex-1 overflow-y-auto relative rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/30 custom-scrollbar"
       >
          <div style={{ height: totalHeight }} className="relative w-full">
            {visibleItems.map(item => (
                <div 
                    key={item.data.id} 
                    style={{ 
                        position: 'absolute', 
                        top: item.top, 
                        left: item.left,
                        width: columnWidth,
                        height: CARD_HEIGHT
                    }}
                >
                    <div className="h-full group relative bg-white dark:bg-gray-800 rounded-xl shadow-sm hover:shadow-xl transition-all border border-transparent hover:border-brand-200 overflow-hidden">
                        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                            <button onClick={() => deleteCustomer(item.data.id)} className="p-2 text-red-400 hover:text-white hover:bg-red-500 rounded-full transition-colors">
                                <Trash2 size={16}/>
                            </button>
                        </div>
                        <div className="p-6 h-full flex flex-col justify-between">
                            <div className="flex items-center gap-4 mb-4">
                                <div className="h-12 w-12 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-600 flex items-center justify-center font-bold text-xl shrink-0">
                                    {item.data.name.charAt(0)}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-bold text-lg text-gray-800 dark:text-gray-100 truncate">{item.data.name}</h3>
                                    <p className="text-sm text-gray-500 truncate">{item.data.mobile || "No Mobile"}</p>
                                </div>
                            </div>
                            <div className="space-y-2 text-sm text-gray-500 dark:text-gray-400">
                                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-1">
                                    <span className="font-medium">Address:</span> <span className="truncate max-w-[150px]">{item.data.address || "N/A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-1">
                                    <span className="font-medium">Aadhaar:</span> <span>{item.data.aadhaar || "N/A"}</span>
                                </div>
                                <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-1">
                                    <span className="font-medium">PAN:</span> <span className="uppercase">{item.data.pan || "N/A"}</span>
                                </div>
                                <div className="flex justify-between pt-1">
                                    <span className="font-medium">Joined:</span> <span>{new Date(item.data.createdAt).toLocaleDateString()}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ))}
          </div>

          {filteredCustomers.length === 0 && (
             <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400">
                 <User className="h-12 w-12 mb-4 opacity-50" />
                 <p>{customers.length === 0 ? "No customers found. Add your first customer!" : "No customers match your search."}</p>
             </div>
          )}
       </div>
    </div>
  );
};
