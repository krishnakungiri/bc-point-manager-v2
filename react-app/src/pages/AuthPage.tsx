
import React, { useState } from 'react';
import { useAppStore } from '../context/AppContext';

export const AuthPage = () => {
  const { loginUser } = useAppStore();
  const [loading, setLoading] = useState(false);
  const [loginData, setLoginData] = useState({ username: '', password: '' });
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
     e.preventDefault();
     setError('');
     setLoading(true);
     const success = await loginUser(loginData.username, loginData.password);
     if(!success) {
        setError("Invalid credentials. Please try again.");
     }
     setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-950 p-4 transition-colors duration-500">
       <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden border border-gray-200 dark:border-gray-800 animate-in fade-in zoom-in-95 duration-300">
          <div className="p-8 text-center border-b border-gray-100 dark:border-gray-800">
             <div className="mx-auto h-16 w-16 rounded-2xl bg-brand-600 flex items-center justify-center text-white mb-4 shadow-lg shadow-brand-500/30">
                <span className="font-bold text-2xl">BC</span>
             </div>
             <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-1">BC Point Manager</h2>
             <p className="text-sm text-gray-500">Secure Financial Terminal</p>
          </div>
          
          <div className="p-8">
             <form onSubmit={handleLogin} className="space-y-4">
                 {error && (
                    <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 text-center">
                        {error}
                    </div>
                 )}

                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="uid">Username</label>
                    <input 
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
                        id="uid" 
                        value={loginData.username} 
                        onChange={e => setLoginData({...loginData, username: e.target.value})} 
                        required 
                        autoFocus
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700 dark:text-gray-300" htmlFor="pwd">Password</label>
                    <input 
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none transition-all" 
                        id="pwd" 
                        type="password" 
                        value={loginData.password} 
                        onChange={e => setLoginData({...loginData, password: e.target.value})} 
                        required 
                    />
                 </div>
                 
                 <button 
                    type="submit" 
                    disabled={loading}
                    className="w-full py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg shadow-lg transition-all mt-2 disabled:opacity-70 disabled:cursor-not-allowed"
                 >
                    {loading ? 'Authenticating...' : 'Login System'}
                 </button>
                 
                 <div className="text-center mt-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-200 dark:border-gray-700">
                    <p className="text-xs text-gray-400 mb-1 uppercase tracking-widest font-bold">Default Credentials</p>
                    <p className="text-sm font-mono text-gray-600 dark:text-gray-300">User: <span className="font-bold text-brand-600">admin</span> &nbsp;|&nbsp; Pass: <span className="font-bold text-brand-600">admin</span></p>
                 </div>
             </form>
          </div>
       </div>
    </div>
  );
};