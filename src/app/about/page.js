import React from "react";
import Link from "next/link";

export default function AboutPage() {
  const customBackgroundUrl = "/image/p1.jpg";

  const customerFeatures = [
    {
      title: "Smart Catalog Browsing",
      description:
        "Explore a curated selection of products organized by categories, types, and detailed specifications.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
        </svg>
      ),
    },
    {
      title: "Real-Time Branch Availability",
      description:
        "Check live stock levels across different store branches before placing an order, ensuring accurate availability and fast fulfillment.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      title: "Secure Shopping Experience",
      description:
        "Enjoy a protected account system, transparent order tracking, and instant purchase confirmations.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
  ];

  const teamFeatures = [
    {
      title: "Multi-Branch Inventory Control",
      description:
        "Track product stock across all branches and warehouses in real time.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
    },
    {
      title: "Role-Based Access & Security",
      description:
        "Dedicated workspaces and permissions tailored for Admins, Warehouse Managers, and Branch Staff.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
    {
      title: "Automated Restocking Workflow",
      description:
        "Instant supply alerts connect warehouse managers directly with administrators to prevent stockouts and keep operations running smoothly.",
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
    },
  ];

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 md:p-10 relative overflow-hidden bg-[#2C221E] text-[#F5EBE6]"
      dir="ltr"
    >
      {/* Background Image Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Container Card */}
      <div className="max-w-4xl w-full space-y-8 bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 md:p-10 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl">
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header Section: About Our Platform */}
        <div className="relative z-20 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-[#5c4033]/60 pb-8">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-[#4A3525] border border-[#5c4033]/60 flex items-center justify-center text-[#D4A373] shadow-lg shadow-black/30 shrink-0">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div>
              <span className="inline-block px-3.5 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#4A3525] text-[#D4A373] border border-[#5c4033]/60">
                Who We Are
              </span>
              <h1 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide mt-2">
                About Our Platform
              </h1>
              <p className="text-sm text-[#E3D5CA]/80 mt-2 max-w-2xl leading-relaxed">
                We are a unified retail and enterprise management platform designed to bridge the gap
                between seamless online shopping and real-time multi-branch inventory operations.
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <Link
              href="/products"
              className="inline-block px-5 py-3 rounded-xl text-sm font-extrabold bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] shadow-lg shadow-black/30 transition-all"
            >
              Browse Products
            </Link>
          </div>
        </div>

        {/* Section 1: For Our Customers */}
        <div className="relative z-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#D4A373]"></span>
            <h2 className="text-lg font-extrabold text-[#F5EBE6] tracking-wide">
              For Our Customers
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {customerFeatures.map((item) => (
              <div
                key={item.title}
                className="bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl p-5 space-y-3 hover:border-[#D4A373]/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#4A3525] border border-[#5c4033]/60 flex items-center justify-center text-[#D4A373] shrink-0">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#F5EBE6]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-[#E3D5CA]/75 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: For Our Team & Operations */}
        <div className="relative z-20 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-[#D4A373]"></span>
            <h2 className="text-lg font-extrabold text-[#F5EBE6] tracking-wide">
              For Our Team &amp; Operations
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {teamFeatures.map((item) => (
              <div
                key={item.title}
                className="bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl p-5 space-y-3 hover:border-[#D4A373]/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#4A3525] border border-[#5c4033]/60 flex items-center justify-center text-[#D4A373] shrink-0">
                    {item.icon}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#F5EBE6]">
                    {item.title}
                  </h3>
                </div>
                <p className="text-xs text-[#E3D5CA]/75 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA Bar */}
        <div className="relative z-20 bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-[#E3D5CA]/80 leading-relaxed">
            Ready to explore our catalog or access your team workspace?
          </p>

          <Link
            href="/logine"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#4A3525]/70 hover:bg-[#4A3525] text-[#D4A373] border border-[#5c4033]/60 transition shrink-0"
          >
            <span>Sign In to Workspace</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-7-7l7 7-7 7" />
            </svg>
          </Link>
        </div>
      </div>
    </div>
  );
}