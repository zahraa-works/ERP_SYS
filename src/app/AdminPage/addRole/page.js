'use client';
import React, { useState, useEffect } from 'react';

export default function AddRolePage() {
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState([]);
  
  // List of available permissions fetched from API
  const [availablePermissions, setAvailablePermissions] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  // Fetch available permissions on mount
  useEffect(() => {
    async function fetchPermissions() {
      try {
        const res = await fetch('/api/admin/addPermissions');
        if (res.ok) {
          const data = await res.json();
          setAvailablePermissions(data.permissions || []);
        }
      } catch {
        // Fallback if permissions API is not available yet
      }
    }
    fetchPermissions();
  }, []);

  // Toggle permission selection
  const handlePermissionToggle = (permId) => {
    setSelectedPermissions((prev) =>
      prev.includes(permId)
        ? prev.filter((id) => id !== permId)
        : [...prev, permId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/addRole', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          department: department.trim(),
          permissionIds: selectedPermissions,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'An error occurred while creating the role');
      }

      setMessage({ type: 'success', text: 'Role created and permissions linked successfully!' });
      setName('');
      setDepartment('');
      setSelectedPermissions([]);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#2C221E]" dir="ltr">
      
      {/* Background Image & Warm Brown Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-40 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/90 via-[#3A2A1D]/90 to-[#2C221E]/95 backdrop-blur-[2px] z-0"></div>

      {/* Main Container Card */}
      <div className={`max-w-xl w-full bg-[#2C221E]/90 rounded-3xl shadow-2xl p-8 border relative overflow-hidden z-10 backdrop-blur-xl transition-all duration-500 ${
        message.type === 'error' ? 'border-rose-500/40 shadow-rose-950/30' : 'border-[#5c4033]/60'
      }`}>
        
        {/* Ambient background glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header Section */}
        <div className="relative z-20 mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-[#4A3525] text-[#F5EBE6] border border-[#5c4033]/60 shadow-lg shadow-black/30 mb-4">
            <svg className="w-8 h-8 text-[#D4A373]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide">Add New Role</h2>
          <p className="text-[#E3D5CA]/80 text-sm mt-2">Create a new job title, specify its department, and assign permissions</p>
        </div>

        {/* Status Messages */}
        {message.text && (
          <div className={`relative z-20 mb-6 p-4 rounded-2xl text-sm border flex items-start gap-3 backdrop-blur-md ${
            message.type === 'success' 
              ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200' 
              : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
          }`}>
            <span>{message.type === 'success' ? '✅' : '⚠️'}</span>
            <p className="text-xs leading-relaxed pt-0.5 text-left">{message.text}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="relative z-20 space-y-5 text-left">
          
          {/* Role Name */}
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#E3D5CA]">Role Name</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="block w-full px-4 py-3.5 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
            />
          </div>

          {/* Department */}
          <div>
            <label className="block mb-2 text-sm font-semibold text-[#E3D5CA]">Department</label>
            <input 
              type="text" 
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
              className="block w-full px-4 py-3.5 bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] text-sm rounded-xl focus:ring-2 focus:ring-[#D4A373] outline-none transition-all text-left"
            />
          </div>

          {/* Permissions Checkbox Grid */}
          {availablePermissions.length > 0 && (
            <div>
              <label className="block mb-2 text-sm font-semibold text-[#E3D5CA]">Assign Permissions (Optional)</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto p-3 bg-[#1F1815] border border-[#5c4033]/60 rounded-xl">
                {availablePermissions.map((perm) => (
                  <label 
                    key={perm.id} 
                    className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition ${
                      selectedPermissions.includes(perm.id)
                        ? 'bg-[#4A3525] border-[#D4A373] text-[#F5EBE6]'
                        : 'bg-[#2C221E] border-[#5c4033]/40 text-[#E3D5CA] hover:border-[#5c4033]'
                    }`}
                  >
                    <input 
                      type="checkbox"
                      checked={selectedPermissions.includes(perm.id)}
                      onChange={() => handlePermissionToggle(perm.id)}
                      className="w-4 h-4 rounded accent-[#D4A373]"
                    />
                    <span className="text-xs font-medium">{perm.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button 
            type="submit" 
            disabled={loading}
            className="w-full mt-4 py-3.5 px-4 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-base rounded-xl shadow-lg shadow-black/30 active:scale-[0.99] transition-all disabled:opacity-50"
          >
            {loading ? 'Creating Role...' : 'Create Role Now'}
          </button>

        </form>
      </div>
    </div>
  );
}