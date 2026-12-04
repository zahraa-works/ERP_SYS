"use client";
import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";

export default function NavButtons() {
  const { user, setUser, cartCount, setCartCount } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const router = useRouter();

  const isEmployee = user?.type === "employee";
  const roleText = (
    user?.roleName ||
    user?.role?.name ||
    user?.role ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();

  const branchText = (
    user?.branchName ||
    user?.branch?.name ||
    user?.branch ||
    ""
  )
    .toString()
    .trim()
    .toLowerCase();

  const isAdmin = isEmployee && roleText === "admin";
  const isWarehouseManager =
    isEmployee &&
    (roleText === "manager" || roleText.includes("manager")) &&
    (branchText.includes("warehouse") || branchText.includes("warehouse"));

  const notificationHref = isAdmin
    ? "/notification"
    : isWarehouseManager
    ? "notification"
    : "/notification";

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      const res = await fetch("/api/logout", { method: "POST" });

      if (res.ok) {
        setMenuOpen(false);
        setUser(null);
        setCartCount(0);
        router.push("/logine");
        router.refresh();
      }
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const renderRoleLinks = (isMobile = false) => (
    <>
      {user?.type === "user" && (
        <Link
          href="/cart"
          onClick={() => isMobile && setMenuOpen(false)}
          className={`relative flex items-center gap-2 rounded-xl bg-indigo-600/20 px-4 py-2 text-sm font-bold text-indigo-300 hover:bg-indigo-600 hover:text-white transition ${
            isMobile ? "w-full justify-between" : ""
          }`}
        >
          <span className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="8" cy="21" r="1" />
              <circle cx="19" cy="21" r="1" />
              <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
            </svg>
            <span>Cart</span>
          </span>
          {cartCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white">
              {cartCount}
            </span>
          )}
        </Link>
      )}

      {/* 2. لوحة الإدارة للأدمن فقط */}
      {isAdmin && (
        <Link
          href="/AdminPage"
          onClick={() => isMobile && setMenuOpen(false)}
          className={`rounded-xl bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-400 hover:bg-amber-500 hover:text-slate-950 transition ${
            isMobile ? "block w-full text-left" : ""
          }`}
        >
          Admin Dashboard
        </Link>
      )}

      {isEmployee && !isAdmin && (
        <Link
          href="/warehouse"
          onClick={() => isMobile && setMenuOpen(false)}
          className={`rounded-xl bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 transition ${
            isMobile ? "block w-full text-left" : ""
          }`}
        >
          Sales System
        </Link>
      )}

      {user && (
        <Link
          href={notificationHref}
          onClick={() => isMobile && setMenuOpen(false)}
          className={`flex items-center gap-2 rounded-xl bg-[#D4A373]/15 px-4 py-2 text-sm font-bold text-[#D4A373] hover:bg-[#D4A373] hover:text-[#2C221E] transition ${
            isMobile ? "w-full text-left" : ""
          }`}
        >
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <span>Notifications</span>
        </Link>
      )}
    </>
  );

  return (
    <div className="relative w-full" dir="ltr">
      <div className="hidden md:flex w-full items-center justify-between gap-4">
        <div className="flex items-center gap-3">{renderRoleLinks(false)}</div>

        <div className="flex items-center gap-4">
          {!user ? (
            <Link
              href="/logine"
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-bold text-white hover:bg-indigo-500 transition shadow-lg shadow-indigo-600/30"
            >
              Login
            </Link>
          ) : (
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500"></span>
                <span className="text-sm font-medium text-slate-200">
                  {user.name || user.email}
                </span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-xl bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-400 hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
              >
                {loggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex md:hidden items-center justify-end">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#2C221E] border border-[#5c4033]/60 text-[#E3D5CA] hover:bg-[#3A2A1D] hover:text-white transition"
        >
          {menuOpen ? (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          ) : (
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <line x1="4" y1="6" x2="20" y2="6" />
              <line x1="4" y1="12" x2="20" y2="12" />
              <line x1="4" y1="18" x2="20" y2="18" />
            </svg>
          )}
        </button>
      </div>

      {/* القائمة المنسدلة في الموبايل (Products + About + Role Links + Auth) */}
      {menuOpen && (
        <div className="md:hidden mt-3 rounded-2xl bg-[#1F1815]/95 border border-[#5c4033]/70 p-4 shadow-2xl backdrop-blur-xl space-y-3 z-50">
          <div className="flex flex-col gap-2">
            <Link
              href="/products"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-left rounded-xl bg-[#2C221E] px-4 py-2 text-sm font-semibold text-[#E3D5CA] hover:bg-[#3A2A1D] hover:text-white transition"
            >
              Products
            </Link>

            <Link
              href="/about"
              onClick={() => setMenuOpen(false)}
              className="block w-full text-left rounded-xl bg-[#2C221E] px-4 py-2 text-sm font-semibold text-[#E3D5CA] hover:bg-[#3A2A1D] hover:text-white transition"
            >
              About
            </Link>

            {renderRoleLinks(true)}
          </div>

          <div className="pt-3 border-t border-[#5c4033]/50">
            {!user ? (
              <Link
                href="/logine"
                onClick={() => setMenuOpen(false)}
                className="block w-full text-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition"
              >
                Login
              </Link>
            ) : (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500"></span>
                  <span className="truncate text-sm font-medium text-slate-200">
                    {user.name || user.email}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loggingOut}
                  className="shrink-0 rounded-xl bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-400 hover:bg-rose-600 hover:text-white transition disabled:opacity-50"
                >
                  {loggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}