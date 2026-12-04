"use client";
import React, { useState, useEffect } from 'react';

export default function AddProductTypePage() {
  const [formData, setFormData] = useState({
    name: '',
    categoryId: '',
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [fetchingCategories, setFetchingCategories] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  useEffect(() => {
    async function fetchCategories() {
      try {
        const res = await fetch('/api/getCategory');
        const data = await res.json();
        if (res.ok) {
          setCategories(data.categories || data);
        } else {
          throw new Error(data.error || 'Failed to load categories');
        }
      } catch (err) {
        setMessage({ type: 'error', text: err.message });
      } finally {
        setFetchingCategories(false);
      }
    }
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Submit data to API
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.categoryId) return;

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/addType', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          categoryId: Number(formData.categoryId),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create product type');
      }

      setMessage({ type: 'success', text: 'Product type created successfully!' });
      setFormData({ name: '', categoryId: '' });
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
        <div className="relative z-20">
          <h2 className="text-2xl font-extrabold tracking-wide text-[#F5EBE6]">Add Product Type</h2>
          <p className="text-[#E3D5CA]/70 text-sm mt-1">Assign a new sub-type/model to a specific category.</p>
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
        <form onSubmit={handleSubmit} className="relative z-20 space-y-4 text-left">
          
          {/* Select Category Dropdown */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Select Category</label>
            <select
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              required
              disabled={fetchingCategories}
              className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all disabled:opacity-50 text-left"
            >
              <option value="" className="bg-[#1F1815] text-[#8C7A6B]">
                {fetchingCategories ? 'Loading categories...' : 'Choose a category'}
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id} className="bg-[#1F1815] text-[#F5EBE6]">
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          {/* Product Type Name Input */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Product Type Name</label>
            <input 
              type="text" 
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Smartphone, Laptop, T-Shirt..."
              required
              className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
            />
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading || fetchingCategories}
            className="w-full py-3.5 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Save Product Type'}
          </button>
        </form>

      </div>
    </div>
  );
}