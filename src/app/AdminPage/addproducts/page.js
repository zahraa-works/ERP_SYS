'use client';

import { useState, useEffect } from 'react';

export default function AddProductPage() {
  const [categories, setCategories] = useState([]);
  const [types, setTypes] = useState([]);
  
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [categoryName, setCategoryName] = useState('');
  const [typeName, setTypeName] = useState('');

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/getCategory');
      const data = await res.json();
      if (res.ok) {
        setCategories(data.categories || data);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to load categories.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load categories.' });
    }
  };

  const handleCategoryChange = async (e) => {
    const selectedCatName = e.target.value;
    setCategoryName(selectedCatName);
    setTypeName('');
    setTypes([]);

    if (!selectedCatName) return;

    const selectedCategoryObj = categories.find((cat) => cat.name === selectedCatName);
    if (!selectedCategoryObj) return;

    try {
      const res = await fetch(`/api/getType?categoryId=${selectedCategoryObj.id}`);
      const data = await res.json();
      if (res.ok) {
        setTypes(data.productTypes || data);
      } else {
        setMessage({ type: 'error', text: data.error || 'Failed to load product types.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to load product types.' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!name || !categoryName || !price) {
      setMessage({ type: 'error', text: 'Product name, category, and price are required.' });
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/admin/Product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          price: Number(price),
          quantity: quantity ? Number(quantity) : 0,
          categoryName,
          typeName: typeName || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create product.');
      }

      setMessage({ type: 'success', text: 'Product added with price and stocked in the warehouse successfully!' });
      setName('');
      setPrice('');
      setQuantity('');
      setCategoryName('');
      setTypeName('');
      setTypes([]);
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'An error occurred while adding the product.' });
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
      <div className="max-w-xl w-full space-y-6 bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6]">
        
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header */}
        <div className="relative z-20 text-center">
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#4A3525] text-[#D4A373] border border-[#5c4033]/60 shadow-sm">
            Inventory Management
          </span>
          <h2 className="text-3xl font-extrabold mt-3 tracking-wide text-[#F5EBE6]">Add New Product</h2>
          <p className="text-[#E3D5CA]/70 text-sm mt-1">Register a new product and assign it to category and warehouse stock</p>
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

        <form onSubmit={handleSubmit} className="relative z-20 space-y-4 text-left">
          
          {/* Product Name */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Product Name</label>
            <input
              type="text"
              placeholder="e.g., Wireless Gaming Mouse"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
            />
          </div>

          {/* Price and Quantity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Price ($)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder="e.g., 49.99"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
                className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              />
            </div>

            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Initial Quantity (warehouse)</label>
              <input
                type="number"
                min="0"
                placeholder="e.g., 100"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Category */}
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Category</label>
              <select
                value={categoryName}
                onChange={handleCategoryChange}
                required
                className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.name} className="bg-[#1F1815] text-[#F5EBE6]">
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Product Type */}
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Product Type</label>
              <select
                value={typeName}
                onChange={(e) => setTypeName(e.target.value)}
                disabled={!categoryName || types.length === 0}
                className="w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all disabled:opacity-50 text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">
                  {!categoryName 
                    ? 'Select category first' 
                    : types.length === 0 
                    ? 'No types in this category' 
                    : 'Select Type'}
                </option>
                {types.map((type) => (
                  <option key={type.id} value={type.name} className="bg-[#1F1815] text-[#F5EBE6]">
                    {type.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-3 py-3.5 px-4 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50"
          >
            {loading ? 'Saving Product...' : 'Add Product'}
          </button>

        </form>
      </div>
    </div>
  );
}