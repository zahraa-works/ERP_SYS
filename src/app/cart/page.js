"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";

export default function CustomerCartPurchasesPage() {
  const { setCartCount } = useAuth();
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const customBackgroundUrl = "/image/p1.jpg";

  useEffect(() => {
    setCartCount(0);

    async function fetchMyPurchases() {
      try {
        const res = await fetch("/api/cart");
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load your purchases");
        }

        setPurchases(data.purchases || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchMyPurchases();
  }, [setCartCount]);

  // Calculate total spent across all invoices
  const grandTotal = purchases.reduce((sum, sale) => sum + sale.totalAmount, 0);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#2C221E]"
      dir="ltr"
    >
      {/* Background Image Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Container Card */}
      <div className="max-w-3xl w-full space-y-6 bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6]">
        {/* Decorative ambient glows */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Header Section */}
        <div className="relative z-20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#5c4033]/60 pb-6">
          <div>
            <span className="px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#4A3525] text-[#D4A373] border border-[#5c4033]/60 shadow-sm">
              Customer History
            </span>
            <h1 className="text-3xl font-extrabold text-[#F5EBE6] tracking-wide mt-2">
              My Purchases &amp; Orders
            </h1>
            <p className="text-[#E3D5CA]/70 text-sm mt-1">
              View all your completed orders, invoices, and purchased items
            </p>
          </div>

          <Link
            href="/products"
            className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] px-5 py-2.5 text-sm font-extrabold text-[#2C221E] shadow-lg shadow-black/30 transition"
          >
            + Continue Shopping
          </Link>
        </div>

        {/* Financial Summary Cards */}
        {!loading && purchases.length > 0 && (
          <div className="relative z-20 grid grid-cols-2 gap-4">
            <div className="bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl p-5">
              <span className="text-xs font-semibold text-[#8C7A6B] block uppercase tracking-wider">
                Total Orders
              </span>
              <span className="text-2xl font-extrabold text-[#F5EBE6] mt-1 block">
                {purchases.length}
              </span>
            </div>
            <div className="bg-[#1F1815] border border-[#5c4033]/60 rounded-2xl p-5">
              <span className="text-xs font-semibold text-[#8C7A6B] block uppercase tracking-wider">
                Total Spent
              </span>
              <span className="text-2xl font-extrabold text-[#D4A373] mt-1 block">
                ${grandTotal.toLocaleString()}
              </span>
            </div>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="relative z-20 p-4 rounded-2xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm text-center backdrop-blur-md">
            {error}
          </div>
        )}

        {/* Loading / Empty / Data States */}
        {loading ? (
          <div className="relative z-20 py-16 flex justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#5c4033] border-t-[#D4A373]"></div>
          </div>
        ) : purchases.length === 0 ? (
          <div className="relative z-20 bg-[#1F1815] border border-[#5c4033]/60 rounded-3xl p-12 text-center space-y-4">
            <h3 className="text-xl font-bold text-[#F5EBE6]">
              No Purchases Yet
            </h3>
            <p className="text-xs text-[#8C7A6B] max-w-md mx-auto">
              You haven&apos;t purchased any items yet. Explore our catalog and
              place your first order!
            </p>
          </div>
        ) : (
          <div className="relative z-20 space-y-6">
            {purchases.map((sale) => (
              <div
                key={sale.id}
                className="bg-[#1F1815] border border-[#5c4033]/60 rounded-3xl p-6 shadow-xl space-y-5"
              >
                {/* Invoice Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#5c4033]/50 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4A3525] text-[#D4A373] font-extrabold border border-[#5c4033]/60 text-sm shadow-sm">
                      #{sale.id}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#F5EBE6]">
                        Branch: {sale.branchName}
                      </p>
                      <p className="text-xs text-[#8C7A6B]">
                        {new Date(sale.date).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="text-[11px] text-[#8C7A6B] block uppercase tracking-wider">
                      Invoice Total
                    </span>
                    <span className="text-2xl font-extrabold text-[#D4A373]">
                      ${sale.totalAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Purchased Items Details */}
                <div className="space-y-2">
                  <p className="text-xs font-semibold text-[#E3D5CA]/80 uppercase tracking-wider">
                    Purchased Items:
                  </p>
                  <div className="divide-y divide-[#5c4033]/40 rounded-2xl bg-[#2C221E] border border-[#5c4033]/50 px-4">
                    {sale.items.map((item) => (
                      <div
                        key={item.id}
                        className="py-3 flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-[#F5EBE6]">
                            {item.productName}
                          </span>
                          <span className="text-xs bg-[#1F1815] text-[#D4A373] px-2.5 py-1 rounded-lg border border-[#5c4033]/60">
                            Qty: {item.quantity} × $
                            {item.unitPrice.toLocaleString()}
                          </span>
                        </div>
                        <div className="font-bold text-[#E3D5CA]">
                          ${item.subtotal.toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}