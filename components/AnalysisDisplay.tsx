
import React from 'react';
import { 
  BrainCircuit, 
  Target, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  X,
  Lightbulb,
  ArrowUpRight,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { AIAnalysisResult } from '../types';

interface AnalysisDisplayProps {
  analysis: AIAnalysisResult;
  onClose: () => void;
}

const AnalysisDisplay: React.FC<AnalysisDisplayProps> = ({ analysis, onClose }) => {
  return (
    <div className="fixed inset-0 z-[500] flex items-center justify-center p-4 md:p-8 bg-slate-900/80 backdrop-blur-xl animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[3rem] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-500">
        
        {/* Header */}
        <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-200">
              <BrainCircuit size={28} />
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-800">تحليل الذكاء الاصطناعي</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">التقرير الاستراتيجي المالي</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-3 hover:bg-slate-200 rounded-2xl transition-all text-slate-400 hover:text-slate-800"
          >
            <X size={24} />
          </button>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar space-y-8">
          
          {/* Top Stats Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-indigo-50 rounded-[2.5rem] p-8 border border-indigo-100 relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-indigo-900/60 font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                  <ShieldCheck size={14} /> جودة التسعير والربحية
                </p>
                <div className="flex items-end gap-3">
                  <span className="text-6xl font-black text-indigo-600 leading-none">{analysis.profitabilityScore}</span>
                  <span className="text-xl font-black text-indigo-400 mb-1">/ 100</span>
                </div>
                <div className="w-full bg-indigo-200/50 h-3 rounded-full mt-6 overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-out"
                    style={{ width: `${analysis.profitabilityScore}%` }}
                  />
                </div>
              </div>
              <TrendingUp className="absolute -bottom-6 -left-6 w-32 h-32 text-indigo-200/40 rotate-12 opacity-50 group-hover:scale-110 transition-transform duration-700" />
            </div>

            <div className="bg-emerald-50 rounded-[2.5rem] p-8 border border-emerald-100 relative overflow-hidden group">
              <div className="relative z-10">
                <p className="text-emerald-900/60 font-black text-xs uppercase tracking-widest mb-2 flex items-center gap-2">
                  <Target size={14} /> الفارق عن أسعار السوق
                </p>
                <div className="flex items-end gap-3">
                  <span className="text-6xl font-black text-emerald-600 leading-none">{Math.abs(analysis.marketGap)}%</span>
                  <span className="text-lg font-black text-emerald-400 mb-1">
                    {analysis.marketGap >= 0 ? 'أغلى من السوق' : 'أرخص من السوق'}
                  </span>
                </div>
                <div className="mt-6 flex gap-2">
                  {[...Array(5)].map((_, i) => (
                    <div 
                      key={i} 
                      className={`h-3 flex-1 rounded-full ${i < (Math.abs(analysis.marketGap) / 5) ? 'bg-emerald-500' : 'bg-emerald-200/40'}`}
                    />
                  ))}
                </div>
              </div>
              <ArrowUpRight className="absolute -bottom-6 -left-6 w-32 h-32 text-emerald-200/40 -rotate-12 opacity-50 group-hover:scale-110 transition-transform duration-700" />
            </div>
          </div>

          {/* Summary Section */}
          <div className="bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-sm relative overflow-hidden">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                <Zap size={20} />
              </div>
              <h4 className="text-lg font-black text-slate-800">الملخص الاستراتيجي</h4>
            </div>
            <p className="text-slate-600 font-bold leading-relaxed text-lg text-justify whitespace-pre-wrap">
              {analysis.summary}
            </p>
          </div>

          {/* Recommendations Section */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 mb-2 px-4">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-100">
                <Lightbulb size={20} />
              </div>
              <h4 className="text-lg font-black text-slate-800">توصيات المحلل المالي</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {analysis.recommendations.map((rec, index) => (
                <div 
                  key={index} 
                  className="bg-slate-50 border border-slate-100 rounded-3xl p-6 flex gap-4 items-start group hover:bg-white hover:border-indigo-200 hover:shadow-xl hover:shadow-slate-100 transition-all duration-300"
                >
                  <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0 group-hover:bg-indigo-600 group-hover:border-indigo-600 transition-colors">
                    <span className="text-xs font-black text-slate-400 group-hover:text-white">{index + 1}</span>
                  </div>
                  <p className="text-sm font-bold text-slate-600 group-hover:text-slate-900 leading-relaxed">
                    {rec}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-8 border-t border-slate-100 bg-slate-50/30 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex items-center gap-4 text-slate-400">
             <div className="flex items-center gap-2">
               <CheckCircle2 size={16} className="text-emerald-500" />
               <span className="text-[10px] font-black uppercase tracking-tighter">التحليل دقيق بناءً على السوق الحالي</span>
             </div>
          </div>
          <button 
            onClick={onClose}
            className="w-full md:w-auto px-12 py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-indigo-600 transition-all active:scale-95"
          >
            حسناً، فهمت التوصيات
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalysisDisplay;
