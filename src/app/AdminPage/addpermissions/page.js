'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function AddPermissionPage() {
  const router = useRouter();
  const customBackgroundUrl = "/image/p1.jpg";

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/addPermissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create permission');

      router.push('/AdminPage');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#2C221E]" dir="ltr">
      
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Card Container */}
      <div className="relative w-full max-w-xl bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl backdrop-blur-xl text-[#F5EBE6] z-10 overflow-hidden">
        
        {/* Decorative ambient background glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Top Header & Icon */}
        <div className="relative z-20 flex items-center gap-4 border-b border-[#5c4033]/60 pb-6">
          <div className="w-14 h-14 rounded-2xl bg-[#4A3525] border border-[#5c4033]/60 flex items-center justify-center text-[#D4A373] shadow-lg shadow-black/30 shrink-0 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#F5EBE6]">Create New Permission</h1>
            <p className="text-xs text-[#E3D5CA]/70 mt-1">Define security access privileges for roles in your system</p>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="relative z-20 mt-6 p-4 bg-rose-950/70 border border-rose-500/40 text-rose-200 rounded-2xl text-xs flex items-center gap-3 backdrop-blur-md shadow-lg">
            <svg className="w-5 h-5 shrink-0 text-rose-400" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="relative z-20 mt-6 space-y-5 text-left">
          
          {/* Permission Name Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#E3D5CA] uppercase tracking-wider">
              Permission Name 
            </label>
            <div className="relative">
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Add a new permission"
                className="w-full bg-[#1F1815] border border-[#5c4033]/60 rounded-xl px-4 py-3.5 text-sm text-[#F5EBE6] placeholder-[#8C7A6B] focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition-all font-mono text-left"
              />
            </div>
          </div>

          {/* Description Field */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-[#E3D5CA] uppercase tracking-wider">
              Description
            </label>
            <textarea 
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what actions this permission grants..."
              className="w-full bg-[#1F1815] border border-[#5c4033]/60 rounded-xl px-4 py-3.5 text-sm text-[#F5EBE6] placeholder-[#8C7A6B] focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition-all resize-none text-left"
            />
          </div>

          {/* Form Controls / Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-[#5c4033]/60">
            <Link 
              href="/admin/dashboard"
              className="px-5 py-3 rounded-xl text-xs font-semibold bg-[#4A3525]/60 hover:bg-[#4A3525] text-[#E3D5CA] hover:text-white transition-all border border-[#5c4033]/60"
            >
              Cancel
            </Link>
            
            <button 
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] shadow-lg shadow-black/30 transition-all disabled:opacity-50 active:scale-95"
            >
              {loading ? (
                <>
                  <svg className="w-4 h-4 animate-spin text-[#2C221E]" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                  <span>Save Permission</span>
                </>
              )}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}