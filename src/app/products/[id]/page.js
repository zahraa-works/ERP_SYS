"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function ProductDetailsPage() {
  const params = useParams();
  const productId = Array.isArray(params?.id) ? params.id[0] : params?.id;

  const router = useRouter();
  const { user, refreshUser, setCartCount } = useAuth();

  const [product, setProduct] = useState(null);
  const [selectedBranchId, setSelectedBranchId] = useState("");
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [purchasing, setPurchasing] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  // حالات إرسال إشعار توريد من مدير المستودع للأدمن
  const [supplyMessage, setSupplyMessage] = useState("");
  const [sendingSupplyNotice, setSendingSupplyNotice] = useState(false);

  // حالات إضافة كمية للمستودع من قِبل الأدمن
  const [showWarehouseBox, setShowWarehouseBox] = useState(false);
  const [warehouseQty, setWarehouseQty] = useState("");
  const [addingWarehouseStock, setAddingWarehouseStock] = useState(false);

  const customBackgroundUrl = "/image/p1.jpg";

  // تحديد صلاحيات المستخدم الحالي بدقة من حقول الدور والفرع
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
    branchText.includes("warehouse");
  const isCustomerOrGuest = !user || user?.type === "user";

  useEffect(() => {
    if (typeof refreshUser === "function") {
      refreshUser();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 2. جلب تفاصيل المنتج عند فتح الصفحة أو تغيّر productId
  useEffect(() => {
    if (!productId) {
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);
    setMessage({ type: "", text: "" });

    async function loadProduct() {
      try {
        const res = await fetch(`/api/getProduct/details/${productId}`, {
          cache: "no-store",
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to load product details");
        }

        if (!isMounted) return;

        setProduct(data.product);

        const availableBranch = data.product?.stocks?.find(
          (s) => Number(s.quantity) > 0
        );
        setSelectedBranchId(availableBranch ? availableBranch.branchId : "");
      } catch (err) {
        if (isMounted) {
          setMessage({ type: "error", text: err.message });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadProduct();

    return () => {
      isMounted = false;
    };
  }, [productId]);

  const handleAddToWarehouse = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const parsedQty = Number(warehouseQty);
    if (!parsedQty || !Number.isInteger(parsedQty) || parsedQty <= 0) {
      setMessage({
        type: "error",
        text: "Please enter a valid positive whole number for warehouse quantity.",
      });
      return;
    }

    setAddingWarehouseStock(true);
    try {
      const res = await fetch("/api/admin/warehouseFinancing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity: parsedQty,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to add stock to warehouse");
      }

      const updatedBranchId = data.stock?.branchId;
      const updatedBranchName =
        data.stock?.branch?.name || data.stock?.branchName || "Main warehouse";
      const updatedBranchQty = Number(data.stock?.quantity ?? 0);

      setProduct((prev) => {
        if (!prev) return prev;
        const existingStocks = Array.isArray(prev.stocks) ? prev.stocks : [];
        let matched = false;

        const nextStocks = existingStocks.map((st) => {
          const isMatch = updatedBranchId
            ? Number(st.branchId) === Number(updatedBranchId)
            : (st.branchName || st.branch?.name || "")
                .toLowerCase()
                .includes("warehouse");

          if (isMatch) {
            matched = true;
            return {
              ...st,
              branchName: st.branchName || updatedBranchName,
              quantity: updatedBranchQty,
            };
          }
          return st;
        });

        if (!matched) {
          nextStocks.push({
            branchId: updatedBranchId || `warehouse-${Date.now()}`,
            branchName: updatedBranchName,
            location: data.stock?.location || null,
            quantity: updatedBranchQty,
          });
        }

        const nextTotal = nextStocks.reduce(
          (sum, item) => sum + Number(item.quantity || 0),
          0
        );

        return {
          ...prev,
          stocks: nextStocks,
          totalQuantity: nextTotal,
        };
      });

      setWarehouseQty("");
      setShowWarehouseBox(false);
      setMessage({
        type: "success",
        text:
          data.message ||
          `Added ${parsedQty} units of "${product.name}" to ${updatedBranchName}.`,
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setAddingWarehouseStock(false);
    }
  };

  // إرسال إشعار للأدمن بضرورة توريد هذا المنتج (لمدير المستودع)
  const handleSendSupplyNotification = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const noteText = supplyMessage.trim();
    const finalMessage = noteText
      ? `Supply Request for "${product.name}": ${noteText}`
      : `Urgent: Product "${product.name}" needs restocking in warehouse.`;
    setSendingSupplyNotice(true);
    try {
      const res = await fetch("/api/notifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          message: finalMessage,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to send supply notification");
      }

      setSupplyMessage("");
      setMessage({
        type: "success",
        text: "Supply request notification sent to Admin successfully.",
      });
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setSendingSupplyNotice(false);
    }
  };

  // Step 1: Validate before opening the confirmation modal (Customers)
  const handleOpenConfirmModal = (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!user) {
      router.push("/logine");
      return;
    }

    if (user.type !== "user") {
      setMessage({
        type: "error",
        text: "Only registered customers can make online purchases.",
      });
      return;
    }

    if (!selectedBranchId) {
      setMessage({
        type: "error",
        text: "Please select a branch with available stock.",
      });
      return;
    }

    if (!quantity || Number(quantity) < 1) {
      setMessage({
        type: "error",
        text: "Please enter a valid quantity.",
      });
      return;
    }

    setShowConfirmModal(true);
  };

  const executePurchase = async () => {
    setShowConfirmModal(false);
    setPurchasing(true);
    setMessage({ type: "", text: "" });

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          branchId: Number(selectedBranchId),
          quantity: Number(quantity),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Purchase failed");
      }

      setMessage({
        type: "success",
        text: "Purchase completed successfully! Added to your sales history.",
      });
      setCartCount((prev) => prev + 1);

      setProduct((prev) => ({
        ...prev,
        totalQuantity: prev.totalQuantity - Number(quantity),
        stocks: prev.stocks.map((st) =>
          st.branchId === Number(selectedBranchId)
            ? { ...st, quantity: st.quantity - Number(quantity) }
            : st
        ),
      }));
      setQuantity(1);
    } catch (err) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setPurchasing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2C221E] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#5c4033] border-t-[#D4A373]"></div>
      </div>
    );
  }

  const activeStock = product?.stocks?.find(
    (s) => Number(s.branchId) === Number(selectedBranchId)
  );
  const maxAvailable = activeStock ? Number(activeStock.quantity) : 0;

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-[#2C221E]"
      dir="ltr"
    >
      {/* Background Image Layer */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-70 z-0 pointer-events-none"
        style={{ backgroundImage: `url('${customBackgroundUrl}')` }}
      ></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#4A3525]/70 via-[#3A2A1D]/70 to-[#2C221E]/80 backdrop-blur-[1px] z-0"></div>

      {/* Main Container Card */}
      <div className="max-w-2xl w-full bg-[#2C221E]/90 border border-[#5c4033]/60 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden z-10 backdrop-blur-xl text-[#F5EBE6] space-y-6">
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-[#D4A373]/10 rounded-full blur-3xl pointer-events-none z-10"></div>
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-[#8B5A2B]/10 rounded-full blur-3xl pointer-events-none z-10"></div>

        {/* Back Button & Role Badge */}
        <div className="relative z-20 flex items-center justify-between">
          <button
            type="button"
            onClick={() => router.back()}
            className="text-xs font-semibold text-[#D4A373] hover:text-white flex items-center gap-1.5 transition"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="M12 19l-7-7 7-7" />
            </svg>
            <span>Back to Products</span>
          </button>

          {isEmployee && (
            <span className="rounded-lg bg-[#1F1815] border border-[#5c4033]/60 px-3 py-1 text-[11px] font-semibold text-[#D4A373]">
              {isWarehouseManager
                ? "Warehouse Manager View"
                : isAdmin
                ? "Admin View"
                : "Staff View"}
            </span>
          )}
        </div>

        {/* Alert Messages */}
        {message.text && (
          <div
            className={`relative z-20 p-4 rounded-2xl border text-sm backdrop-blur-md ${
              message.type === "success"
                ? "bg-emerald-950/70 border-emerald-500/40 text-emerald-200"
                : "bg-rose-950/70 border-rose-500/40 text-rose-200"
            }`}
          >
            {message.text}
          </div>
        )}

        {product ? (
          <div className="relative z-20 space-y-6">
            {/* Category & Type Path */}
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4A373]">
              <span>{product.categoryName}</span>
              {product.typeName && (
                <>
                  <span>/</span>
                  <span>{product.typeName}</span>
                </>
              )}
            </div>

            {/* Product Name & Price */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#5c4033]/60 pb-6">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5EBE6]">
                  {product.name}
                </h1>
                <p className="text-xs text-[#E3D5CA]/70 mt-1.5">
                  Total Available Stock:{" "}
                  <span className="font-bold text-[#D4A373]">
                    {product.totalQuantity} units
                  </span>
                </p>
              </div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#D4A373]">
                ${Number(product.price).toLocaleString()}
              </div>
            </div>

            {/* Specifications & Details */}
            {product.attributes && product.attributes.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#E3D5CA]">
                  Specifications &amp; Details:
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {product.attributes.map((attr, index) => (
                    <div
                      key={index}
                      className="bg-[#1F1815] border border-[#5c4033]/60 rounded-xl p-3"
                    >
                      <span className="block text-[11px] text-[#8C7A6B] uppercase">
                        {attr.name}
                      </span>
                      <span className="text-sm font-semibold text-[#F5EBE6]">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Branch Stock Breakdown for Admin & Employees */}
            {isEmployee && product.stocks && (
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-[#E3D5CA]">
                  Stock by Branch:
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {product.stocks.map((st) => (
                    <div
                      key={st.branchId}
                      className="flex items-center justify-between rounded-xl bg-[#1F1815] border border-[#5c4033]/60 px-4 py-3 text-sm"
                    >
                      <span className="font-medium text-[#E3D5CA]">
                        {st.branchName}
                      </span>
                      <span
                        className={`font-bold ${
                          st.quantity > 0 ? "text-emerald-400" : "text-rose-400"
                        }`}
                      >
                        {st.quantity > 0
                          ? `${st.quantity} units`
                          : "Out of stock"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Admin Action: Add Product Quantity to Warehouse */}
            {isAdmin && (
              <div className="space-y-3 rounded-2xl bg-[#1F1815] border border-[#D4A373]/40 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#D4A373]">
                    <svg
                      className="h-4 w-4 shrink-0"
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
                    <span>Warehouse Stock Supply</span>
                  </div>

                  <button
                    type="button"
                    disabled={addingWarehouseStock}
                    onClick={() => {
                      setShowWarehouseBox((prev) => !prev);
                      setMessage({ type: "", text: "" });
                    }}
                    className="rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] px-4 py-2 text-xs font-extrabold text-[#2C221E] shadow-md transition disabled:opacity-50"
                  >
                    {showWarehouseBox ? "Close" : "Add to Warehouse"}
                  </button>
                </div>

                {showWarehouseBox && (
                  <form
                    onSubmit={handleAddToWarehouse}
                    className="pt-3 border-t border-[#5c4033]/50 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                  >
                    <input
                      id="warehouse-supply-qty"
                      name="warehouseQuantity"
                      type="number"
                      min="1"
                      step="1"
                      aria-label="Quantity to add to Main warehouse"
                      placeholder="Quantity to add to Main warehouse..."
                      value={warehouseQty}
                      onChange={(e) => setWarehouseQty(e.target.value)}
                      disabled={addingWarehouseStock}
                      required
                      className="flex-1 rounded-xl bg-[#2C221E] border border-[#5c4033]/60 px-3.5 py-2.5 text-sm text-[#F5EBE6] placeholder:text-[#8C7A6B] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                    />
                    <button
                      type="submit"
                      disabled={addingWarehouseStock}
                      className="rounded-xl bg-[#D4A373] hover:bg-[#e0b182] px-5 py-2.5 text-xs font-extrabold text-[#2C221E] transition disabled:opacity-50"
                    >
                      {addingWarehouseStock ? "Adding..." : "Confirm Add"}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Warehouse Manager Action: Send Supply Notification to Admin */}
            {isWarehouseManager && (
              <form
                onSubmit={handleSendSupplyNotification}
                className="space-y-4 rounded-2xl bg-[#1F1815] border border-[#D4A373]/40 p-5"
              >
                <div className="flex items-center gap-2 text-sm font-bold text-[#D4A373]">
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
                  <label htmlFor="supply-notification-message">
                    Notify Admin to Supply This Product
                  </label>
                </div>

                <textarea
                  id="supply-notification-message"
                  name="supplyMessage"
                  rows={2}
                  value={supplyMessage}
                  onChange={(e) => setSupplyMessage(e.target.value)}
                  className="w-full rounded-xl bg-[#2C221E] border border-[#5c4033]/60 p-3 text-sm text-[#F5EBE6] placeholder:text-[#8C7A6B] focus:outline-none focus:ring-2 focus:ring-[#D4A373]"
                />

                <button
                  type="submit"
                  disabled={sendingSupplyNotice}
                  className="w-full py-3.5 px-5 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-sm rounded-xl shadow-lg shadow-black/40 transition disabled:opacity-50"
                >
                  {sendingSupplyNotice
                    ? "Sending Notification..."
                    : "Send Supply Request to Admin"}
                </button>
              </form>
            )}

            {/* Customer / Guest Purchase Form */}
            {isCustomerOrGuest &&
              (product.totalQuantity > 0 ? (
                <form
                  onSubmit={handleOpenConfirmModal}
                  className="space-y-5 pt-2 text-left"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="purchase-branch-select"
                        className="block text-xs font-bold text-[#E3D5CA] mb-2 uppercase tracking-wider"
                      >
                        Select Branch:
                      </label>
                      <select
                        id="purchase-branch-select"
                        name="branchId"
                        value={selectedBranchId}
                        onChange={(e) => {
                          setSelectedBranchId(e.target.value);
                          setQuantity(1);
                        }}
                        required
                        className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] text-left"
                      >
                        <option
                          value=""
                          className="bg-[#1F1815] text-[#8C7A6B]"
                        >
                          Choose a branch...
                        </option>
                        {product.stocks.map((st) => (
                          <option
                            key={st.branchId}
                            value={st.branchId}
                            disabled={st.quantity === 0}
                            className="bg-[#1F1815] text-[#F5EBE6]"
                          >
                            {st.branchName} (
                            {st.quantity > 0
                              ? `${st.quantity} available`
                              : "Out of stock"}
                            )
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="purchase-quantity-input"
                        className="block text-xs font-bold text-[#E3D5CA] mb-2 uppercase tracking-wider"
                      >
                        Quantity:
                      </label>
                      <input
                        id="purchase-quantity-input"
                        name="quantity"
                        type="number"
                        min="1"
                        max={maxAvailable || 1}
                        onChange={(e) => setQuantity(Number(e.target.value))}
                        disabled={!selectedBranchId || maxAvailable === 0}
                        required
                        className="w-full bg-[#1F1815] border border-[#5c4033]/60 text-[#F5EBE6] p-3.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#D4A373] disabled:opacity-50 text-left"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={
                      purchasing || !selectedBranchId || maxAvailable === 0
                    }
                    className="w-full py-4 px-6 bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] hover:from-[#e0b182] hover:to-[#9c6534] text-[#2C221E] font-extrabold text-base rounded-2xl shadow-lg shadow-black/40 transition-all disabled:opacity-50"
                  >
                    {purchasing
                      ? "Processing Purchase..."
                      : `Confirm Purchase — $${(
                          Number(product.price) * Number(quantity)
                        ).toLocaleString()}`}
                  </button>
                </form>
              ) : (
                <div className="p-5 rounded-2xl bg-[#1F1815] border border-[#5c4033]/60 text-center text-sm text-[#8C7A6B]">
                  This product is currently out of stock across all branches.
                </div>
              ))}
          </div>
        ) : (
          <p className="text-center text-sm text-[#8C7A6B]">
            Product details could not be loaded.
          </p>
        )}
      </div>

      {/* Purchase Confirmation Modal */}
      {showConfirmModal && product && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          dir="ltr"
        >
          <div className="w-full max-w-md space-y-5 rounded-2xl border border-[#5c4033]/70 bg-[#1F1815] p-6 text-[#F5EBE6] shadow-2xl">
            <h3 className="text-lg font-extrabold text-[#D4A373]">
              Are you sure you want to purchase this product?
            </h3>

            <div className="space-y-2 rounded-xl border border-[#5c4033]/50 bg-[#2C221E] p-4 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-[#E3D5CA]/70">Product:</span>
                <span className="font-bold">{product.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#E3D5CA]/70">Branch:</span>
                <span className="font-semibold">
                  {activeStock?.branchName || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#E3D5CA]/70">Quantity:</span>
                <span className="font-semibold">{quantity}</span>
              </div>
              <div className="flex justify-between gap-2 border-t border-[#5c4033]/50 pt-2">
                <span className="text-[#E3D5CA]/70">Total:</span>
                <span className="font-extrabold text-[#D4A373]">
                  ${(Number(product.price) * Number(quantity)).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="rounded-xl border border-[#5c4033]/60 bg-[#2C221E] px-4 py-2 text-xs font-bold text-[#E3D5CA] hover:bg-[#3A2A1D] transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={executePurchase}
                className="rounded-xl bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] px-5 py-2 text-xs font-extrabold text-[#2C221E] hover:from-[#e0b182] hover:to-[#9c6534] transition"
              >
                Confirm Purchase
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}