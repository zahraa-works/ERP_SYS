import React, { Suspense } from "react";
import { connection } from "next/server";
import ProductsCatalogClient from "../components/ProductsCatalog";
import { getCatalogCategories } from "../lib/catalog";

function CatalogFallback() {
  return (
    <div
      className="min-h-screen bg-[#2C221E] text-[#F5EBE6] p-4 sm:p-8 flex items-center justify-center"
      dir="ltr"
    >
      <div className="flex flex-col items-center gap-3 bg-[#1F1815]/90 border border-[#5c4033]/60 rounded-3xl px-8 py-6 shadow-2xl">
        <svg
          className="h-8 w-8 animate-spin text-[#D4A373]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        <p className="text-sm font-semibold text-[#E3D5CA]">
          Loading catalog...
        </p>
      </div>
    </div>
  );
}

async function getInitialCategories() {
  try {
    const categories = await getCatalogCategories();
    return { categories, error: "" };
  } catch {
    return { categories: [], error: "Failed to load categories" };
  }
}

async function CatalogContent() {
  await connection();
  const { categories, error } = await getInitialCategories();

  return (
    <ProductsCatalogClient
      initialCategories={categories}
      initialError={error}
    />
  );
}

export default function ProductsCatalogPage() {
  return (
    <Suspense fallback={<CatalogFallback />}>
      <CatalogContent />
    </Suspense>
  );
}
