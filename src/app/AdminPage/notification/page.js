"use client";
import React, { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";

export default function AdminNotificationsPage() {
  const router = useRouter();
  const { user } = useAuth();

  const [notifications, setNotifications] = useState([]);
  const [selectedNotif, setSelectedNotif] = useState(null);
  const [filterType, setFilterType] = useState("ALL"); // "ALL" | "UNREAD" | "WAREHOUSE"
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const isAdmin =
    user?.type === "employee" &&
    (user?.roleName || user?.role?.name || "").toString().trim().toLowerCase() ===
      "admin";

  const fetchNotifications = useCallback(async () => {
    setErrorMsg("");
    try {
      const res = await fetch("/api/notifications?target=admin", {
        cache: "no-store",
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load notifications");
      }

      const list = Array.isArray(data.notifications) ? data.notifications : [];
      setNotifications(list);
      setSelectedNotif((prev) => prev || (list.length > 0 ? list[0] : null));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user && !isAdmin) {
      setLoading(false);
      return;
    }
    fetchNotifications();
  }, [user, isAdmin, fetchNotifications]);

  const handleOpenNotification = async (notif) => {
    setSelectedNotif(notif);

    if (notif.isRead) return;

    setUpdatingId(notif.id);
    try {
      const res = await fetch("/api/notifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: notif.id }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to mark notification as read");
      }

      const updatedNotif = data.notification || { ...notif, isRead: true };

      setNotifications((prev) =>
        prev.map((item) => (item.id === notif.id ? updatedNotif : item))
      );
      setSelectedNotif(updatedNotif);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filterType === "UNREAD") return !n.isRead;
    if (filterType === "WAREHOUSE")
      return (n.senderType || "").toUpperCase().includes("WAREHOUSE");
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return d.toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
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
            This notifications center is available for Admin accounts only.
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
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#5c4033]/60 pb-5">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#F5EBE6]">
                Admin Notifications
              </h1>
              <span className="rounded-full bg-[#D4A373]/15 border border-[#D4A373]/40 px-3 py-0.5 text-xs font-bold text-[#D4A373]">
                {unreadCount} Unread
              </span>
            </div>
            <p className="text-xs text-[#E3D5CA]/70 mt-1">
              Review supply alerts and reports. Opening a notification marks it
              as read and notifies the warehouse.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={fetchNotifications}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F1815] hover:bg-[#3A2A1D] border border-[#5c4033]/60 px-4 py-2.5 text-xs font-bold text-[#E3D5CA] transition"
            >
              <svg
                className="h-4 w-4 text-[#D4A373]"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12a9 9 0 1 1-2.64-6.36" />
                <path d="M21 3v6h-6" />
              </svg>
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl bg-[#1F1815] hover:bg-[#3A2A1D] border border-[#5c4033]/60 px-4 py-2.5 text-xs font-bold text-[#D4A373] transition"
            >
              Back
            </button>
          </div>
        </div>

        {/* Error Banner */}
        {errorMsg && (
          <div className="rounded-2xl bg-rose-950/70 border border-rose-500/40 p-4 text-sm text-rose-200">
            {errorMsg}
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "ALL", label: `All (${notifications.length})` },
            { key: "UNREAD", label: `Unread (${unreadCount})` },
            { key: "WAREHOUSE", label: "Warehouse Alerts" },
          ].map((tab) => {
            const active = filterType === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilterType(tab.key)}
                className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                  active
                    ? "bg-gradient-to-r from-[#D4A373] to-[#8B5A2B] text-[#2C221E]"
                    : "bg-[#1F1815] text-[#E3D5CA] border border-[#5c4033]/60 hover:bg-[#3A2A1D]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Main Split Layout: List + Details Viewer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Notifications List */}
          <div className="lg:col-span-5 space-y-3">
            {filteredNotifications.length === 0 ? (
              <div className="rounded-2xl bg-[#1F1815] border border-[#5c4033]/60 p-8 text-center text-sm text-[#8C7A6B]">
                No notifications found in this filter.
              </div>
            ) : (
              filteredNotifications.map((notif) => {
                const isSelected = selectedNotif?.id === notif.id;
                return (
                  <button
                    key={notif.id}
                    type="button"
                    onClick={() => handleOpenNotification(notif)}
                    className={`w-full text-left rounded-2xl border p-4 transition space-y-2 ${
                      isSelected
                        ? "bg-[#3A2A1D] border-[#D4A373]"
                        : notif.isRead
                        ? "bg-[#1F1815]/80 border-[#5c4033]/40 hover:bg-[#1F1815]"
                        : "bg-[#1F1815] border-[#D4A373]/60 hover:bg-[#2C221E]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#D4A373]">
                        {notif.senderName || notif.senderType || "System"}
                      </span>

                      <div className="flex items-center gap-2">
                        {!notif.isRead && (
                          <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#D4A373]" />
                        )}
                        <span className="text-[11px] text-[#8C7A6B]">
                          {formatDate(notif.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm font-extrabold text-[#F5EBE6] line-clamp-1">
                      {notif.title || "Notification"}
                    </div>

                    <p className="text-xs text-[#E3D5CA]/80 line-clamp-2">
                      {notif.message}
                    </p>

                    <div className="pt-1 flex items-center justify-between text-[11px]">
                      <span
                        className={`font-semibold ${
                          notif.isRead ? "text-emerald-400" : "text-[#D4A373]"
                        }`}
                      >
                        {updatingId === notif.id
                          ? "Marking as read..."
                          : notif.isRead
                          ? "Read"
                          : "Click to open & mark read"}
                      </span>
                      <span className="text-[#8C7A6B]">
                        {notif.senderType}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Selected Notification Reader */}
          <div className="lg:col-span-7">
            {selectedNotif ? (
              <div className="rounded-3xl bg-[#1F1815] border border-[#5c4033]/60 p-6 sm:p-8 space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#5c4033]/60 pb-5">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#D4A373]">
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
                      <span>{selectedNotif.senderName}</span>
                      <span className="text-[#8C7A6B]">
                        ({selectedNotif.senderType})
                      </span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#F5EBE6]">
                      {selectedNotif.title || "Notification Details"}
                    </h2>
                  </div>

                  <span
                    className={`rounded-xl px-3 py-1 text-xs font-bold border ${
                      selectedNotif.isRead
                        ? "bg-emerald-950/60 border-emerald-500/40 text-emerald-300"
                        : "bg-[#D4A373]/15 border-[#D4A373]/50 text-[#D4A373]"
                    }`}
                  >
                    {selectedNotif.isRead ? "Read" : "Unread"}
                  </span>
                </div>

                <div className="rounded-2xl bg-[#2C221E] border border-[#5c4033]/50 p-5 text-sm leading-relaxed text-[#F5EBE6] whitespace-pre-line">
                  {selectedNotif.message}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#8C7A6B] pt-2 border-t border-[#5c4033]/40">
                  <span>Received: {formatDate(selectedNotif.createdAt)}</span>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl bg-[#1F1815] border border-[#5c4033]/60 p-10 text-center text-sm text-[#8C7A6B]">
                Select a notification from the list to view its full message.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}