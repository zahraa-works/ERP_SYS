"use client";
import React, { useState } from 'react';

export default function AddCategoryPage() {
  const [categoryName, setCategoryName] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/addCategory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: categoryName }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create category');
      }

      setMessage({ type: 'success', text: 'Category created successfully!' });
      setCategoryName('');
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#2C221E]" dir="ltr">
      
      {/* Background Image Layer */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Container Card */}
      <div className="max-w-md w-full space-y-6 bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6]">
        
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header */}
        <div className="relative z-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#4A3525] text-[#F5EBE6] border border-[#5c4033]/60 shadow-lg shadow-black/30 mb-4 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-8 h-8 text-[#D4A373]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 10h16M4 14h16M4 18h16"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-extrabold tracking-wide text-[#F5EBE6]">Add New Category</h2>
          <p className="text-[#E3D5CA]/70 text-sm mt-1">Create a new product category in the system.</p>
        </div>

        {/* Alert Messages */}
        {message.text && (
          <div className={`relative z-20 p-4 rounded-2xl border text-sm flex items-center justify-between backdrop-blur-md ${
            message.type === 'success' 
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200' 
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}>
            <span>{message.text}</span>
            <button onClick={() => setMessage({ type: '', text: '' })} className="opacity-60 hover:opacity-100 font-bold">×</button>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="relative z-20 space-y-4">
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Category Name</label>
            <div className="relative">
              {/* Icon on the left side */}
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#D4A373]">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                </svg>
              </div>
              <input 
                type="text" 
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g. Electronics, Clothing..."
                required
                className="w-full pl-11 pr-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Save Category'}
          </button>
        </form>

      </div>
    </div>
  );
}