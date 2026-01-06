
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { Product } from '../types';

interface DashboardProps {
  products: Product[];
}

const Dashboard: React.FC<DashboardProps> = ({ products }) => {
  const chartData = useMemo(() => {
    return products.slice(0, 8).map(p => ({
      name: p.name.length > 10 ? p.name.substring(0, 10) + '..' : p.name,
      'تكلفة': p.prices.cost.piece,
      'بيع': p.prices.selling.piece,
      'سوق': p.prices.market.piece
    }));
  }, [products]);

  const stats = useMemo(() => {
    if (products.length === 0) return null;
    
    const avgMargin = products.reduce((acc, p) => {
      const m = ((p.prices.selling.piece - p.prices.cost.piece) / p.prices.selling.piece) * 100;
      return acc + m;
    }, 0) / products.length;

    const totalItems = products.length;
    
    const mostProfitable = [...products].sort((a, b) => {
      const ma = ((a.prices.selling.piece - a.prices.cost.piece) / a.prices.selling.piece);
      const mb = ((b.prices.selling.piece - b.prices.cost.piece) / b.prices.selling.piece);
      return mb - ma;
    })[0];

    return { avgMargin, totalItems, mostProfitable };
  }, [products]);

  if (products.length === 0) {
    return (
      <div className="py-12 text-center text-slate-400 italic">
        أضف منتجات لعرض الإحصائيات
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 mb-1">إجمالي الأصناف</p>
          <p className="text-3xl font-black text-slate-900">{stats?.totalItems}</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 mb-1">متوسط هامش الربح</p>
          <p className="text-3xl font-black text-green-600">{stats?.avgMargin.toFixed(1)}%</p>
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <p className="text-xs font-bold text-slate-400 mb-1">الأكثر ربحية</p>
          <p className="text-lg font-black text-indigo-600 truncate">{stats?.mostProfitable?.name}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm h-[400px]">
          <h3 className="text-sm font-bold text-slate-700 mb-6">مقارنة الأسعار (للقطعة)</h3>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 0, right: 0, left: 0, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                cursor={{ fill: '#f8fafc' }}
              />
              <Bar dataKey="بيع" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="تكلفة" fill="#fb923c" radius={[4, 4, 0, 0]} barSize={20} />
              <Bar dataKey="سوق" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <h3 className="text-sm font-bold text-slate-700 mb-4">أفضل الأصناف من حيث هامش الربح</h3>
          <div className="space-y-4">
            {products.slice(0, 5).sort((a,b) => (b.prices.selling.piece - b.prices.cost.piece) - (a.prices.selling.piece - a.prices.cost.piece)).map((p, i) => {
              const profit = p.prices.selling.piece - p.prices.cost.piece;
              return (
                <div key={i} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-black text-slate-300">#0{i+1}</span>
                    <span className="text-sm font-bold text-slate-700">{p.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-bold text-indigo-600">+{profit.toFixed(2)} ج.م</span>
                    <div className="w-24 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
                      <div className="bg-indigo-500 h-full" style={{ width: `${Math.min(100, (profit / p.prices.selling.piece) * 300)}%` }}></div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
