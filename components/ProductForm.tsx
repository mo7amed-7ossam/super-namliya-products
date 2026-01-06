
import React, { useState, useEffect } from 'react';
import { PlusCircle, Save, X, Calculator, Tag, Info } from 'lucide-react';
import { Product, UnitPrices } from '../types';

interface PriceFieldProps {
  type: 'cost' | 'market' | 'selling';
  unit: keyof UnitPrices;
  label: string;
  color: string;
  prices: {
    cost: UnitPrices;
    market: UnitPrices;
    selling: UnitPrices;
  };
  onChange: (type: 'cost' | 'market' | 'selling', unit: keyof UnitPrices, value: number) => void;
}

const PriceField = ({ type, unit, label, color, prices, onChange }: PriceFieldProps) => (
  <div className="flex-1 min-w-[80px]">
    <div className="flex justify-between items-center mb-1">
      <label className="text-[10px] text-slate-400 font-bold truncate" title={label}>{label}</label>
      <span className="text-[8px] text-slate-300 font-black">ج.م</span>
    </div>
    <input 
      type="number"
      step="0.01"
      value={prices[type][unit] || ''}
      onChange={(e) => onChange(type, unit, parseFloat(e.target.value) || 0)}
      className={`w-full p-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all ${color}`}
      placeholder="0.00"
    />
  </div>
);

interface ProductFormProps {
  onAdd: (product: Product) => void;
  editingProduct: Product | null;
  onCancelEdit: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onAdd, editingProduct, onCancelEdit }) => {
  const [name, setName] = useState('');
  const [hasMediumUnit, setHasMediumUnit] = useState(true);
  
  const largeUnitOptions = ['كرتونة', 'شكارة', 'طرد', 'بالتة', 'صندوق', 'شوال', 'برميل', 'دسته كبيرة', 'صفيحة'];
  const mediumUnitOptions = ['باكت', 'دستة', 'لفة', 'رابطة', 'علبة كبيرة', 'كيلو', 'لتر', 'قالب'];
  const smallUnitOptions = ['قطعة', 'علبة', 'كيس', 'زجاجة', 'حبة', 'كيلو', 'جرام', 'لتر', 'مل', 'متر', 'شريط'];

  const [units, setUnits] = useState({
    carton: 'كرتونة',
    pack: 'باكت',
    piece: 'قطعة'
  });
  
  const [conversions, setConversions] = useState({ packsInCarton: 1, piecesInPack: 1 });
  const [prices, setPrices] = useState({
    cost: { carton: 0, pack: 0, piece: 0 },
    market: { carton: 0, pack: 0, piece: 0 },
    selling: { carton: 0, pack: 0, piece: 0 }
  });

  const totalCalculatedPieces = hasMediumUnit 
    ? (conversions.packsInCarton * conversions.piecesInPack) 
    : conversions.packsInCarton;

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setHasMediumUnit(editingProduct.hasMediumUnit);
      setUnits(editingProduct.units || { carton: 'كرتونة', pack: 'باكت', piece: 'قطعة' });
      setConversions(editingProduct.conversions);
      setPrices(editingProduct.prices);
    } else {
      resetForm();
    }
  }, [editingProduct]);

  useEffect(() => {
    if (prices.cost.carton > 0) {
      const pInC = conversions.packsInCarton || 1;
      const piP = hasMediumUnit ? (conversions.piecesInPack || 1) : 1;
      setPrices(prev => ({
        ...prev,
        cost: {
          ...prev.cost,
          pack: Number((prev.cost.carton / pInC).toFixed(2)),
          piece: Number((prev.cost.carton / (pInC * piP)).toFixed(2))
        }
      }));
    }
  }, [conversions.packsInCarton, conversions.piecesInPack, hasMediumUnit]);

  const calculateAutoPrices = (type: 'cost' | 'market' | 'selling', unit: keyof UnitPrices, value: number) => {
    if (type === 'cost') {
      const pInC = conversions.packsInCarton || 1;
      const piP = hasMediumUnit ? (conversions.piecesInPack || 1) : 1;
      const newCostPrices = { ...prices.cost };
      newCostPrices[unit] = value;

      if (unit === 'carton') {
        newCostPrices.pack = Number((value / pInC).toFixed(2));
        newCostPrices.piece = Number((value / (pInC * piP)).toFixed(2));
      } else if (unit === 'pack') {
        newCostPrices.carton = Number((value * pInC).toFixed(2));
        newCostPrices.piece = Number((value / piP).toFixed(2));
      } else if (unit === 'piece') {
        const packVal = value * piP;
        newCostPrices.pack = Number(packVal.toFixed(2));
        newCostPrices.carton = Number((packVal * pInC).toFixed(2));
      }
      
      setPrices(prev => ({ ...prev, cost: newCostPrices }));
    } else {
      setPrices(prev => ({
        ...prev,
        [type]: { ...prev[type], [unit]: value }
      }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const product: Product = {
      id: editingProduct?.id || crypto.randomUUID(),
      name,
      hasMediumUnit,
      units,
      conversions,
      totalPieces: totalCalculatedPieces,
      prices,
      createdAt: editingProduct?.createdAt || Date.now(),
      updatedAt: Date.now()
    };

    onAdd(product);
    resetForm();
  };

  const resetForm = () => {
    setName('');
    setHasMediumUnit(true);
    setUnits({ carton: 'كرتونة', pack: 'باكت', piece: 'قطعة' });
    setConversions({ packsInCarton: 1, piecesInPack: 1 });
    setPrices({
      cost: { carton: 0, pack: 0, piece: 0 },
      market: { carton: 0, pack: 0, piece: 0 },
      selling: { carton: 0, pack: 0, piece: 0 }
    });
  };

  return (
    <div className="bg-white rounded-2xl p-1">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="text-sm font-bold text-slate-700 block mb-2">اسم الصنف</label>
          <input 
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-bold"
            placeholder="مثال: أرز الضحى، سمن روابي.."
            required
          />
        </div>

        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/60 space-y-3">
          <div className="flex items-center gap-2 mb-1">
            <Tag size={14} className="text-indigo-600" />
            <h4 className="text-xs font-black text-slate-700">تحديد نوع الوحدات</h4>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">كبير</label>
              <select 
                value={units.carton}
                onChange={(e) => setUnits(u => ({...u, carton: e.target.value}))}
                className="w-full p-2 text-[11px] border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
              >
                {largeUnitOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">متوسط</label>
              <select 
                value={units.pack}
                onChange={(e) => setUnits(u => ({...u, pack: e.target.value}))}
                className="w-full p-2 text-[11px] border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 font-medium disabled:opacity-50 cursor-pointer"
                disabled={!hasMediumUnit}
              >
                {mediumUnitOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] font-bold text-slate-400 block mb-1 uppercase">صغير</label>
              <select 
                value={units.piece}
                onChange={(e) => setUnits(u => ({...u, piece: e.target.value}))}
                className="w-full p-2 text-[11px] border border-slate-200 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 font-medium cursor-pointer"
              >
                {smallUnitOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100/50 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black text-indigo-900 flex items-center gap-2">
              <Calculator size={14} /> إعدادات التعبئة
            </h4>
            
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-bold transition-colors ${hasMediumUnit ? 'text-indigo-600' : 'text-slate-500'}`}>وحدة متوسطة ({units.pack})</span>
              <button 
                type="button"
                onClick={() => setHasMediumUnit(!hasMediumUnit)}
                className={`relative inline-flex h-5 w-10 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${hasMediumUnit ? 'bg-indigo-600' : 'bg-slate-300'}`}
              >
                <span 
                  className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${hasMediumUnit ? 'translate-x-0' : '-translate-x-5'}`}
                />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">الـ {units.carton} كم {hasMediumUnit ? units.pack : units.piece}؟</label>
              <input 
                type="number"
                min="1"
                value={conversions.packsInCarton}
                onChange={(e) => setConversions(p => ({ ...p, packsInCarton: Math.max(1, parseInt(e.target.value) || 1) }))}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className={!hasMediumUnit ? 'opacity-30' : ''}>
              <label className="text-[10px] font-bold text-slate-500 block mb-1">الـ {units.pack} كم {units.piece}؟</label>
              <input 
                type="number"
                min="1"
                value={conversions.piecesInPack}
                onChange={(e) => setConversions(p => ({ ...p, piecesInPack: Math.max(1, parseInt(e.target.value) || 1) }))}
                className="w-full p-2 bg-white border border-slate-200 rounded-lg text-sm font-bold text-indigo-600 focus:ring-2 focus:ring-indigo-500 outline-none"
                disabled={!hasMediumUnit}
              />
            </div>
          </div>
        </div>

        {[
          { id: 'cost', label: 'جملة الشراء من التاجر (ج.م)', color: 'bg-orange-50/30' },
          { id: 'market', label: 'أسعار السوق المتداولة (ج.م)', color: 'bg-blue-50/30' },
          { id: 'selling', label: 'أسعارنا المقترحة للبيع (ج.م)', color: 'bg-emerald-50/30' }
        ].map((group) => (
          <div key={group.id} className={`${group.color} p-3 rounded-xl border border-slate-100`}>
            <p className="text-[11px] font-black text-slate-600 mb-2">{group.label}</p>
            <div className="flex gap-2">
              <PriceField type={group.id as any} unit="carton" label={units.carton} color="bg-white" prices={prices} onChange={calculateAutoPrices} />
              {hasMediumUnit && <PriceField type={group.id as any} unit="pack" label={units.pack} color="bg-white" prices={prices} onChange={calculateAutoPrices} />}
              <PriceField type={group.id as any} unit="piece" label={units.piece} color="bg-white" prices={prices} onChange={calculateAutoPrices} />
            </div>
          </div>
        ))}

        <div className="flex gap-2 pt-2">
          <button 
            type="submit"
            className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all active:scale-95"
          >
            {editingProduct ? <Save size={18} /> : <PlusCircle size={18} />}
            <span>{editingProduct ? 'تحديث السعر' : 'حفظ الصنف'}</span>
          </button>
          {editingProduct && (
            <button 
              type="button"
              onClick={onCancelEdit}
              className="px-4 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-all"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
