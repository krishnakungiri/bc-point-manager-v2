
import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export const DigitalClock = () => {
  const [time, setTime] = useState(new Date());
  
  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-gray-900 text-brand-500 px-4 py-2 rounded-full font-mono text-xl font-bold shadow-lg border border-brand-500/30 flex items-center gap-2 animate-pulse">
      <Clock size={20} />
      <span>{time.toLocaleTimeString()}</span>
      <span className="text-xs text-gray-400 ml-1">{time.toLocaleDateString()}</span>
    </div>
  );
};