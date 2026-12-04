"use client";
import React, { useState, useEffect } from 'react';

export default function AddEmployeePage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    salary: '',
    branchName: '',
    roleName: '',
  });

  const [metadata, setMetadata] = useState({ branches: [], roles: [] });
  const [loading, setLoading] = useState(false);
  const [fetchingData, setFetchingData] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  // Fetch branches and roles on initial load
  useEffect(() => {
    async function fetchMetadata() {
      try {
        const res = await fetch('/api/branch'); 
        const data = await res.json();
        if (res.ok) {
          setMetadata({ branches: data.branches, roles: data.roles });
        } else {
          throw new Error(data.error || 'Failed to load essential data');
        }
      } catch (err) {
        setMessage({ type: 'error', text: err.message });
      } finally {
        setFetchingData(false);
      }
    }
    fetchMetadata();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'An error occurred while registering the employee');
      }

      setMessage({ type: 'success', text: 'Employee registered successfully!' });
      setFormData({
        name: '',
        email: '',
        password: '',
        salary: '',
        branchName: '',
        roleName: '',
      });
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

      {/* Main Form Container Card */}
      <div className="max-w-xl w-full bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6]">
        
        {/* Decorative ambient background glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header Section */}
        <div className="relative z-20 mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#4A3525] text-[#F5EBE6] border border-[#5c4033]/60 shadow-lg shadow-black/30 mb-4 transform hover:scale-105 transition-transform duration-300">
            <svg className="w-8 h-8 text-[#D4A373]" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide">Add New Employee</h2>
          <p className="text-[#E3D5CA]/70 text-sm mt-1">Register a new staff member, assign their role, and link them to a branch</p>
        </div>

        {/* Alert Messages */}
        {message.text && (
          <div className="relative z-20 mb-6 transition-all duration-300 ease-in-out">
            {message.type === 'success' ? (
              <div className="relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 backdrop-blur-md shadow-lg">
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-emerald-500 rounded-l-2xl"></div>
                <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7"></path>
                  </svg>
                </div>
                <div className="flex-1 pt-0.5 text-left">
                  <h4 className="font-semibold text-emerald-400 text-sm">Success</h4>
                  <p className="text-xs text-emerald-200/80 mt-0.5">{message.text}</p>
                </div>
                <button type="button" onClick={() => setMessage({ type: '', text: '' })} className="text-emerald-400/60 hover:text-emerald-200 font-bold">×</button>
              </div>
            ) : (
              <div className="relative overflow-hidden flex items-start gap-3.5 p-4 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-rose-200 backdrop-blur-md shadow-lg">
                <div className="absolute top-0 left-0 bottom-0 w-1.5 bg-rose-500 rounded-l-2xl"></div>
                <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                  </svg>
                </div>
                <div className="flex-1 pt-0.5 text-left">
                  <h4 className="font-semibold text-rose-400 text-sm">Error</h4>
                  <p className="text-xs text-rose-200/80 mt-0.5">{message.text}</p>
                </div>
                <button type="button" onClick={() => setMessage({ type: '', text: '' })} className="text-rose-400/60 hover:text-rose-200 font-bold">×</button>
              </div>
            )}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="relative z-20 space-y-4 text-left">
          
          {/* Name */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Full Name</label>
            <input 
              type="text" 
              name="name"
              value={formData.name} 
              onChange={handleChange} 
              required  
              className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all placeholder-[#8C7A6B] text-left" 
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Email Address</label>
            <input 
              type="email" 
              name="email"
              value={formData.email} 
              onChange={handleChange} 
              required  
              className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all placeholder-[#8C7A6B] text-left" 
            />
          </div>

          {/* Password */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Password</label>
            <input 
              type="password" 
              name="password"
              value={formData.password} 
              onChange={handleChange} 
              required  
              className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all placeholder-[#8C7A6B] text-left" 
            />
          </div>

          {/* Salary */}
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Monthly Salary($)</label>
            <input 
              type="number" 
              name="salary"
              value={formData.salary} 
              onChange={handleChange} 
              required  
              placeholder="$"
              className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all placeholder-[#8C7A6B] text-left" 
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Branch Selection Dropdown */}
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Assign Branch</label>
              <select 
                name="branchName"
                value={formData.branchName}
                onChange={handleChange}
                required
                className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">Select Branch</option>
                {metadata.branches.map((branch) => (
                  <option key={branch.id} value={branch.name} className="bg-[#1F1815] text-[#F5EBE6]">
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Role Selection Dropdown */}
            <div>
              <label className="block mb-1.5 text-sm font-semibold text-[#E3D5CA]">Assign Role</label>
              <select 
                name="roleName"
                value={formData.roleName}
                onChange={handleChange}
                required
                className="block w-full px-4 py-3 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
              >
                <option value="" className="bg-[#1F1815] text-[#8C7A6B]">Select Role</option>
                {metadata.roles.map((role) => (
                  <option key={role.id} value={role.name} className="bg-[#1F1815] text-[#F5EBE6]">
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading || fetchingData} 
            className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50" 
          >
            {loading ? 'Registering...' : 'Save and Register Employee'}
          </button>
        </form>
      </div>
    </div>
  );
}