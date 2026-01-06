
import { GoogleGenAI, Type } from "@google/genai";
import { Product } from "../types";

export const aiService = {
  analyzeProducts: async (products: Product[], userNotes?: string) => {
    if (products.length === 0) return null;

    // الحصول على المفتاح من البيئة
    const apiKey = process.env.API_KEY;
    
    if (!apiKey) {
      console.error("API_KEY is missing. Please set it in your environment variables.");
      return null;
    }

    // إنشاء المثيل فقط عند الحاجة (داخل الدالة)
    const ai = new GoogleGenAI({ apiKey });

    // تجهيز البيانات بصيغة السوق المصري المركزة على الربح المالي
    const productsSummary = products.map(p => ({
      اسم_الصنف: p.name,
      جملة_الشراء_للقطعة: p.prices.cost.piece,
      سعرنا_للبيع_للقطعة: p.prices.selling.piece,
      متوسط_السوق_للقطعة: p.prices.market.piece,
      المكسب_الصافي_بالجنيه: p.prices.selling.piece - p.prices.cost.piece,
      وحدات_التعبئة: `الـ ${p.units.carton} تحتوي على ${p.totalPieces} ${p.units.piece}`
    }));

    const prompt = `أنت خبير مالي واستراتيجي تسعير للسوق المصري. قم بتحليل قائمة المنتجات التالية مع التركيز على الأرقام النقدية (الجنيه) وليس النسب المئوية.
    
    المهام المطلوبة منك:
    1. مقارنة "سعرنا" بـ "متوسط السوق": هل أسعارنا منافسة أم نحتاج لتخفيضها أو رفعها؟
    2. تحليل "المكسب الصافي بالجنيه": هل الربح النقدي لكل قطعة مجزي بالنظر لجملة الشراء؟
    3. تقديم نصائح محددة لكل صنف لزيادة الدخل المادي المباشر.

    ملاحظة هامة: العملة هي الجنيه المصري (EGP).
    
    ${userNotes && userNotes.trim() !== '' 
      ? `هام جداً: العميل لديه طلب خاص وملاحظات يجب الرد عليها بدقة في بداية التحليل: "${userNotes}"` 
      : 'لا توجد ملاحظات إضافية من العميل، قدم تحليلاً مالياً شاملاً ومباشراً.'}
    
    البيانات المراد تحليلها: ${JSON.stringify(productsSummary)}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          systemInstruction: "أنت مستشار أعمال رقمي في مصر. لغتك صريحة، احترافية، ومركزة على الربح المادي بالجنيه المصري. استخدم مصطلحات 'جملة الشراء'، 'سعر السوق'، 'مكسبنا'. إذا قدم المستخدم ملاحظة، ابدأ بالرد عليها فوراً. لا تكتفِ بالوصف، بل أعطِ أرقاماً وتوصيات واضحة.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING, description: "ملخص مالي لوضع الأسعار الحالي مع الرد المباشر على أي ملاحظات من المستخدم." },
              recommendations: { 
                type: Type.ARRAY, 
                items: { type: Type.STRING },
                description: "توصيات عملية بالخطوات لزيادة المكسب الصافي بالجنيه."
              },
              profitabilityScore: { type: Type.NUMBER, description: "تقييم جودة الربحية والتسعير من 100." },
              marketGap: { type: Type.NUMBER, description: "فارق السعر الإجمالي عن السوق كنسبة مئوية تقريبية." }
            },
            required: ["summary", "recommendations", "profitabilityScore", "marketGap"]
          }
        },
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("AI Analysis Error:", error);
      return null;
    }
  }
};
