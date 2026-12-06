import Link from 'next/link';
import AdminDashboardPage from './dashboard/page';

export default function AdminDashboard() {
  const customBackgroundUrl = "/image/p1.jpg";

  return (
    <div
      dir="ltr"
      className="min-h-screen text-[#F5EBE6] flex font-sans bg-[#2C221E] relative text-left"
    >
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-30 z-0 pointer-events-none"
        style={{ backgroundImage: `url(${customBackgroundUrl})` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/90 via-[#3A2A1D]/90 to-[#2C221E]/95 backdrop-blur-[2px] z-0"></div>

      <aside className="w-64 bg-[#2C221E]/90 border-r border-[#5c4033]/60 flex flex-col justify-between p-4 hidden md:flex relative z-10 backdrop-blur-xl">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] flex items-center justify-center font-bold text-xl text-[#2C221E] shadow-lg shadow-black/30">
              ERP
            </div>
            <div>
              <h1 className="font-bold text-sm text-[#F5EBE6]">Admin Portal</h1>
              <span className="text-xs text-emerald-400 flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> System Ready
              </span>
            </div>
          </div>

          <nav className="space-y-1.5">
            <Link
              href="/AdminPage/dashboard"
              className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] rounded-xl text-sm font-extrabold shadow-lg shadow-black/30"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 10a2 2 0 012-2h2a2 2 0 012 2v8a2 2 0 01-2 2h-2a2 2 0 01-2-2v-8z" />
              </svg>
              Overview
            </Link>

            <Link
              href="/AdminPage/employee"
              className="flex items-center gap-3 px-4 py-2.5 text-[#E3D5CA] hover:text-[#F5EBE6] hover:bg-[#4A3525]/60 border border-transparent hover:border-[#5c4033]/60 rounded-xl text-sm font-semibold transition-all"
            >
              <svg className="w-5 h-5 text-[#D4A373]" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              View Employees
            </Link>
          </nav>
        </div>

        <div className="pt-4 border-t border-[#5c4033]/60">
          <button className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition-all backdrop-blur-sm">
            {/* Logout Icon */}
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Navigation Header with Action Buttons */}
        <header className="bg-[#2C221E]/90 backdrop-blur-xl border-b border-[#5c4033]/60 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#F5EBE6]">Enterprise Dashboard</h2>
            <p className="text-xs text-[#E3D5CA]/70">Click any action button to navigate to its dedicated creation page</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Add Permission */}
            <Link
              href="/AdminPage/addpermissions"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
              </svg>
              Add Permission
            </Link>

            {/* Add Role */}
            <Link
              href="/AdminPage/addRole"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-purple-500/10 text-purple-300 border border-purple-500/30 hover:bg-purple-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              Add Role
            </Link>

            {/* Add Employee */}
            <Link
              href="/AdminPage/addemployee"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/30 hover:bg-blue-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
              </svg>
              Add Employee
            </Link>

            {/* Add Branch */}
            <Link
              href="/AdminPage/addBranch"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-teal-500/10 text-teal-300 border border-teal-500/30 hover:bg-teal-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              Add Branch
            </Link>

            {/* Add Category */}
            <Link
              href="/AdminPage/addcategory"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
              Add Category
            </Link>

            {/* Add Type */}
            <Link
              href="/AdminPage/addType"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/20 transition-all shadow-sm backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              Add Type
            </Link>

            {/* Add Product */}
            <Link
              href="/AdminPage/addproducts"
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] shadow-lg shadow-black/30 hover:from-[#e0b182] hover:to-[#9c6534] transition-all backdrop-blur-sm"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7v10l8 4" />
              </svg>
              Add Product
            </Link>
          </div>
        </header>

        <div className="p-6 overflow-y-auto">
          <AdminDashboardPage />
        </div>
      </main>
    </div>
  );
}