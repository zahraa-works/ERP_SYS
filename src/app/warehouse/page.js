"use client";
import React, { useState, useEffect } from 'react';

export default function WarehouseTransferPage() {
  const [products, setProducts] = useState([]);
  const [branches, setBranches] = useState([]);

  const [selectedProductId, setSelectedProductId] = useState('');
  const [targetBranchId, setTargetBranchId] = useState('');
  const [quantity, setQuantity] = useState(1);

  const [loadingData, setLoadingData] = useState(true);
  const [transferring, setTransferring] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  // Fetch available products in warehouse and target branches on mount
  const fetchWarehouseData = async () => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/warehouse/transfer');
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to load warehouse data');
      }

      setProducts(data.products || []);
      setBranches(data.branches || []);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    fetchWarehouseData();
  }, []);

  // Get selected product object to check max available quantity
  const selectedProductObj = products.find((p) => p.productId === Number(selectedProductId));
  const maxQuantity = selectedProductObj ? selectedProductObj.availableQuantity : 0;

  // Execute transfer process
  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!selectedProductId || !targetBranchId || quantity <= 0) {
      setMessage({ type: 'error', text: 'Please select a product, a target branch, and specify a valid quantity.' });
      return;
    }

    setTransferring(true);

    try {
      const res = await fetch('/api/warehouse/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: Number(selectedProductId),
          targetBranchId: Number(targetBranchId),
          quantity: Number(quantity),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Inventory transfer failed');
      }

      setMessage({ type: 'success', text: data.message || 'Inventory transferred successfully!' });
      
      // Reset fields and refresh data
      setQuantity(1);
      setSelectedProductId('');
      setTargetBranchId('');
      fetchWarehouseData();
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setTransferring(false);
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
      <div className="max-w-2xl w-full bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6] space-y-6">
        
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header Section */}
        <div className="relative z-20 text-center space-y-2 border-b border-[#5c4033]/60 pb-6">
          <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#4A3525] text-[#D4A373] border border-[#5c4033]/60 shadow-sm">
            warehouse Management
          </span>
          <h1 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide pt-2">
            Warehouse to Branch Transfer
          </h1>
          
        </div>

        {/* Alert Messages */}
        {message.text && (
          <div className={`relative z-20 p-4 rounded-2xl border text-sm backdrop-blur-md ${
            message.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}>
            {message.text}
          </div>
        )}

        {loadingData ? (
          <div className="relative z-20 py-12 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#5c4033] border-t-[#D4A373]"></div>
          </div>
        ) : (
          <form onSubmit={handleTransfer} className="relative z-20 space-y-5 text-left">
            
            {/* 1. Select Product from warehouse */}
            <div>
              <label className="block text-xs font-bold text-[#E3D5CA] mb-2 uppercase tracking-wider">
                Select Product (warehouse):
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => {
                  setSelectedProductId(e.target.value);
                  setQuantity(1);
                }}
                required
                className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">-- Choose a product to transfer --</option>
                {products.map((prod) => (
                  <option key={prod.productId} value={prod.productId} className="bg-[#1F1815] text-[#F5EBE6]">
                    {prod.name} (Available in Warehouse: {prod.availableQuantity} units)
                  </option>
                ))}
              </select>
              {products.length === 0 && (
                <p className="text-xs text-amber-400/80 mt-1.5">
                  No products with available stock found in the warehouse currently.
                </p>
              )}
            </div>

            {/* 2. Select Target Branch */}
            <div>
              <label className="block text-xs font-bold text-[#E3D5CA] mb-2 uppercase tracking-wider">
                Select Target Branch:
              </label>
              <select
                value={targetBranchId}
                onChange={(e) => setTargetBranchId(e.target.value)}
                required
                className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">-- Choose target branch --</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id} className="bg-[#1F1815] text-[#F5EBE6]">
                    {branch.name} {branch.location ? `(${branch.location})` : ''}
                  </option>
                ))}
              </select>
            </div>

            {/* 3. Specify Quantity to Transfer */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-bold text-[#E3D5CA] uppercase tracking-wider">
                  Quantity to Transfer:
                </label>
                {selectedProductObj && (
                  <span className="text-xs text-[#D4A373] font-semibold">
                    Max Available: {maxQuantity}
                  </span>
                )}
              </div>
              <input
                type="number"
                min="1"
                max={maxQuantity || 1}
                onChange={(e) => setQuantity(Number(e.target.value))}
                disabled={!selectedProductId || maxQuantity === 0}
                required
                className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] disabled:opacity-50 text-left"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={transferring || !selectedProductId || !targetBranchId || maxQuantity === 0}
              className="w-full mt-2 py-4 px-6 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-base rounded-2xl shadow-lg shadow-black/40 transition-all disabled:opacity-50"
            >
              {transferring ? 'Transferring Stock...' : 'Confirm Inventory Transfer to Branch'}
            </button>

          </form>
        )}

      </div>
    </div>
  );
}