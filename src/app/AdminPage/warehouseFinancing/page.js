"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function SupplyWarehousePage() {
  const router = useRouter();
  const { user } = useAuth();

  const [products, setProducts] = useState([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("");

  const [loadingProducts, setLoadingProducts] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [lastUpdatedStock, setLastUpdatedStock] = useState(null);

  const isAdmin =
    user?.type === "employee" &&
    (user?.roleName || user?.role?.name || "")
      .toString()
      .trim()
      .toLowerCase() === "admin";

  // جلب المنتجات مع مخزونها الحالي
  useEffect(() => {
    if (user && !isAdmin) {
      setLoadingProducts(false);
      return;
    }

    const fetchProducts = async () => {
      setErrorMsg("");
      try {
        const res = await fetch("/api/admin/getProduct", { cache: "no-store" });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load products");
        }

        const categories = Array.isArray(data.categories) ? data.categories : [];
        const flattened = [];
        const seenIds = new Set();

        categories.forEach((cat) => {
          const catProducts = Array.isArray(cat.products) ? cat.products : [];
          catProducts.forEach((prod) => {
            if (!seenIds.has(prod.id)) {
              seenIds.add(prod.id);
              flattened.push({
                ...prod,
                categoryName: cat.name,
              });
            }
          });
        });

        setProducts(flattened);
        if (flattened.length > 0) {
          setSelectedProductId(String(flattened[0].id));
        }
      } catch (err) {
        setErrorMsg(err.message);
      } finally {
        setLoadingProducts(false);
      }
    };

    fetchProducts();
  }, [user, isAdmin]);

  const selectedProduct = products.find(
    (p) => String(p.id) === String(selectedProductId)
  );

  // حساب المخزون الحالي للمنتج داخل فرع warehouse إن وجد في البيانات
  const currentWarehouseStock = (() => {
    if (!selectedProduct || !Array.isArray(selectedProduct.stocks)) return null;
    const match = selectedProduct.stocks.find((s) =>
      (s.branch?.name || "").toLowerCase().includes("warehouse")
    );
    return match ? match.quantity : 0;
  })();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    setLastUpdatedStock(null);

    const parsedQty = Number(quantity);
    if (!selectedProductId) {
      setErrorMsg("Please select a product.");
      return;
    }
    if (!parsedQty || !Number.isInteger(parsedQty) || parsedQty <= 0) {
      setErrorMsg("Please enter a valid positive whole number for quantity.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/warehouseFinancing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: Number(selectedProductId),
          quantity: parsedQty,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to supply warehouse stock");
      }

      setSuccessMsg(data.message || "Warehouse stock updated successfully.");
      setLastUpdatedStock(data.stock || null);
      setQuantity("");

      // تحديث الكمية محلياً في القائمة
      if (data.stock) {
        setProducts((prev) =>
          prev.map((prod) => {
            if (String(prod.id) !== String(selectedProductId)) return prod;
            const existingStocks = Array.isArray(prod.stocks) ? prod.stocks : [];
            const haswarehouse = existingStocks.some((s) =>
              (s.branch?.name || "").toLowerCase().includes("warehouse")
            );
            const updatedStocks = haswarehouse
              ? existingStocks.map((s) =>
                  (s.branch?.name || "").toLowerCase().includes("warehouse")
                    ? { ...s, quantity: data.stock.quantity }
                    : s
                )
              : [...existingStocks, data.stock];

            return { ...prod, stocks: updatedStocks };
          })
        );
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingProducts) {
    return (
      <div className="min-h-screen bg-[#2C221E] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#5c4033] border-t-[#D4A373]" />
      </div>
    );
  }

  if (user && !isAdmin) {
    return (
      <div
        className="min-h-screen bg-[#2C221E] text-[#F5EBE6] flex items-center justify-center p-6"
        dir="ltr"
      >
        <div className="max-w-md w-full rounded-3xl bg-[#1F1815] border border-[#5c4033]/60 p-8 text-center space-y-4">
          <h1 className="text-xl font-extrabold text-[#D4A373]">
            Access Restricted
          </h1>
          <p className="text-sm text-[#E3D5CA]/80">
            Only Admin accounts can add stock to the Main warehouse branch.
          </p>
          <button
            type="button"
            onClick={() => router.push("/")}
            className="rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] px-5 py-2.5 text-sm font-bold text-[#2C221E]"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-[#2C221E] text-[#F5EBE6] p-4 sm:p-8"
      dir="ltr"
    >
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#5c4033]/60 pb-5">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5EBE6]">
              Supply Main warehouse
            </h1>
            <p className="text-xs text-[#E3D5CA]/70 mt-1">
              Add incoming inventory quantities directly to the Main warehouse
              branch.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/AdminPage")}
            className="self-start sm:self-auto rounded-xl bg-[#1F1815] hover:bg-[#3A2A1D] border border-[#5c4033]/60 px-4 py-2.5 text-xs font-bold text-[#D4A373] transition"
          >
            Back to Dashboard
          </button>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="rounded-2xl bg-rose-950/70 border border-rose-500/40 p-4 text-sm text-rose-200 flex items-center justify-between gap-3">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg("")}
              className="text-xs font-bold text-rose-300 hover:text-rose-100"
            >
              ✕
            </button>
          </div>
        )}

        {/* Success Alert */}
        {successMsg && (
          <div className="rounded-2xl bg-emerald-950/70 border border-emerald-500/40 p-4 text-sm text-emerald-200 space-y-1">
            <div className="font-bold">{successMsg}</div>
            {lastUpdatedStock && (
              <div className="text-xs text-emerald-300/90">
                New total in {lastUpdatedStock.branch?.name || "Main warehouse"}:{" "}
                <span className="font-extrabold">
                  {lastUpdatedStock.quantity} units
                </span>
              </div>
            )}
          </div>
        )}

        {/* Supply Form Card */}
        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-[#1F1815] border border-[#5c4033]/60 p-6 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Product Selection by Name */}
          <div>
            <label className="block text-sm font-semibold text-[#E3D5CA] mb-2">
              Select Product
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => {
                setSelectedProductId(e.target.value);
                setSuccessMsg("");
                setErrorMsg("");
              }}
              disabled={products.length === 0 || submitting}
              className="w-full bg-[#2C221E] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition"
            >
              {products.length === 0 ? (
                <option value="">No products available</option>
              ) : (
                products.map((prod) => (
                  <option key={prod.id} value={prod.id}>
                    {prod.name}
                    {prod.categoryName ? ` — (${prod.categoryName})` : ""}
                  </option>
                ))
              )}
            </select>
          </div>

          {selectedProduct && (
            <div className="rounded-2xl bg-[#2C221E]/80 border border-[#5c4033]/50 p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
              <div>
                <span className="text-[#8C7A6B] block">Selected Item</span>
                <span className="text-sm font-extrabold text-[#F5EBE6]">
                  {selectedProduct.name}
                </span>
              </div>

              <div>
                <span className="text-[#8C7A6B] block">Unit Price</span>
                <span className="text-sm font-bold text-[#D4A373]">
                  ${Number(selectedProduct.price || 0).toFixed(2)}
                </span>
              </div>

              {currentWarehouseStock !== null && (
                <div>
                  <span className="text-[#8C7A6B] block">
                    Current warehouse Stock
                  </span>
                  <span className="text-sm font-extrabold text-emerald-400">
                    {currentWarehouseStock} units
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Quantity Input */}
          <div>
            <label className="block text-sm font-semibold text-[#E3D5CA] mb-2">
              Quantity to Add
            </label>
            <input
              type="number"
              min="1"
              step="1"
              placeholder="e.g. 50"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              disabled={submitting}
              className="w-full bg-[#2C221E] border border-[#5c4033]/60 text-[#F5EBE6] placeholder-[#8C7A6B] p-3.5 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D4A373] transition"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting || products.length === 0}
            className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] font-extrabold py-4 rounded-xl shadow-lg hover:from-[#e0b182] hover:to-[#9c6534] transition duration-300 transform active:scale-95 disabled:opacity-50"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 5v14" />
              <path d="M5 12h14" />
            </svg>
            <span>
              {submitting ? "Adding Stock..." : "Add Stock to warehouse"}
            </span>
          </button>
        </form>
      </div>
    </div>
  );
}