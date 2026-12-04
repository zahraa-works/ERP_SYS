"use client";
import React, { useState } from 'react';

export default function AddBranchPage() {
  const [branchName, setBranchName] = useState('');
  const [branchLocation, setBranchLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/addBranches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: branchName, location: branchLocation }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'An error occurred while adding the branch. Please try again.');
      }

      setMessage({ type: 'success', text: 'Branch added successfully and system data updated!' });
      setBranchName('');
      setBranchLocation('');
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

        {/* Header Section */}
        <div className="relative z-20 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#4A3525] text-[#F5EBE6] border border-[#5c4033]/60 shadow-lg shadow-black/30 mb-4 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-8 h-8 text-[#D4A373]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
            </svg>
          </div>
          <h2 className="text-2xl font-extrabold text-[#F5EBE6] tracking-wide">Add New Branch</h2>
          <p className="text-[#E3D5CA]/70 text-sm mt-1">Register a new branch to expand the warehouse management and operations network</p>
        </div>

        {/* Alert Messages Section */}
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
          
          {/* Branch Name Input Field */}
          <div>
            <label htmlFor="branch-name" className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Primary Branch Name</label>
            <div className="relative">
              {/* Icon on the left side */}
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#D4A373]">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path>
                </svg>
              </div>
              <input 
                type="text" 
                id="branch-name" 
                value={branchName} 
                onChange={(e) => setBranchName(e.target.value)} 
                required  
                placeholder="e.g. warehouse, Downtown Branch"
                className="block w-full pl-11 pr-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left" 
              />
            </div>
          </div>

          {/* Branch Location Input Field */}
          <div>
            <label htmlFor="branch-location" className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Branch Location or Address</label>
            <div className="relative">
              {/* Icon on the left side */}
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-[#D4A373]">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
              </div>
              <input 
                type="text" 
                id="branch-location" 
                value={branchLocation} 
                onChange={(e) => setBranchLocation(e.target.value)} 
                placeholder="e.g. King Fahd Road, Riyadh"
                className="block w-full pl-11 pr-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading} 
            className="w-full mt-2 py-3.5 px-4 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50" 
          >
            {loading ? 'Saving...' : 'Save and Add Branch Now'}
          </button>
        </form>

      </div>
    </div>
  );
}