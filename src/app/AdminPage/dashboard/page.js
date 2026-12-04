"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalSalesCount: 0,
    totalRevenue: 0,
    lowStockCount: 0,
    employeesCount: 0,
  });
  const [recentSales, setRecentSales] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchDashboardData() {
      try {
        const res = await fetch('/api/admin/dashboard');
        const data = await res.json();

        if (res.ok) {
          setStats(data.stats);
          setRecentSales(data.recentSales);
          setChartData(data.chartData);
        } else {
          setError(data.error || 'Failed to load dashboard data.');
        }
      } catch (err) {
        setError('An error occurred while fetching data.');
      } finally {
        setLoading(false);
      }
    }

    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen text-slate-100 flex bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative">
      <main 
  className="flex-1 p-6 md:p-10 overflow-y-auto relative z-10 bg-cover bg-center bg-no-repeat bg-fixed"
  style={{ backgroundImage: `url('/image/p1.jpg')` }}
>
  <div className="absolute inset-0 bg-[#2C221E]/80 backdrop-blur-[2px] z-0 pointer-events-none"></div>

  <div className="relative z-10 space-y-8">
        
    <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
      <div>
        <h2 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide">Admin Dashboard</h2>
        <p className="text-[#E3D5CA]/70 text-sm mt-1">Real-time sales statistics and performance overview.</p>
      </div>

      <Link
        href="/pos"
        className="px-5 py-2.5 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] text-sm font-extrabold rounded-xl shadow-lg shadow-black/30 transition-all text-center"
      >
        + New Sale Terminal
      </Link>
    </header>

    {error && (
      <div className="p-4 mb-6 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm shadow-lg backdrop-blur-md">
        {error}
      </div>
    )}

    <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
      <div className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-2xl p-5 shadow-xl transition-all hover:bg-[#1F1815] backdrop-blur-md">
        <p className="text-sm font-semibold text-[#E3D5CA] mb-2">Total Revenue</p>
        <h3 className="text-2xl font-extrabold text-emerald-400">
          {loading ? '...' : `$${stats.totalRevenue.toLocaleString()}`}
        </h3>
      </div>

      <div className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-2xl p-5 shadow-xl transition-all hover:bg-[#1F1815] backdrop-blur-md">
        <p className="text-sm font-semibold text-[#E3D5CA] mb-2">Total Invoices / Orders</p>
        <h3 className="text-2xl font-extrabold text-[#D4A373]">
          {loading ? '...' : stats.totalSalesCount}
        </h3>
      </div>

      <div className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-2xl p-5 shadow-xl transition-all hover:bg-[#1F1815] backdrop-blur-md">
        <p className="text-sm font-semibold text-[#E3D5CA] mb-2">Low Stock Alerts</p>
        <h3 className="text-2xl font-extrabold text-amber-400">
          {loading ? '...' : `${stats.lowStockCount} Items`}
        </h3>
      </div>

      <div className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-2xl p-5 shadow-xl transition-all hover:bg-[#1F1815] backdrop-blur-md">
        <p className="text-sm font-semibold text-[#E3D5CA] mb-2">Active Employees</p>
        <h3 className="text-2xl font-extrabold text-blue-400">
          {loading ? '...' : stats.employeesCount}
        </h3>
      </div>
    </section>

    <section className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl p-6 shadow-xl mb-8 backdrop-blur-md">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold text-[#F5EBE6]">Sales Analytics</h3>
          <p className="text-xs text-[#E3D5CA]/70 mt-0.5">Revenue growth over time</p>
        </div>
      </div>

      <div className="w-full h-72">
        {loading ? (
          <div className="flex items-center justify-center h-full text-[#8C7A6B] text-sm">Loading chart data...</div>
        ) : chartData.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[#8C7A6B] text-sm">No sales data available for chart yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#D4A373" stopOpacity={0.5}/>
                  <stop offset="95%" stopColor="#D4A373" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#5c4033" vertical={false} />
              <XAxis dataKey="date" stroke="#E3D5CA" fontSize={12} tickLine={false} />
              <YAxis stroke="#E3D5CA" fontSize={12} tickLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F1815', borderColor: '#5c4033', borderRadius: '12px', color: '#F5EBE6' }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#D4A373" strokeWidth={3} fillOpacity={1} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>

    <section className="bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl p-6 shadow-xl backdrop-blur-md">
      <h3 className="text-lg font-bold text-[#F5EBE6] mb-4">Recent Sales & Orders</h3>

      {loading ? (
        <p className="text-[#E3D5CA]/70 text-sm py-4 text-center">Loading recent sales...</p>
      ) : recentSales.length === 0 ? (
        <p className="text-[#8C7A6B] text-sm py-4 text-center">No sales recorded yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#5c4033]/60 text-xs uppercase text-[#E3D5CA]/75">
                <th className="py-3 px-3">Invoice ID</th>
                <th className="py-3 px-3">Branch</th>
                <th className="py-3 px-3">Cashier</th>
                <th className="py-3 px-3">Items Count</th>
                <th className="py-3 px-3">Total Amount</th>
                <th className="py-3 px-3 text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#5c4033]/30 text-sm">
              {recentSales.map((sale, idx) => (
                <tr key={idx} className="hover:bg-[#2C221E]/60 transition-colors">
                  <td className="py-3.5 px-3 font-semibold text-[#D4A373]">{sale.id}</td>
                  <td className="py-3.5 px-3 text-[#F5EBE6]">{sale.branch}</td>
                  <td className="py-3.5 px-3 text-[#F5EBE6]">{sale.cashier}</td>
                  <td className="py-3.5 px-3 text-[#E3D5CA]">{sale.itemsCount}</td>
                  <td className="py-3.5 px-3 font-bold text-emerald-400">${sale.totalAmount.toFixed(2)}</td>
                  <td className="py-3.5 px-3 text-right text-xs text-[#8C7A6B]">
                    {new Date(sale.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>

  </div>
</main>
    </div>
  );
}