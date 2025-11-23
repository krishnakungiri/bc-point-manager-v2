
import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Users, 
  FileText, 
  Settings, 
  LogOut, 
  Sun, 
  Moon,
  Menu,
  X
} from 'lucide-react';
import { useAppStore } from '../../context/AppContext';
import { ThemeMode } from '../../types/enums';
import { CalculatorWidget } from '../widgets/Calculator';
import { DigitalClock } from '../widgets/DigitalClock';

export const Layout = () => {
  const { themeMode, setThemeMode, logoutUser, activeCompanyId, companies } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const company = companies.find(c => c.id === activeCompanyId);

  // Close sidebar when route changes (mobile UX)
  useEffect(() => {
    setIsSidebarOpen(false);
  }, [location.pathname]);

  const navItems = [
    { path: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { path: '/transactions', icon: <ArrowRightLeft size={20} />, label: 'Transactions' },
    { path: '/customers', icon: <Users size={20} />, label: 'Customer Master' },
    { path: '/reports', icon: <FileText size={20} />, label: 'Reports' },
    { path: '/utility', icon: <Settings size={20} />, label: 'Utility' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors duration-300">
       {/* Mobile Overlay */}
       {isSidebarOpen && (
         <div 
           className="fixed inset-0 bg-black/50 z-20 md:hidden backdrop-blur-sm animate-in fade-in duration-200"
           onClick={() => setIsSidebarOpen(false)}
         />
       )}

       {/* Sidebar */}
       <aside className={`
          w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 
          flex flex-col fixed h-full z-30 shadow-xl transition-transform duration-300
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
       `}>
          <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
             <div>
                 <h2 className="text-2xl font-black text-brand-600 tracking-tighter">BC<span className="text-gray-800 dark:text-white">Point</span></h2>
                 <p className="text-xs text-gray-400 mt-1 truncate max-w-[180px]">{company?.name || "Company Name"}</p>
             </div>
             <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                <X size={20} />
             </button>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
             {navItems.map(item => (
                <NavLink 
                  key={item.path} 
                  to={item.path}
                  className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/30' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'}`}
                >
                   {item.icon}
                   <span className="font-medium">{item.label}</span>
                </NavLink>
             ))}
          </nav>

          <div className="p-4 border-t border-gray-100 dark:border-gray-700">
             <button onClick={logoutUser} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/10 rounded-xl w-full transition-colors">
                <LogOut size={20} />
                <span className="font-medium">Logout</span>
             </button>
          </div>
       </aside>

       {/* Main Content */}
       <main className="flex-1 md:ml-64 relative min-w-0">
          {/* Header */}
          <header className="h-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md sticky top-0 z-10 border-b border-gray-200 dark:border-gray-700 px-4 md:px-6 flex items-center justify-between">
             <div className="flex items-center gap-3">
                 <button 
                   onClick={() => setIsSidebarOpen(true)}
                   className="p-2 -ml-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 md:hidden text-gray-600 dark:text-gray-300"
                 >
                   <Menu size={24} />
                 </button>
                 <h1 className="text-lg font-bold text-gray-800 dark:text-white md:hidden">BC Point</h1>
             </div>
             
             <div className="hidden md:block text-gray-500 text-sm">
                {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
             </div>
             
             <div className="flex items-center gap-4">
                <button 
                  onClick={() => setThemeMode(themeMode === ThemeMode.LIGHT ? ThemeMode.DARK : ThemeMode.LIGHT)}
                  className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                >
                   {themeMode === ThemeMode.LIGHT ? <Moon size={20} /> : <Sun size={20} />}
                </button>
                <div className="h-8 w-8 rounded-full bg-brand-500 text-white flex items-center justify-center font-bold shadow-sm">
                   U
                </div>
             </div>
          </header>

          <div className="p-4 md:p-6 pb-20 max-w-7xl mx-auto">
             <Outlet />
          </div>
       </main>

       {/* Floating Widgets */}
       <CalculatorWidget />
       <DigitalClock />
    </div>
  );
};
