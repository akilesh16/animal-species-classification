import React from 'react';
import { Heart, Leaf, ShieldCheck } from 'lucide-react';

interface FooterProps {
  setCurrentTab: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ setCurrentTab }) => {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white/70 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/70">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {/* Logo and About */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Leaf className="h-5 w-5 text-emerald-600 dark:text-emerald-450" />
              <span className="text-md font-bold text-slate-900 dark:text-white">AuraWild AI</span>
            </div>
            <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
              State-of-the-art computer vision pipeline designed for field biologists to automatically classify animal species and analyze ecological habitats.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold tracking-wider text-slate-950 dark:text-slate-50 uppercase">Navigation</h3>
            <ul className="mt-4 space-y-2">
              <li>
                <button 
                  onClick={() => setCurrentTab('dashboard')}
                  className="text-sm text-slate-500 hover:text-emerald-650 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  Wildlife Dashboard
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentTab('about')}
                  className="text-sm text-slate-500 hover:text-emerald-650 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  Model Architecture & Metrics
                </button>
              </li>
              <li>
                <button 
                  onClick={() => setCurrentTab('history')}
                  className="text-sm text-slate-500 hover:text-emerald-650 dark:text-slate-400 dark:hover:text-emerald-400"
                >
                  Observation Logs
                </button>
              </li>
            </ul>
          </div>

          {/* Verification */}
          <div className="space-y-3.5">
            <h3 className="text-sm font-semibold tracking-wider text-slate-950 dark:text-slate-50 uppercase">Ecological Standards</h3>
            <div className="flex items-center space-x-2 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
              <span className="text-sm font-medium">IUCN Taxonomy Mapping</span>
            </div>
            <p className="text-xs leading-normal text-slate-400 dark:text-slate-500">
              All species classifications are cross-referenced with IUCN Red List conservation statuses for research indexing.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between dark:border-slate-800">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} AuraWild AI. All rights reserved.
          </p>
          <p className="mt-2 text-xs text-slate-400 dark:text-slate-500 sm:mt-0 flex items-center">
            Designed with <Heart className="mx-1 h-3.5 w-3.5 text-emerald-500 fill-emerald-500" /> for AI/ML Engineering Portfolios.
          </p>
        </div>
      </div>
    </footer>
  );
};
