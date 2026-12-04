'use client'; // إجباري في ملفات الإيرور بـ Next.js

import React from 'react';

export default function GlobalError({ error, reset }) {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center bg-gray-50/50 px-4 backdrop-blur-sm">
      
      {/* صندوق الخطأ بتصميم مربع مريح وغير مرعب */}
      <div className="flex flex-col items-center rounded-2xl border border-red-100 bg-white p-10 shadow-sm max-w-md w-full text-center">
        
        {/* أيقونة تحذيرية ناعمة */}
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500 mb-4 text-xl">
          ⚠️
        </div>

        <h2 className="text-lg font-bold text-gray-800 tracking-wide">حدث خطأ غير متوقع في النظام</h2>
        
        {/* عرض رسالة الخطأ بشكل نظيف بدون أكواد HTML */}
        <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-3 rounded-lg border border-gray-100 w-full text-left font-mono overflow-auto max-h-24">
          {error?.message || "تعذر معالجة الطلب الحالي بسبب مشكلة في الواجهة."}
        </p>

        {/* أزرار الإجراءات الفورية لتحسين الـ UX */}
        <div className="mt-6 flex w-full gap-3">
          <button 
            onClick={() => reset()} // محاولة إعادة تحميل المكون المكسور فقط
            className="flex-1 rounded-lg bg-gray-900 py-2.5 text-xs font-medium text-white hover:bg-gray-800 transition"
          >
            إعادة المحاولة
          </button>
          <button 
            onClick={() => window.location.href = '/'} // العودة للصفحة الرئيسية الآمنة
            className="flex-1 rounded-lg border border-gray-200 bg-white py-2.5 text-xs font-medium text-gray-600 hover:bg-gray-50 transition"
          >
            الرئيسية
          </button>
        </div>

      </div>
    </div>
  );
}
