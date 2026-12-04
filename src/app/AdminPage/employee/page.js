"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const customBackgroundUrl = "/image/p1.jpg";

  async function loadEmployees() {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/register', {
        cache: 'no-store',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch employees');
      }

      setEmployees(data.employees || []);
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
      setEmployees([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  async function handleToggleStatus(emp) {
    setTogglingId(emp.id);
    setMessage({ type: '', text: '' });

    try {
      const nextActive = !emp.isActive;
      const res = await fetch(`/api/admin/register/${emp.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to update employee status');
      }

      const updatedActive =
        typeof data?.employee?.isActive === 'boolean'
          ? data.employee.isActive
          : nextActive;

      setEmployees((prev) =>
        prev.map((item) =>
          item.id === emp.id ? { ...item, isActive: updatedActive } : item
        )
      );
      setMessage({
        type: 'success',
        text: updatedActive
          ? `${emp.name} has been activated.`
          : `${emp.name} has been frozen.`,
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="min-h-screen flex items-start justify-center pt-10 px-6 pb-10 relative overflow-hidden bg-[#2C221E]" dir="ltr">
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      <div className="max-w-5xl w-full space-y-6 bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6]">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        <div className="relative z-20 flex flex-wrap items-center justify-between gap-4 text-left">
          <div>
            <h2 className="text-2xl font-extrabold tracking-wide text-[#F5EBE6]">Employees</h2>
            <p className="text-[#E3D5CA]/70 text-sm mt-1">View registered employees and freeze or reactivate access.</p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/dashboard"
              className="px-4 py-2.5 bg-[#1F1815] border border-[#5c4033]/60 hover:bg-[#4A3525]/60 text-[#E3D5CA] font-semibold text-xs rounded-xl transition-all"
            >
              Dashboard
            </Link>
            <button
              type="button"
              onClick={loadEmployees}
              disabled={loading}
              className="px-5 py-2.5 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-xs rounded-xl shadow-lg shadow-black/30 transition-all disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Refresh'}
            </button>
          </div>
        </div>

        {message.text && (
          <div
            className={`relative z-20 p-4 rounded-2xl border text-sm flex items-center justify-between backdrop-blur-md text-left ${
              message.type === 'success'
                ? 'bg-emerald-950/70 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-950/70 border-rose-500/40 text-rose-200'
            }`}
          >
            <span>{message.text}</span>
            <button
              type="button"
              onClick={() => setMessage({ type: '', text: '' })}
              className="opacity-60 hover:opacity-100 font-bold ml-4"
            >
              ×
            </button>
          </div>
        )}

        <div className="relative z-20 text-left">
          {loading ? (
            <div className="p-8 bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl text-center text-sm text-[#E3D5CA]/70">
              Loading employees...
            </div>
          ) : employees.length === 0 ? (
            <div className="p-8 bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl text-center text-sm text-[#E3D5CA]/70">
              No employees found.
            </div>
          ) : (
            <div className="overflow-x-auto bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#5c4033]/60 bg-[#4A3525]/40 text-[#E3D5CA] text-xs uppercase tracking-wider">
                    <th className="px-4 py-3.5 font-semibold">Name</th>
                    <th className="px-4 py-3.5 font-semibold">Email</th>
                    <th className="px-4 py-3.5 font-semibold">Branch</th>
                    <th className="px-4 py-3.5 font-semibold">Role</th>
                    <th className="px-4 py-3.5 font-semibold">Salary</th>
                    <th className="px-4 py-3.5 font-semibold">Status</th>
                    <th className="px-4 py-3.5 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#5c4033]/40">
                  {employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-[#4A3525]/25 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-[#F5EBE6]">{emp.name}</td>
                      <td className="px-4 py-3.5 text-[#E3D5CA]/80">{emp.email}</td>
                      <td className="px-4 py-3.5 text-[#E3D5CA]">{emp.branch || '-'}</td>
                      <td className="px-4 py-3.5 text-[#E3D5CA]">{emp.role || '-'}</td>
                      <td className="px-4 py-3.5 text-[#D4A373] font-semibold">{emp.salary}</td>
                      <td className="px-4 py-3.5">
                        {emp.isActive ? (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-emerald-950/70 border border-emerald-500/40 text-emerald-200">
                            Active
                          </span>
                        ) : (
                          <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-rose-950/70 border border-rose-500/40 text-rose-200">
                            Frozen
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          disabled={togglingId === emp.id}
                          onClick={() => handleToggleStatus(emp)}
                          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all disabled:opacity-50 ${
                            emp.isActive
                              ? 'bg-rose-950/70 hover:bg-rose-900/80 border border-rose-500/40 text-rose-200'
                              : 'bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] shadow-lg shadow-black/30'
                          }`}
                        >
                          {togglingId === emp.id
                            ? 'Updating...'
                            : emp.isActive
                              ? 'Freeze'
                              : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}