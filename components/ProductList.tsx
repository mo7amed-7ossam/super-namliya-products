
import React from 'react';
import { 
  Trash2, 
  Edit3, 
  Boxes, 
  TrendingUp,
  Tag,
  Package2,
  ChevronLeft,
  Wallet,
  Store,
  Zap
} from 'lucide-react';
import { Product } from '../types';

interface ProductListProps {
  products: Product[];
  onDelete: (id: string) => void;
  onEdit: (product: Product) => void;
}

const ProductList: React.FC<ProductListProps> = ({ products, onDelete, onEdit }) => {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-32 bg-white rounded-[3rem] border border-slate-200 shadow-sm animate-in fade-in zoom-in duration-500">
        <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mb-6 ring-8 ring-indigo-50/50">
          <Boxes size={48} className="text-indigo-200" />
        </div>
        <h3 className="text-xl font-black text-slate-800 mb-2">القائمة فارغة تماماً</h3>
        <p className="text-slate-400 font-medium">ابدأ بإدخال بيانات أول صنف لمتابعة أرباحك</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 animate-in fade-in slide-in-from-bottom-8 duration-700 pb-12">
      {products.map((product) => {
        const u = product.units;
        const prices = product.prices;
        const conv = product.conversions;
        
        const profitCarton = prices.selling.carton - prices.cost.carton;
        const profitPack = prices.selling.pack - prices.cost.pack;
        const profitPiece = prices.selling.piece - prices.cost.piece;

        return (
          <div key={product.id} className="bg-white rounded-[3rem] border border-slate-200 shadow-sm overflow-hidden hover:shadow-2xl hover:border-indigo-100 transition-all group relative">
            
            {/* 1. رأس البطاقة: الاسم والتعبئة */}
            <div className="p-8 bg-slate-50/50 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-white rounded-[1.8rem] border border-slate-200 flex items-center justify-center text-indigo-600 shadow-sm group-hover:bg-indigo-600 group-hover:text-white group-hover:rotate-6 transition-all duration-500 shrink-0">
                  <Package2 size={32} />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-slate-800 mb-2 leading-tight">{product.name}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 bg-indigo-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black shadow-lg shadow-indigo-100">
                      1 {u.carton}
                    </div>
                    <ChevronLeft size={14} className="text-slate-300" />
                    {product.hasMediumUnit && (
                      <>
                        <div className="flex items-center gap-1.5 bg-white border border-slate-200 text-slate-600 px-3 py-1.5 rounded-xl text-[10px] font-black">
                          <span className="text-indigo-400 font-bold">#</span>
                          {conv.packsInCarton} {u.pack}
                        </div>
                        <ChevronLeft size={14} className="text-slate-300" />
                      </>
                    )}
                    <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-600 border border-emerald-100 px-3 py-1.5 rounded-xl text-[10px] font-black">
                      <Tag size={12} />
                      {product.totalPieces} {u.piece}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={() => onEdit(product)}
                  className="px-6 py-3.5 bg-white text-slate-600 hover:text-indigo-600 border border-slate-200 rounded-2xl transition-all shadow-sm active:scale-95 flex items-center gap-2 text-xs font-black"
                >
                  <Edit3 size={16} /> تعديل
                </button>
                <button 
                  onClick={() => onDelete(product.id)}
                  className="p-3.5 bg-white text-slate-400 hover:text-rose-600 border border-slate-200 rounded-2xl transition-all shadow-sm active:scale-95"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            </div>

            {/* 2. جسم البطاقة: الأسعار والأرباح */}
            <div className="p-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* عمود: جملة الشراء */}
                <div className="bg-orange-50/30 rounded-[2.5rem] p-6 border border-orange-100/50 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-6 text-orange-700">
                    <Store size={18} className="opacity-70" />
                    <span className="text-xs font-black uppercase tracking-widest">جملة الشراء</span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-orange-100 pb-2">
                      <span className="text-[10px] font-bold text-slate-400">{u.carton}</span>
                      <span className="text-lg font-black text-slate-800">{prices.cost.carton.toFixed(2)}</span>
                    </div>
                    <div className="space-y-2">
                      {product.hasMediumUnit && (
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-slate-400">{u.pack}</span>
                          <span className="text-xs font-black text-slate-700">{prices.cost.pack.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400">{u.piece}</span>
                        <span className="text-xs font-black text-slate-700">{prices.cost.piece.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* عمود: متوسط السوق */}
                <div className="bg-blue-50/30 rounded-[2.5rem] p-6 border border-blue-100/50 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-6 text-blue-700">
                    <TrendingUp size={18} className="opacity-70" />
                    <span className="text-xs font-black uppercase tracking-widest">متوسط السوق</span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-blue-100 pb-2">
                      <span className="text-[10px] font-bold text-slate-400">{u.carton}</span>
                      <span className="text-lg font-black text-slate-800">{prices.market.carton.toFixed(2)}</span>
                    </div>
                    <div className="space-y-2">
                      {product.hasMediumUnit && (
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-slate-400">{u.pack}</span>
                          <span className="text-xs font-black text-slate-700">{prices.market.pack.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-400">{u.piece}</span>
                        <span className="text-xs font-black text-slate-700">{prices.market.piece.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* عمود: أسعارنا (للبيع) */}
                <div className="bg-slate-900 rounded-[2.5rem] p-6 border border-slate-800 shadow-xl flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-6 text-emerald-400">
                    <Zap size={18} className="animate-pulse" />
                    <span className="text-xs font-black uppercase tracking-widest">أسعارنا للبيع</span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-slate-700 pb-2">
                      <span className="text-[10px] font-bold text-slate-500">{u.carton}</span>
                      <span className="text-xl font-black text-white">{prices.selling.carton.toFixed(2)}</span>
                    </div>
                    <div className="space-y-2">
                      {product.hasMediumUnit && (
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-slate-500">{u.pack}</span>
                          <span className="text-sm font-black text-emerald-100">{prices.selling.pack.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-slate-500">{u.piece}</span>
                        <span className="text-sm font-black text-emerald-100">{prices.selling.piece.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* عمود: مكسبنا الصافي (النقدي) */}
                <div className="bg-indigo-600 rounded-[2.5rem] p-6 border border-indigo-500 shadow-xl shadow-indigo-100 flex flex-col justify-between">
                  <div className="flex items-center gap-2 mb-6 text-indigo-100">
                    <Wallet size={18} className="opacity-80" />
                    <span className="text-xs font-black uppercase tracking-widest">مكسبنا النقدي</span>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b border-indigo-400/50 pb-2">
                      <span className="text-[10px] font-bold text-indigo-200">{u.carton}</span>
                      <span className="text-xl font-black text-white">+{profitCarton.toFixed(2)}</span>
                    </div>
                    <div className="space-y-2">
                      {product.hasMediumUnit && (
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-indigo-200">{u.pack}</span>
                          <span className="text-sm font-black text-white">+{profitPack.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center">
                        <span className="text-[9px] font-bold text-indigo-200">{u.piece}</span>
                        <span className="text-sm font-black text-white">+{profitPiece.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default ProductList;
