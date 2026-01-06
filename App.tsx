
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Download, 
  Upload,
  BrainCircuit, 
  Package, 
  ChevronLeft,
  RefreshCw,
  LayoutDashboard,
  MessageSquare,
  X,
  Coins,
  CheckCircle2,
  AlertCircle,
  Info,
  Loader2,
  FileJson,
  AlertTriangle,
  History,
  Database,
  Calendar,
  Clock,
  Eye,
  EyeOff
} from 'lucide-react';
import { Product, AIAnalysisResult } from './types';
import { storageService, RestoreInfo } from './services/storage';
import { aiService } from './services/gemini';
import ProductForm from './components/ProductForm';
import ProductList from './components/ProductList';
import Dashboard from './components/Dashboard';
import AnalysisDisplay from './components/AnalysisDisplay';

type NotificationType = 'success' | 'error' | 'info' | 'loading';

interface NotificationState {
  message: string;
  type: NotificationType;
  visible: boolean;
}

const App: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [view, setView] = useState<'list' | 'dashboard'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNotesModalOpen, setIsNotesModalOpen] = useState(false);
  const [userAnalysisNotes, setUserAnalysisNotes] = useState('');
  const [restoreInfo, setRestoreInfo] = useState<RestoreInfo | null>(null);
  const [isStatusVisible, setIsStatusVisible] = useState(true);
  
  // حالات التأكيد المخصصة (Modals State)
  const [pendingImport, setPendingImport] = useState<{ products: Product[], backupDate: number } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Product | null>(null);
  const [pendingClearAll, setPendingClearAll] = useState(false);
  
  const [notification, setNotification] = useState<NotificationState>({
    message: '',
    type: 'info',
    visible: false
  });
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const notificationTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showNotification = (message: string, type: NotificationType = 'info', duration = 3000) => {
    if (notificationTimeoutRef.current) clearTimeout(notificationTimeoutRef.current);
    setNotification({ message, type, visible: true });
    if (type !== 'loading') {
      notificationTimeoutRef.current = setTimeout(() => {
        setNotification(prev => ({ ...prev, visible: false }));
      }, duration);
    }
  };

  useEffect(() => {
    const savedProducts = storageService.getProducts();
    const savedRestoreInfo = storageService.getRestoreInfo();
    setProducts(savedProducts);
    setRestoreInfo(savedRestoreInfo);
  }, []);

  const updateProductsStateAndStorage = (newProducts: Product[]) => {
    setProducts(newProducts);
    storageService.saveProducts(newProducts);
  };

  const handleAddOrUpdateProduct = (product: Product) => {
    const isUpdate = products.some(p => p.id === product.id);
    const existingIndex = products.findIndex(p => p.id === product.id);
    let newProducts;
    
    if (existingIndex > -1) {
      newProducts = [...products];
      newProducts[existingIndex] = product;
    } else {
      newProducts = [product, ...products];
    }
    
    updateProductsStateAndStorage(newProducts);
    setEditingProduct(null);
    showNotification(
      isUpdate ? `تم تحديث بيانات "${product.name}"` : `تم إضافة "${product.name}" للقائمة`,
      'success'
    );
  };

  const handleDeleteRequest = (id: string) => {
    const product = products.find(p => p.id === id);
    if (product) setPendingDelete(product);
  };

  const confirmDelete = () => {
    if (pendingDelete) {
      const newProducts = products.filter(p => p.id !== pendingDelete.id);
      updateProductsStateAndStorage(newProducts);
      if (editingProduct?.id === pendingDelete.id) setEditingProduct(null);
      showNotification(`تم حذف "${pendingDelete.name}" بنجاح`, 'info');
      setPendingDelete(null);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setIsSidebarOpen(true);
    showNotification(`تعديل: ${product.name}`, 'info');
  };

  const handleAIAnalysis = async () => {
    setIsNotesModalOpen(false);
    setIsAnalyzing(true);
    showNotification('جاري تحليل البيانات واستخراج التوصيات...', 'loading');
    try {
      const result = await aiService.analyzeProducts(products, userAnalysisNotes);
      if (result) {
        setAnalysis(result);
        setUserAnalysisNotes('');
        setNotification(prev => ({ ...prev, visible: false }));
      } else {
        showNotification('فشل التحليل، يرجى التحقق من الاتصال', 'error');
      }
    } catch (e) {
      showNotification('خطأ في معالجة طلب التحليل', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleExportData = () => {
    if (products.length === 0) return showNotification('لا توجد بيانات لتصديرها', 'error');
    
    const now = new Date();
    const exportPayload = {
      version: "1.1",
      exportedAt: now.getTime(),
      formattedDate: now.toLocaleString('ar-EG'),
      products: products
    };

    const dataStr = JSON.stringify(exportPayload, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    
    const dateStr = now.toLocaleDateString('en-GB').replace(/\//g, '-');
    const timeStr = now.toLocaleTimeString('en-GB', { hour12: false }).replace(/:/g, '-');
    
    link.href = url;
    link.download = `namliya-backup-${dateStr}-${timeStr}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showNotification('تم تحميل النسخة الاحتياطية مع التاريخ والوقت', 'success');
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    showNotification('جاري فحص جودة الملف...', 'loading');
    const reader = new FileReader();
    
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        if (!content) throw new Error("الملف فارغ");
        
        const importedData = JSON.parse(content);
        const rawProducts = Array.isArray(importedData) 
          ? importedData 
          : (importedData.products && Array.isArray(importedData.products) ? importedData.products : null);

        const backupDate = importedData.exportedAt || Date.now();

        if (!rawProducts) throw new Error("تنسيق الملف غير مدعوم أو البيانات تالفة");

        const normalizedProducts: Product[] = rawProducts
          .filter((p: any) => p && p.name)
          .map((p: any) => ({
            id: p.id || crypto.randomUUID(),
            name: p.name,
            hasMediumUnit: p.hasMediumUnit !== undefined ? p.hasMediumUnit : true,
            units: p.units || { carton: 'كرتونة', pack: 'باكت', piece: 'قطعة' },
            conversions: p.conversions || { packsInCarton: 1, piecesInPack: 1 },
            totalPieces: p.totalPieces || 1,
            prices: p.prices || {
              cost: { carton: 0, pack: 0, piece: 0 },
              market: { carton: 0, pack: 0, piece: 0 },
              selling: { carton: 0, pack: 0, piece: 0 }
            },
            createdAt: p.createdAt || Date.now(),
            updatedAt: Date.now()
          }));
        
        if (normalizedProducts.length === 0) throw new Error("لم يتم العثور على منتجات صالحة في الملف");

        setPendingImport({ products: normalizedProducts, backupDate });
        setNotification(prev => ({ ...prev, visible: false }));
      } catch (err: any) {
        showNotification(`مشكلة في الاستيراد: ${err.message}`, 'error', 5000);
      }
    };
    
    reader.onerror = () => showNotification("فشل قراءة الملف من جهازك", "error");
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmImport = () => {
    if (pendingImport) {
      updateProductsStateAndStorage(pendingImport.products);
      
      const info: RestoreInfo = {
        restoredAt: Date.now(),
        backupDate: pendingImport.backupDate,
        itemCount: pendingImport.products.length
      };
      
      storageService.saveRestoreInfo(info);
      setRestoreInfo(info);
      setIsStatusVisible(true);
      
      setAnalysis(null);
      setEditingProduct(null);
      setPendingImport(null);
      setView('list');
      showNotification(`تم استرداد البيانات بنجاح`, 'success');
    }
  };

  const confirmClearAll = () => {
    storageService.clearAll();
    setProducts([]);
    setAnalysis(null);
    setEditingProduct(null);
    setRestoreInfo(null);
    setPendingClearAll(false);
    showNotification('تم مسح ذاكرة التطبيق بالكامل', 'info');
  };

  const filteredProducts = useMemo(() => {
    return products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [products, searchQuery]);

  const formatDate = (ts: number) => {
    return new Date(ts).toLocaleString('ar-EG', {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC] overflow-hidden font-cairo text-right" dir="rtl">
      
      {/* شريط حالة البيانات العائم والقابل للإخفاء */}
      {restoreInfo && (
        <>
          {/* زر التبديل (عندما يكون الشريط مخفياً أو ظاهراً) */}
          <button 
            onClick={() => setIsStatusVisible(!isStatusVisible)}
            className={`fixed bottom-6 right-6 z-[460] p-4 rounded-2xl shadow-2xl transition-all duration-500 flex items-center gap-2 font-black text-xs border border-white/20 active:scale-90 ${isStatusVisible ? 'bg-slate-800 text-slate-400 hover:text-white' : 'bg-indigo-600 text-white animate-pulse'}`}
            title={isStatusVisible ? "إخفاء شريط البيانات" : "إظهار شريط البيانات"}
          >
            {isStatusVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            {!isStatusVisible && <span>بيانات النسخة</span>}
          </button>

          {/* شريط الحالة الفعلي */}
          <div className={`fixed bottom-6 right-20 left-6 md:right-auto md:left-10 z-[450] transition-all duration-700 transform ${isStatusVisible ? 'translate-y-0 opacity-100' : 'translate-y-32 opacity-0 pointer-events-none'}`}>
            <div className="bg-slate-900/90 backdrop-blur-xl text-white px-6 py-4 rounded-[2rem] shadow-2xl border border-slate-700/50 flex flex-col md:flex-row items-center gap-4 md:gap-8 overflow-hidden relative group pr-10">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 to-transparent opacity-50"></div>
              
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                  <History size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-indigo-300 uppercase tracking-tighter">وقت الاسترداد</span>
                  <span className="text-xs font-black">{formatDate(restoreInfo.restoredAt)}</span>
                </div>
              </div>

              <div className="hidden md:block w-px h-8 bg-slate-700/50 relative z-10"></div>

              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                  <Calendar size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-emerald-300 uppercase tracking-tighter">تاريخ النسخة</span>
                  <span className="text-xs font-black">{formatDate(restoreInfo.backupDate)}</span>
                </div>
              </div>

              <div className="hidden md:block w-px h-8 bg-slate-700/50 relative z-10"></div>

              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-10 bg-amber-500 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <Database size={18} />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-black text-amber-300 uppercase tracking-tighter">حمولة البيانات</span>
                  <span className="text-xs font-black">{restoreInfo.itemCount} صنف مسترد</span>
                </div>
              </div>

              {/* زر إغلاق داخلي إضافي */}
              <button 
                onClick={() => setIsStatusVisible(false)}
                className="absolute left-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-full transition-colors z-20 text-slate-500 md:hidden"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </>
      )}

      {/* Toast Notification */}
      <div className={`fixed top-6 left-1/2 -translate-x-1/2 z-[600] transition-all duration-500 transform ${notification.visible ? 'translate-y-0 opacity-100' : '-translate-y-12 opacity-0 pointer-events-none'}`}>
        <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-4 border min-w-[340px] backdrop-blur-md ${notification.type === 'success' ? 'bg-emerald-600 border-emerald-400 text-white' : notification.type === 'error' ? 'bg-rose-600 border-rose-400 text-white' : notification.type === 'loading' ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-white'}`}>
          {notification.type === 'success' && <CheckCircle2 size={22} />}
          {notification.type === 'error' && <AlertCircle size={22} />}
          {notification.type === 'info' && <Info size={22} />}
          {notification.type === 'loading' && <Loader2 size={22} className="animate-spin" />}
          <span className="font-bold text-sm leading-tight">{notification.message}</span>
        </div>
      </div>

      {/* عرض نتائج التحليل (Analysis Modal) */}
      {analysis && (
        <AnalysisDisplay analysis={analysis} onClose={() => setAnalysis(null)} />
      )}

      {/* نافذة تأكيد الاستيراد (Import Modal) */}
      {pendingImport && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-lg animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-lg rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10">
              <div className="w-20 h-20 bg-indigo-50 rounded-[2rem] flex items-center justify-center text-indigo-500 mb-6 mx-auto">
                <Database size={40} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-6 text-center">تأكيد استرداد البيانات</h3>
              
              <div className="bg-slate-50 p-6 rounded-3xl mb-8 space-y-4">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-bold">تاريخ إنشاء النسخة:</span>
                  <span className="text-slate-700 font-black flex items-center gap-2">
                    <Calendar size={14} className="text-indigo-400" />
                    {formatDate(pendingImport.backupDate)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-slate-400 font-bold">عدد الأصناف:</span>
                  <span className="text-indigo-600 font-black">{pendingImport.products.length} صنف</span>
                </div>
              </div>

              <p className="text-rose-500 font-bold text-center mb-8 text-sm leading-relaxed px-4">
                <AlertTriangle size={16} className="inline ml-1 mb-1" />
                تنبيه: سيتم حذف البيانات الحالية واستبدالها بالكامل ببيانات هذه النسخة.
              </p>

              <div className="flex gap-4">
                <button onClick={confirmImport} className="flex-1 bg-indigo-600 text-white py-5 rounded-3xl font-black shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all active:scale-95">استرداد الآن</button>
                <button onClick={() => setPendingImport(null)} className="flex-1 bg-slate-100 text-slate-600 py-5 rounded-3xl font-black hover:bg-slate-200 transition-all">إلغاء</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة تأكيد الحذف (Delete Modal) */}
      {pendingDelete && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-lg animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-rose-50 rounded-[2rem] flex items-center justify-center text-rose-500 mb-6 mx-auto">
                <Trash2 size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">حذف الصنف نهائياً</h3>
              <p className="text-slate-500 font-medium mb-8">هل أنت متأكد من حذف <span className="text-rose-600 font-black">"{pendingDelete.name}"</span>؟ سيتم مسحه من الذاكرة المحلية فوراً.</p>
              <div className="flex gap-3">
                <button onClick={confirmDelete} className="flex-1 bg-rose-600 text-white py-4 rounded-2xl font-black shadow-lg shadow-rose-100 hover:bg-rose-700 transition-all">نعم، حذف</button>
                <button onClick={() => setPendingDelete(null)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black hover:bg-slate-200 transition-all">تراجع</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* نافذة مسح الذاكرة (Clear All Modal) */}
      {pendingClearAll && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-lg animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10 text-center">
              <div className="w-20 h-20 bg-rose-100 rounded-[2rem] flex items-center justify-center text-rose-600 mb-6 mx-auto">
                <AlertTriangle size={40} />
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">مسح شامل للبيانات</h3>
              <p className="text-slate-500 font-medium mb-8">سيتم تصفير كافة السجلات والإحصائيات من متصفحك. هذه العملية لا يمكن الرجوع عنها.</p>
              <div className="flex gap-3">
                <button onClick={confirmClearAll} className="flex-1 bg-rose-600 text-white py-4 rounded-2xl font-black shadow-lg hover:bg-rose-700 transition-all">تأكيد المسح</button>
                <button onClick={() => setPendingClearAll(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-black hover:bg-slate-200 transition-all">تراجع</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-full md:w-[420px]' : 'w-0'} transition-all duration-500 bg-white border-l border-slate-200 h-screen overflow-y-auto z-30 shadow-2xl relative flex-shrink-0`}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-indigo-200">SN</div>
              <div>
                <h1 className="text-xl font-black text-slate-800">{editingProduct ? 'تعديل الصنف' : 'صنف جديد'}</h1>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Super Namliya OS</p>
              </div>
            </div>
            <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors md:hidden"><ChevronLeft className="rotate-180" /></button>
          </div>
          <ProductForm onAdd={handleAddOrUpdateProduct} editingProduct={editingProduct} onCancelEdit={() => setEditingProduct(null)} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 h-screen overflow-y-auto relative bg-slate-50/50">
        <nav className="sticky top-0 z-20 bg-white/80 backdrop-blur-xl border-b border-slate-200 px-6 py-4 flex flex-col space-y-4">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4 w-full lg:w-auto">
              {!isSidebarOpen && (
                <button onClick={() => setIsSidebarOpen(true)} className="p-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 shadow-lg transition-all scale-100 hover:scale-105"><Plus size={20} /></button>
              )}
              <div className="hidden sm:block">
                <h2 className="text-xl font-black text-slate-900 leading-none">سوبر نمليه</h2>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">إدارة التسعير الذكية</span>
                  <div className="w-1 h-1 bg-slate-300 rounded-full"></div>
                  <div className="px-1.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-md text-[9px] font-black border border-emerald-100 flex items-center gap-1"><Coins size={10} /> ج.م</div>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full lg:w-auto overflow-x-auto pb-1 lg:pb-0">
              <button onClick={handleExportData} className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 text-slate-600 rounded-2xl text-xs font-bold hover:bg-slate-50 shadow-sm shrink-0 transition-all"><Download size={16} /> تصدير</button>
              <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-5 py-3 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-2xl text-xs font-bold hover:bg-indigo-100 shadow-sm shrink-0 transition-all"><Upload size={16} /> استيراد</button>
              <button onClick={() => setPendingClearAll(true)} className="flex items-center gap-2 px-5 py-3 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold hover:bg-rose-100 shadow-sm shrink-0 transition-all"><Trash2 size={16} /> مسح</button>
              <div className="w-px h-6 bg-slate-200 mx-2 shrink-0"></div>
              <button onClick={() => products.length > 0 && setIsNotesModalOpen(true)} disabled={isAnalyzing || products.length === 0} className="px-6 py-3 bg-slate-900 text-white rounded-2xl text-xs font-bold flex items-center gap-2 hover:bg-indigo-600 transition-all disabled:opacity-50 shadow-lg shrink-0">
                {isAnalyzing ? <RefreshCw className="animate-spin" size={16} /> : <BrainCircuit size={16} />}
                <span>تحليل AI</span>
              </button>
            </div>
          </div>

          <div className="relative w-full">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="ابحث بالاسم أو السعر..."
              className="w-full pr-12 pl-4 py-4 bg-slate-100/50 border-none rounded-[1.5rem] focus:ring-2 focus:ring-indigo-500 transition-all text-sm font-medium"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </nav>

        <div className="p-6 lg:p-10 max-w-[1400px] mx-auto space-y-8 pb-32">
          <div className="flex bg-white p-1.5 rounded-2xl border border-slate-200 w-fit shadow-sm">
            <button onClick={() => setView('list')} className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-black transition-all ${view === 'list' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}><Package size={18} /> القائمة</button>
            <button onClick={() => setView('dashboard')} className={`flex items-center gap-2 px-8 py-3 rounded-xl text-sm font-black transition-all ${view === 'dashboard' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-50'}`}><LayoutDashboard size={18} /> الإحصائيات</button>
          </div>

          {view === 'list' ? (
            <ProductList products={filteredProducts} onDelete={handleDeleteRequest} onEdit={handleEditProduct} />
          ) : (
            <Dashboard products={products} />
          )}
        </div>
      </main>
      
      <input type="file" ref={fileInputRef} onChange={handleFileImport} accept=".json" className="hidden" />
      
      {/* نافذة ملاحظات AI */}
      {isNotesModalOpen && (
        <div className="fixed inset-0 z-[400] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in-95">
            <div className="p-10">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-100 rounded-2xl flex items-center justify-center text-indigo-600"><MessageSquare size={24} /></div>
                  <h3 className="text-xl font-black text-slate-800">توجيه المحلل</h3>
                </div>
                <button onClick={() => setIsNotesModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-colors"><X size={24} /></button>
              </div>
              <textarea 
                value={userAnalysisNotes}
                onChange={(e) => setUserAnalysisNotes(e.target.value)}
                placeholder="اكتب ملاحظاتك هنا (مثلاً: ركز على أسعار الأرز)..."
                className="w-full h-36 p-5 bg-slate-50 border border-slate-200 rounded-3xl focus:ring-2 focus:ring-indigo-500 transition-all outline-none font-medium text-sm resize-none"
              />
              <button onClick={handleAIAnalysis} className="w-full mt-6 bg-indigo-600 text-white py-5 rounded-3xl font-black shadow-xl hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                <BrainCircuit size={20} /> بدء التحليل الآن
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
