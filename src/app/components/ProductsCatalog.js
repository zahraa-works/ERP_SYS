"use client";
import React, { useState } from "react";
import Link from "next/link";

export default function ProductsCatalogClient({
  initialCategories = [],
  initialError = "",
}) {
  const [categories] = useState(initialCategories);
  const [types, setTypes] = useState([]);
  const [products, setProducts] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedType, setSelectedType] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);

  const customBackgroundUrl = "/image/p1.jpg";

  const handleCategoryClick = async (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedType(null);
    setProducts([]);
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/getProduct/types/${categoryId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load types");
      setTypes(data.types || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // When a type is clicked -> fetch its products
  const handleTypeClick = async (typeId) => {
    setSelectedType(typeId);
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`/api/getProduct/prod/${typeId}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load products");
      setProducts(data.products || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-[#2C221E] text-[#F5EBE6] p-4 sm:p-8 relative overflow-hidden"
      dir="ltr"
    >
      <style jsx>{`
        @keyframes ultraSmoothSettle {
          0% {
            opacity: 0;
            transform: translateX(-36px);
          }
          100% {
            opacity: 1;
            transform: translateX(0px);
          }
        }
        @keyframes mobileSmoothSettle {
          0% {
            opacity: 0;
            transform: translateX(-20px);
          }
          100% {
            opacity: 1;
            transform: translateX(0px);
          }
        }
        .box-slow-enter {
          animation: ultraSmoothSettle 1.4s cubic-bezier(0.12, 0.9, 0.25, 1)
            forwards;
          will-change: transform, opacity;
        }
        @media (max-width: 640px) {
          .box-slow-enter {
            animation-name: mobileSmoothSettle;
          }
        }
      `}</style>

      <img
        src={customBackgroundUrl}
        alt="Catalog background"
        className="absolute inset-0 h-full w-full object-cover object-center opacity-70 z-0 pointer-events-none"
      />
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0 pointer-events-none"></div>

      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 relative z-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-center text-[#D4A373] tracking-wide">
          Browse Products by Category &amp; Type
        </h1>

        {error && (
          <div className="flex items-center justify-center gap-2 p-4 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-sm text-center backdrop-blur-md">
            <svg
              className="h-4 w-4 shrink-0"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 9v4" />
              <path d="M12 17h.01" />
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
            </svg>
            <span>{error}</span>
          </div>
        )}

        {/* Step 1: Categories (Fixed in place, never re-animates on click) */}
        <div className="w-full min-h-[125px] bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none"></div>
          <h2 className="text-sm font-bold text-[#E3D5CA] mb-4 relative z-10">
            1. Select Category:
          </h2>
          <div className="flex flex-wrap gap-2.5 sm:gap-3 relative z-10">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryClick(cat.id)}
                className={`px-4 sm:px-5 py-2.5 rounded-xl font-semibold text-sm shrink-0 ${
                  selectedCategory === cat.id
                    ? "bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] shadow-lg shadow-black/40 font-bold"
                    : "bg-[#2C221E] text-[#E3D5CA] border border-[#5c4033]/50 hover:bg-[#3A2A1D] hover:text-white"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Step 2: Types (Animates once when first mounted) */}
        {selectedCategory && (
          <div className="box-slow-enter w-full min-h-[125px] bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none"></div>
            <h2 className="text-sm font-bold text-[#E3D5CA] mb-4 relative z-10">
              2. Select Type:
            </h2>
            {types.length === 0 && !loading ? (
              <p className="text-xs text-[#8C7A6B] relative z-10">
                No types added for this category.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2.5 sm:gap-3 relative z-10">
                {types.map((type) => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => handleTypeClick(type.id)}
                    className={`px-4 sm:px-5 py-2.5 rounded-xl font-semibold text-sm shrink-0 ${
                      selectedType === type.id
                        ? "bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] shadow-lg shadow-black/40 font-bold"
                        : "bg-[#2C221E] text-[#E3D5CA] border border-[#5c4033]/50 hover:bg-[#3A2A1D] hover:text-white"
                    }`}
                  >
                    {type.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 3: Products (Animates once when first mounted) */}
        {selectedType && (
          <div className="box-slow-enter w-full min-h-[260px] bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl relative overflow-hidden">
            <h2 className="text-sm font-bold text-[#E3D5CA] mb-4">
              3. Available Products:
            </h2>
            {products.length === 0 && !loading ? (
              <p className="text-xs text-[#8C7A6B]">
                No products available for this type currently.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 items-stretch">
                {products.map((prod) => (
                  <div
                    key={prod.id}
                    className="min-h-[210px] bg-[#2C221E]/95 border border-[#5c4033]/50 rounded-2xl p-5 flex flex-col justify-between shadow-xl"
                  >
                    <div>
                      <h3 className="text-lg font-bold text-[#F5EBE6]">
                        {prod.name}
                      </h3>
                      <p className="text-xs text-[#E3D5CA]/70 mt-1">
                        Available Stock: {prod.quantity}
                      </p>

                      {prod.attributes && prod.attributes.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-1.5">
                          {prod.attributes.map((attr, idx) => (
                            <span
                              key={idx}
                              className="text-[11px] bg-[#1F1815] px-2.5 py-1 rounded-lg text-[#D4A373] border border-[#5c4033]/50"
                            >
                              {attr.name}: {attr.value}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <Link
                      href={`/products/${prod.id}`}
                      className="mt-6 block text-center py-2.5 rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E] hover:from-[#e0b182] hover:to-[#9c6534] text-sm font-extrabold shadow-md"
                    >
                      Details &amp; Purchase
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}