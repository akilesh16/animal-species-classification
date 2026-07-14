import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import type { HistoryItem, PredictionResult } from '../utils/api';
import { downloadPredictionPDF } from '../utils/pdfGenerator';
import { 
  Search, Trash2, Calendar, FileText, 
  Trash, Eye, X, Loader2, AlertCircle, Leaf, FileDown
} from 'lucide-react';

export const History: React.FC = () => {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Selected prediction for Detail Modal
  const [activeRecord, setActiveRecord] = useState<PredictionResult | null>(null);

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getHistory(searchQuery);
      setHistory(data);
    } catch (err: any) {
      console.error(err);
      setError('Could not retrieve prediction logs. Ensure database service is operational.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [searchQuery]);

  const handleDeleteItem = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation(); // Avoid triggering details modal
    if (!confirm('Are you sure you want to delete this observation log entry permanently?')) return;
    try {
      await api.deleteHistoryItem(id);
      setHistory(prev => prev.filter(item => item.id !== id));
      if (activeRecord?.id === id) setActiveRecord(null);
    } catch (err) {
      alert('Failed to delete history item');
    }
  };

  const handleClearAll = async () => {
    if (!confirm('WARNING: Are you sure you want to wipe all animal observation logs? This cannot be undone.')) return;
    try {
      await api.clearHistory();
      setHistory([]);
      setActiveRecord(null);
    } catch (err) {
      alert('Failed to clear database logs');
    }
  };

  const viewDetails = async (id: number) => {
    try {
      const detail = await api.getHistoryDetail(id);
      setActiveRecord(detail);
    } catch (err) {
      alert('Failed to load observation details');
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between border-b border-slate-200 dark:border-slate-800 pb-5 mb-8">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center space-x-2">
            <Leaf className="h-6 w-6 text-emerald-600" />
            <span>AI Observation History Logs</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Search, review, and download PDF reports from previous taxonomic classification logs.
          </p>
        </div>
        {history.length > 0 && (
          <button
            onClick={handleClearAll}
            className="mt-4 md:mt-0 flex items-center space-x-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-600 hover:bg-rose-100 transition dark:bg-rose-950/20 dark:border-rose-900/30 dark:text-rose-400"
          >
            <Trash className="h-4 w-4" />
            <span>Wipe Observation Database</span>
          </button>
        )}
      </div>

      {/* Query Filters */}
      <div className="glass-panel rounded-2xl p-4 mb-8 flex flex-col sm:flex-row gap-4 items-center justify-between">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by animal common or scientific name (e.g. Lion)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-emerald-500 transition dark:border-slate-800 dark:bg-slate-950 dark:focus:border-emerald-400"
          />
        </div>
        <div className="text-xs text-slate-400 dark:text-slate-500 font-medium">
          Total Observations: {history.length}
        </div>
      </div>

      {/* Main Table/Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-600 dark:text-emerald-450" />
          <p className="text-xs text-slate-500 font-mono">Retrieving observations...</p>
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center py-16 text-center text-rose-600 dark:text-rose-400">
          <AlertCircle className="h-10 w-10 mb-2" />
          <h3 className="font-bold text-md">Failed to Load Records</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-[280px] leading-relaxed">{error}</p>
        </div>
      ) : history.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-2xl">
          <FileText className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700" />
          <h3 className="mt-4 text-sm font-bold text-slate-800 dark:text-slate-200">No observations match query</h3>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 max-w-[260px] mx-auto leading-normal">
            No records found. Upload an image in the Wildlife Dashboard to log observations.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {history.map(item => (
            <div
              key={item.id}
              onClick={() => viewDetails(item.id)}
              className="glass-panel cursor-pointer rounded-2xl overflow-hidden hover:shadow-md transition-all duration-200 border border-slate-200/60 dark:border-slate-800/60 group"
            >
              {/* Image asset container */}
              <div className="h-44 w-full bg-slate-900 flex items-center justify-center overflow-hidden relative">
                <img
                  src={item.image_base64}
                  alt={item.common_name}
                  className="h-full w-full object-cover opacity-75 group-hover:opacity-90 transition duration-300"
                />
                <span className="absolute top-3 left-3 rounded-md bg-emerald-900/80 px-2 py-0.5 text-[9px] font-bold text-white uppercase tracking-wider backdrop-blur-sm">
                  {item.species}
                </span>
                <span className="absolute bottom-3 right-3 rounded-lg bg-black/50 p-2 text-white opacity-0 group-hover:opacity-100 transition duration-200 backdrop-blur-sm">
                  <Eye className="h-4.5 w-4.5" />
                </span>
              </div>

              {/* Text content details */}
              <div className="p-5 space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 font-mono">Record #{item.id}</span>
                    <span className="text-[10px] font-bold uppercase rounded-md px-1.5 py-0.5 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400">
                      {(item.confidence * 100).toFixed(0)}% Conf
                    </span>
                  </div>
                  <h4 className="font-extrabold text-slate-950 dark:text-slate-50 text-lg mt-1.5 group-hover:text-emerald-650 dark:group-hover:text-emerald-400 transition-colors">
                    {item.common_name}
                  </h4>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <span className="flex items-center">
                    <Calendar className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  <button
                    onClick={e => handleDeleteItem(e, item.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:text-rose-400 transition"
                    title="Delete record"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Details Modal overlay */}
      {activeRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="glass-card w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
            {/* Modal header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  Observation #{activeRecord.id}
                </span>
                <h3 className="text-lg font-bold text-slate-950 dark:text-slate-50 mt-1">
                  {activeRecord.common_name} Observation Profile
                </h3>
              </div>
              <button
                onClick={() => setActiveRecord(null)}
                className="rounded-lg p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-white transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal content */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Image */}
                <div className="md:col-span-5 rounded-xl border border-slate-200 overflow-hidden bg-slate-950 flex items-center justify-center dark:border-slate-800 h-44">
                  <img
                    src={activeRecord.image_base64}
                    alt={activeRecord.common_name}
                    className="max-h-full max-w-full object-cover"
                  />
                </div>

                {/* Metrics */}
                <div className="md:col-span-7 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Confidence</span>
                      <p className="text-lg font-extrabold text-slate-950 dark:text-slate-50">{(activeRecord.confidence * 100).toFixed(1)}%</p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Prediction Latency</span>
                      <p className="text-lg font-extrabold text-slate-950 dark:text-slate-50">{activeRecord.prediction_time_ms} ms</p>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500 space-y-1">
                    <p><span className="font-semibold text-slate-700 dark:text-slate-300">Scientific Name:</span> {activeRecord.species}</p>
                    <p><span className="font-semibold text-slate-700 dark:text-slate-300">Logged On:</span> {new Date(activeRecord.created_at).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Species details */}
              <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                <div className="space-y-1">
                  <h4 className="text-xs font-bold text-slate-400 uppercase">Taxonomic Overview</h4>
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-350">{activeRecord.description}</p>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Habitat</span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{activeRecord.habitat}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Dietary Profile</span>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mt-1">{activeRecord.diet}</p>
                  </div>
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 dark:bg-slate-950 dark:border-slate-900">
                    <span className="text-[10px] font-semibold text-slate-400 uppercase">Red List Status</span>
                    <p className="text-xs font-bold text-emerald-600 mt-1">{activeRecord.conservation_status}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal footer */}
            <div className="flex justify-end items-center px-6 py-4 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 space-x-3">
              <button
                onClick={() => downloadPredictionPDF(activeRecord)}
                className="flex items-center space-x-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 transition"
              >
                <FileDown className="h-4 w-4" />
                <span>Export Report PDF</span>
              </button>
              <button
                onClick={() => setActiveRecord(null)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-350 dark:hover:bg-slate-800 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
