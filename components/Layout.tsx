
import React, { useState, useEffect } from 'react';

interface LayoutProps {
  title: string;
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ title, children }) => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('fr-FR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('fr-FR', { 
      hour: '2-digit', 
      minute: '2-digit', 
      second: '2-digit' 
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-12">
      <header className="bg-white border-b border-slate-200 py-6 px-4 mb-8 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl font-bold text-slate-800 uppercase tracking-tight mb-1">
            {title}
          </h1>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-1 sm:gap-4 text-slate-500 text-sm font-medium">
            <span className="capitalize">{formatDate(time)}</span>
            <span className="hidden sm:inline opacity-30">•</span>
            <span className="tabular-nums">{formatTime(time)}</span>
          </div>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4">
        {children}
      </main>
    </div>
  );
};

export default Layout;
