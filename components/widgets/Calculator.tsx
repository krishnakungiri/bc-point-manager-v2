
import React, { useState } from 'react';
import { Calculator as CalcIcon, X, Delete } from 'lucide-react';

export const CalculatorWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [display, setDisplay] = useState('0');
  const [expression, setExpression] = useState('');
  
  const handlePress = (val: string) => {
    if (val === 'C') {
      setDisplay('0');
      setExpression('');
    } else if (val === 'BS') {
      // Backspace functionality
      setDisplay(prev => {
          if (prev.length <= 1) return '0';
          return prev.slice(0, -1);
      });
    } else if (val === '=') {
      try {
        if(!expression && !display) return;
        // eslint-disable-next-line no-eval
        const res = eval(expression + display); 
        setDisplay(String(res));
        setExpression('');
      } catch {
        setDisplay('Error');
        setExpression('');
      }
    } else if (val === '%') {
        try {
            const current = parseFloat(display);
            if (isNaN(current)) return;
            let computed = current / 100;
            const lastOp = expression.trim().slice(-1);
            if (['+', '-'].includes(lastOp)) {
                 try {
                     const baseExpr = expression.slice(0, -1);
                     // eslint-disable-next-line no-eval
                     const base = eval(baseExpr); 
                     if (!isNaN(base)) {
                         computed = base * (current / 100);
                     }
                 } catch(e) {}
            }
            setDisplay(String(computed));
        } catch {
            setDisplay('Error');
        }
    } else if (['+', '-', '*', '/'].includes(val)) {
      setExpression(prev => prev + display + val);
      setDisplay('0');
    } else {
      setDisplay(prev => prev === '0' ? val : prev + val);
    }
  };

  return (
    <>
      {!isOpen && (
        <button 
            onClick={() => setIsOpen(true)}
            className="fixed top-24 right-4 z-40 h-12 w-12 rounded-full bg-brand-600 text-white shadow-xl hover:scale-110 transition-transform duration-200 flex items-center justify-center"
            title="Open Calculator"
        >
            <CalcIcon size={24} />
        </button>
      )}

      {isOpen && (
        <div className="fixed top-20 right-4 z-50 w-72 bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl shadow-2xl rounded-2xl p-4 animate-in zoom-in-95 slide-in-from-right-10 duration-200 border border-white/20">
           <div className="flex items-center justify-between mb-4">
               <div className="flex items-center gap-2 text-brand-600 dark:text-brand-400">
                   <div className="p-1.5 bg-brand-100 dark:bg-brand-900/30 rounded-lg">
                     <CalcIcon size={16} />
                   </div>
                   <span className="text-xs font-bold uppercase tracking-widest">Calculator</span>
               </div>
               <button onClick={() => setIsOpen(false)} className="h-6 w-6 flex items-center justify-center rounded-full hover:bg-red-500 hover:text-white transition-colors text-gray-400">
                   <X size={14} />
               </button>
           </div>
           
           <div className="bg-gray-100 dark:bg-black/40 p-4 rounded-xl mb-4 text-right border border-gray-200 dark:border-gray-800 shadow-inner">
             <div className="text-xs text-gray-500 h-5 font-mono overflow-hidden text-ellipsis whitespace-nowrap">{expression}</div>
             <div className="text-3xl font-mono font-bold text-gray-800 dark:text-white truncate tracking-tight">{display}</div>
           </div>
    
           <div className="grid grid-cols-4 gap-2">
              <button onClick={() => handlePress('C')} className="h-10 rounded-lg bg-red-100 text-red-600 font-bold hover:bg-red-200">C</button>
              <button onClick={() => handlePress('BS')} className="h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold flex items-center justify-center text-gray-600 dark:text-gray-300">
                  <Delete size={18} />
              </button>
              <button onClick={() => handlePress('%')} className="h-10 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 font-bold">%</button>
              <button onClick={() => handlePress('/')} className="h-10 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900/50 font-bold">÷</button>
              
              {['7', '8', '9'].map(b => (
                  <button key={b} onClick={() => handlePress(b)} className="h-10 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-lg hover:bg-gray-50 dark:hover:bg-gray-700">{b}</button>
              ))}
              <button onClick={() => handlePress('*')} className="h-10 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900/50 font-bold">×</button>
              
              {['4', '5', '6'].map(b => (
                  <button key={b} onClick={() => handlePress(b)} className="h-10 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-lg hover:bg-gray-50 dark:hover:bg-gray-700">{b}</button>
              ))}
              <button onClick={() => handlePress('-')} className="h-10 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900/50 font-bold">−</button>
              
              {['1', '2', '3'].map(b => (
                  <button key={b} onClick={() => handlePress(b)} className="h-10 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-lg hover:bg-gray-50 dark:hover:bg-gray-700">{b}</button>
              ))}
              <button onClick={() => handlePress('+')} className="h-10 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/30 dark:text-brand-400 hover:bg-brand-100 dark:hover:bg-brand-900/50 font-bold">+</button>
              
              <button onClick={() => handlePress('0')} className="col-span-2 w-full h-10 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-lg hover:bg-gray-50 dark:hover:bg-gray-700">0</button>
              <button onClick={() => handlePress('.')} className="h-10 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xl font-bold hover:bg-gray-50 dark:hover:bg-gray-700">.</button>
              <button onClick={() => handlePress('=')} className="h-10 rounded-lg bg-brand-600 text-white text-xl font-bold hover:bg-brand-700 shadow-lg shadow-brand-500/30">=</button>
           </div>
        </div>
      )}
    </>
  );
};
