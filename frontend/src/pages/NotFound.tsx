import React from 'react';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

interface NotFoundProps {
  setCurrentTab: (tab: string) => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ setCurrentTab }) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-24 px-4 space-y-6">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <div className="space-y-2">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">404 - Page Not Found</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          The requested page or taxonomy classification route is unavailable or under maintenance.
        </p>
      </div>
      <button
        onClick={() => setCurrentTab('landing')}
        className="inline-flex items-center space-x-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-500 shadow-md shadow-emerald-500/10 transition"
      >
        <ArrowLeft className="h-4.5 w-4.5" />
        <span>Return to Home</span>
      </button>
    </div>
  );
};
