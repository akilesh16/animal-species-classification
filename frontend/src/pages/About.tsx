import React, { useEffect, useState } from 'react';
import { api } from '../utils/api';
import type { ModelInfoResponse } from '../utils/api';
import { Cpu, Layers, HardDrive, Loader2, AlertCircle, Award } from 'lucide-react';

export const About: React.FC = () => {
  const [modelInfo, setModelInfo] = useState<ModelInfoResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchModelInfo = async () => {
      try {
        setLoading(true);
        const data = await api.getModelInfo();
        setModelInfo(data);
      } catch (err: any) {
        console.error(err);
        setError('Failed to load dynamic model evaluation metrics. Please check backend.');
      } finally {
        setLoading(false);
      }
    };
    fetchModelInfo();
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">AI & Machine Learning Specification</h1>
        <p className="text-md text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Technical specifications of the MobileNetV2 Transfer Learning network and metrics calculated during training.
        </p>
      </div>

      {/* Model Spec Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Architecture */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
            <Cpu className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">MobileNetV2 Backbone</h3>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            The classifier utilizes a **MobileNetV2** deep neural network backbone. Featuring inverted residual blocks and depthwise separable convolutions, it drastically reduces computational complexity and memory footprint, making it ideal for edge CPU classification.
          </p>
        </div>

        {/* Transfer Learning */}
        <div className="glass-panel rounded-2xl p-6 space-y-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400">
            <Layers className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Transfer Learning Classifier Head</h3>
          <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            By adapting feature representations learned from large datasets, the model extracts high-level textures and shapes. A custom classification head—consisting of Dropout regularizers, a Linear projection layer (256 units), and a Softmax output layer—maps features to species categories.
          </p>
        </div>
      </div>

      {/* Real Model Metrics Card */}
      <div className="glass-panel rounded-2xl p-6 md:p-8 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <Award className="h-5.5 w-5.5 text-emerald-600 dark:text-emerald-450" />
          <span>Real-time Training Evaluation Metrics</span>
        </h3>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-10 space-y-3">
            <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
            <p className="text-xs text-slate-500">Reading training logs...</p>
          </div>
        ) : error || !modelInfo ? (
          <div className="flex items-center space-x-3 rounded-xl bg-amber-50 p-4 border border-amber-200 text-amber-800 dark:bg-amber-950/20 dark:border-amber-900/30 dark:text-amber-400">
            <AlertCircle className="h-5 w-5 shrink-0" />
            <span className="text-xs">{error || 'Metrics unavailable.'}</span>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Numeric Indicators */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Validation Accuracy", value: `${(modelInfo.accuracy * 100).toFixed(2)}%`, color: "text-emerald-600 dark:text-emerald-400" },
                { label: "Macro F1 Score", value: modelInfo.f1_score.toFixed(3), color: "text-teal-600 dark:text-teal-400" },
                { label: "Macro Precision", value: modelInfo.precision.toFixed(3), color: "text-slate-800 dark:text-slate-100" },
                { label: "Macro Recall", value: modelInfo.recall.toFixed(3), color: "text-slate-800 dark:text-slate-100" }
              ].map((metric) => (
                <div key={metric.label} className="bg-slate-50/50 p-4 border border-slate-100 rounded-xl dark:bg-slate-900/50 dark:border-slate-800">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{metric.label}</div>
                  <div className={`text-2xl font-black mt-1 ${metric.color}`}>{metric.value}</div>
                </div>
              ))}
            </div>

            {/* Split and training time info */}
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 dark:border-slate-800 pt-4">
              <p><span className="font-semibold text-slate-700 dark:text-slate-350">Training Time:</span> {modelInfo.training_time_sec} seconds</p>
              <p><span className="font-semibold text-slate-700 dark:text-slate-350">Framework:</span> {modelInfo.framework}</p>
              <p><span className="font-semibold text-slate-700 dark:text-slate-350">Split (Train / Val):</span> {modelInfo.dataset_split.train} / {modelInfo.dataset_split.val} samples</p>
            </div>

            {/* Confusion Matrix Table */}
            <div className="space-y-4">
              <div className="text-sm font-bold text-slate-900 dark:text-white">Confusion Matrix (Validation Set predictions)</div>
              
              <div className="overflow-x-auto border border-slate-200/60 dark:border-slate-800/60 rounded-xl">
                <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-center text-xs">
                  <thead className="bg-slate-50 dark:bg-slate-900/60 font-bold text-slate-900 dark:text-white">
                    <tr>
                      <th className="px-4 py-3 text-left font-bold uppercase tracking-wider">Actual \ Predicted</th>
                      {modelInfo.classes.map((cls) => (
                        <th key={cls} className="px-4 py-3 font-semibold">{cls}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800 bg-white dark:bg-slate-950/20 font-mono">
                    {modelInfo.confusion_matrix.map((row, rIdx) => (
                      <tr key={rIdx}>
                        <td className="px-4 py-3 text-left font-bold bg-slate-50/50 dark:bg-slate-900/20 text-slate-700 dark:text-slate-300">
                          {modelInfo.classes[rIdx]}
                        </td>
                        {row.map((val, cIdx) => {
                          const isDiagonal = rIdx === cIdx;
                          let bgClass = "bg-white dark:bg-slate-950";
                          if (isDiagonal && val > 0) bgClass = "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold";
                          else if (!isDiagonal && val > 0) bgClass = "bg-rose-500/10 text-rose-600 dark:text-rose-400";
                          
                          return (
                            <td key={cIdx} className={`px-4 py-3 border-l border-slate-150 dark:border-slate-850 ${bgClass}`}>
                              {val}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-normal">
                * Note: The confusion matrix displays actual prediction distributions calculated on validation image samples. Diagonal cells represent correct matches.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Processing Pipeline Diagram */}
      <div className="glass-panel rounded-2xl p-6 md:p-8 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
          <HardDrive className="h-5.5 w-5.5 text-emerald-600" />
          <span>Inference Feature Activation Pipeline</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4 relative">
          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">1</div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Observation Image Upload</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Image matrix is parsed by FastAPI, converted to high-res tensors, and downscaled for web visualization.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">2</div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">ImageNet Preprocessing</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Tensors are cropped to 224x224 and normalized against standard channel means `[0.485, 0.456, 0.406]` and std `[0.229, 0.224, 0.225]`.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">3</div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">MobileNetV2 Backbone</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Feed-forward feature propagation extracts low-level shape contours and high-level taxonomic textures.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-600 font-bold text-white text-xs">4</div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">Softmax Taxonomy Mapping</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Linear layer outputs logits which are converted to percentages via Softmax, matching the animal to database ecological metadata.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
