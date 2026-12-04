'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // خلفية الشركة المتكاملة
  const customBackgroundUrl = "/image/p1.jpg";

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/usersRegister', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to register account.');
        setLoading(false);
        return;
      }

      // الانتقال الفوري بعد التسجيل وتسجيل الدخول التلقائي عبر الكوكيز
      router.push('/');

    } catch (err) {
      setError('An error occurred during registration. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat relative flex items-center justify-center p-6"
      style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
    >
      {/* طبقة تعتيم نظيفة بدون ضبابية (Blur) للحفاظ على وضوح الخلفية */}
      <div className="absolute inset-0 bg-slate-950/70"></div>

      {/* صندوق التسجيل الرئيسي */}
      <div className="relative z-10 w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-2xl text-white">
        
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight">Welcome to our store</h1>
          <p className="text-white/60 text-sm mt-2">Create a new account to get started.</p>
        </div>

        {/* صندوق رسالة الخطأ المميز */}
        {error && (
          <div className="relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl mb-6 bg-rose-950/60 border border-rose-500/30 text-rose-100 backdrop-blur-md shadow-lg shadow-rose-950/30">
            <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500 rounded-l-2xl"></div>
            <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
              </svg>
            </div>
            <div className="flex-1 pt-0.5">
              <h4 className="font-semibold text-rose-400 text-sm">System Error</h4>
              <p className="text-xs text-rose-200/80 mt-0.5">{error}</p>
            </div>
            <button type="button" onClick={() => setError('')} className="text-rose-400/60 hover:text-rose-200">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5">
          
          {/* حقل الاسم */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Full Name</label>
            <div className="relative">
              <input
                type="text"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-black/30 border border-white/20 text-white placeholder-white/40 p-3.5 pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/40">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
              </span>
            </div>
          </div>

          {/* حقل البريد الإلكتروني */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Email Address</label>
            <div className="relative">
              <input
                type="email"
                placeholder="user@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-black/30 border border-white/20 text-white placeholder-white/40 p-3.5 pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/40">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207"></path>
                </svg>
              </span>
            </div>
          </div>

          {/* حقل كلمة المرور */}
          <div>
            <label className="block text-sm font-medium text-white/80 mb-2">Password</label>
            <div className="relative">
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-black/30 border border-white/20 text-white placeholder-white/40 p-3.5 pl-11 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
              />
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/40">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path>
                </svg>
              </span>
            </div>
          </div>

          {/* زر التسجيل */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-4 rounded-xl shadow-lg transition duration-300 transform active:scale-95 disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>

        </form>

      </div>
    </div>
  );
}