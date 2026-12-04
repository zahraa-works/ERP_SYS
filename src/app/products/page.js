import React, { Suspense } from "react";
import { headers } from "next/headers";
import ProductsCatalogClient from "../components/ProductsCatalog";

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
    const hdrs = await headers();
    const host =
      hdrs.get("x-forwarded-host") || hdrs.get("host") || "localhost:3000";
    const protocol = hdrs.get("x-forwarded-proto") || "http";

    const res = await fetch(`${protocol}://${host}/api/getProduct`, {
      cache: "no-store",
    });

    if (!res.ok) {
      return { categories: [], error: "Failed to load categories" };
    }

    const data = await res.json();
    return { categories: data.categories || [], error: "" };
  } catch {
    return { categories: [], error: "Failed to load categories" };
  }
}

async function CatalogContent() {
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