"use client";
import React from "react";
import { useAuth } from "@/app/context/AuthContext";
import AdminNotificationsPage from "../AdminPage/notification/page";
import WarehouseNotificationsPage from "../warehouse/notification/page";

export default function NotificationPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2C221E] flex items-center justify-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#5c4033] border-t-[#D4A373]" />
      </div>
    );
  }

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
    roleText.includes("manager") &&
    (branchText.includes("warehouse") );

  if (isAdmin) {
    return <AdminNotificationsPage />;
  }

  if (isWarehouseManager) {
    return <WarehouseNotificationsPage />;
  }

  return (
    <div
      className="min-h-screen bg-[#2C221E] text-[#F5EBE6] flex items-center justify-center p-6"
      dir="ltr"
    >
      <div className="rounded-2xl bg-[#1F1815] border border-[#5c4033]/60 p-6 text-sm text-[#E3D5CA]">
        No notifications available for your account.
      </div>
    </div>
  );
}