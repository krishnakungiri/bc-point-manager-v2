
import React, { useState } from 'react';
import { Settings, Users, RefreshCw, Briefcase, KeyRound, AlertOctagon } from 'lucide-react';
import { useAppStore } from '../context/AppContext';
import { APP_NAME, APP_VERSION } from '../constants/appConstants';

export const Utility = () => {
  const { 
    setWorkingDate, 
    workingDate, 
    users, 
    activeCompanyId, 
    companies,
    registerUser, 
    updateCompany,
    updateUserProfile,
    refreshAllData,
    resetApplication
  } = useAppStore();
  
  const currentCompany = companies.find(c => c.id === activeCompanyId) || { name: '', address: '', licenseNo: '', themeColor: '#3b82f6' };
  
  const [newUser, setNewUser] = useState({ username: '', password: '', question: '', answer: '' });
  const [companyForm, setCompanyForm] = useState({ ...currentCompany });
  const [passForm, setPassForm] = useState('');
  const [msg, setMsg] = useState('');

  const handleCompanyUpdate = async () => {
      await updateCompany(activeCompanyId!, companyForm);
      setMsg('Company details updated!');
      setTimeout(() => setMsg(''), 3000);
  };

  const handlePassUpdate = async () => {
      if(!passForm) return;
      await updateUserProfile(passForm);
      setPassForm('');
      setMsg('Password updated successfully!');
      setTimeout(() => setMsg(''), 3000);
  };

  const inputClass = "w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none transition-all";

  return (
    <div className="space-y-6">
       {msg && (
           <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 rounded shadow-md animate-in slide-in-from-top-4">
               {msg}
           </div>
       )}

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           {/* Company Details */}
           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">
                 <Briefcase size={20} className="text-brand-500"/> Company Details
              </h3>
              <div className="space-y-4">
                  <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Company Name</label>
                      <input className={inputClass} value={companyForm.name} onChange={e => setCompanyForm({...companyForm, name: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Address</label>
                      <input className={inputClass} value={companyForm.address} onChange={e => setCompanyForm({...companyForm, address: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">License No.</label>
                      <input className={inputClass} value={companyForm.licenseNo} onChange={e => setCompanyForm({...companyForm, licenseNo: e.target.value})} />
                  </div>
                  <div>
                      <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Theme Color</label>
                      <div className="flex gap-2">
                          <input type="color" className="h-10 w-16 p-1 rounded border dark:border-gray-600 cursor-pointer" value={companyForm.themeColor} onChange={e => setCompanyForm({...companyForm, themeColor: e.target.value})} />
                          <div className="flex-1 bg-gray-50 dark:bg-gray-700 rounded-lg flex items-center px-4 text-xs text-gray-500 text-gray-800 dark:text-gray-300">Select a brand color for your dashboard</div>
                      </div>
                  </div>
                  <button onClick={handleCompanyUpdate} className="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 transition-colors font-medium">Update Company Details</button>
              </div>
           </div>

           {/* My Profile & System */}
           <div className="space-y-6">
               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">
                     <KeyRound size={20} className="text-brand-500"/> My Credentials
                  </h3>
                  <div className="space-y-4">
                      <div>
                          <label className="block text-xs font-bold uppercase text-gray-500 mb-1">New Password</label>
                          <input type="password" className={inputClass} placeholder="Enter new password" value={passForm} onChange={e => setPassForm(e.target.value)} />
                      </div>
                      <button onClick={handlePassUpdate} className="w-full py-2 border border-brand-500 text-brand-600 dark:text-brand-400 rounded-lg hover:bg-brand-50 dark:hover:bg-brand-900/10 transition-colors font-medium">Change Password</button>
                  </div>
               </div>

               <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">
                     <Settings size={20} className="text-brand-500"/> System
                  </h3>
                  <div className="space-y-4">
                     <div>
                        <label className="block text-xs font-bold uppercase text-gray-500 mb-1">System Working Date</label>
                        <input 
                          type="date" 
                          className={inputClass}
                          value={workingDate.split('T')[0]} 
                          onChange={e => setWorkingDate(new Date(e.target.value).toISOString())}
                        />
                     </div>
                     <button onClick={refreshAllData} className="w-full flex items-center justify-center gap-2 py-2 px-4 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        <RefreshCw size={16} /> Reload Data
                     </button>
                  </div>
               </div>
           </div>
       </div>

       {/* User Management */}
       <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-2">
             <Users size={20} className="text-brand-500" /> Staff Management
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                  <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-gray-500">New Username</label>
                      <input className={inputClass} value={newUser.username} onChange={e => setNewUser({...newUser, username: e.target.value})} />
                  </div>
                  <div className="space-y-2">
                      <label className="text-xs font-bold uppercase text-gray-500">Password</label>
                      <input type="password" className={inputClass} value={newUser.password} onChange={e => setNewUser({...newUser, password: e.target.value})} />
                  </div>
                  <button onClick={async () => {
                     if(!newUser.username || !newUser.password) return;
                     await registerUser({
                        companyId: activeCompanyId!,
                        username: newUser.username,
                        passwordHash: newUser.password,
                        securityQuestion: 'default',
                        securityAnswer: 'default',
                        role: 'staff'
                     });
                     setNewUser({ username: '', password: '', question: '', answer: '' });
                     setMsg('New staff user created');
                     setTimeout(() => setMsg(''), 3000);
                  }} className="w-full py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-700 font-medium shadow-lg shadow-brand-500/20">Create Staff User</button>
              </div>
              
              <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                 <h4 className="text-sm font-semibold mb-3 text-gray-700 dark:text-gray-300">Existing Users</h4>
                 <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar">
                    {users.map(u => (
                       <div key={u.id} className="text-sm bg-white dark:bg-gray-800 p-3 rounded-lg flex justify-between items-center border border-gray-100 dark:border-gray-700 shadow-sm">
                          <span className="font-medium text-gray-800 dark:text-gray-200">{u.username}</span>
                          <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${u.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-500'}`}>{u.role}</span>
                       </div>
                    ))}
                 </div>
              </div>
          </div>
       </div>

       {/* Danger Zone */}
       <div className="bg-red-50 dark:bg-red-900/10 rounded-xl shadow-sm p-6 border border-red-100 dark:border-red-900/30">
          <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-600 dark:text-red-400 border-b border-red-100 dark:border-red-900/30 pb-2">
             <AlertOctagon size={20} /> Danger Zone
          </h3>
          <p className="text-sm text-red-800 dark:text-red-200 mb-4">
              Resetting the application will clear all local data, including transactions, customers, and user accounts. This action is irreversible.
          </p>
          <button 
             onClick={() => {
                 if(window.confirm("Are you absolutely sure you want to wipe all data and reset the system?")) {
                     resetApplication();
                 }
             }}
             className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
              Reset Application Data
          </button>
       </div>

       <div className="text-center p-8 text-gray-400">
          <p className="font-mono text-xs opacity-50">{APP_NAME} v{APP_VERSION}</p>
       </div>
    </div>
  );
};
