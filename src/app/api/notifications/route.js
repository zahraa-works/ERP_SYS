import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/app/lib/client";

const VALID_TARGETS = new Set(["admin", "warehouse"]);
const MAX_MESSAGE_LENGTH = 500;

function getJwtSecretKey() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new Error("JWT_SECRET environment variable is not configured");
  }
  return new TextEncoder().encode(jwtSecret);
}

async function getAuthenticatedEmployee() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecretKey());

    const employeeId = Number(payload?.id);
    if (
      payload?.type !== "employee" ||
      !Number.isInteger(employeeId) ||
      employeeId <= 0
    ) {
      return null;
    }

    const employee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: {
        id: true,
        name: true,
        isActive: true,
        role: { select: { name: true } },
        branch: { select: { name: true } },
      },
    });

    if (!employee || !employee.isActive) return null;

    const roleText = (employee.role?.name || "").trim().toLowerCase();
    const branchText = (employee.branch?.name || "").trim().toLowerCase();

    return {
      id: employee.id,
      name: employee.name,
      isAdmin: roleText === "admin",
      isWarehouseManager:
        roleText.includes("manager") && branchText.includes("warehouse"),
    };
  } catch {
    return null;
  }
}

export async function GET(req) {
  try {
    const emp = await getAuthenticatedEmployee();
    if (!emp) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const rawTarget = searchParams.get("target");
    const target = rawTarget ? rawTarget.trim().toLowerCase() : null;

    if (target && !VALID_TARGETS.has(target)) {
      return NextResponse.json(
        { error: "Invalid target parameter" },
        { status: 400 }
      );
    }

    let where = {};

    if (target === "admin" || !target) {
      if (!emp.isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      where = {
        senderType: { in: ["WAREHOUSE", "DEPARTMENT", "CUSTOMER"] },
      };
    } else if (target === "warehouse") {
      if (!emp.isWarehouseManager && !emp.isAdmin) {
        return NextResponse.json({ error: "Forbidden" }, { status: 403 });
      }
      where = {
        senderType: "WAREHOUSE_FEEDBACK",
      };
    }

    const [notifications, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.notification.count({
        where: { ...where, isRead: false },
      }),
    ]);

    return NextResponse.json(
      { notifications, unreadCount },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET /api/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    const emp = await getAuthenticatedEmployee();
    if (!emp) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!emp.isWarehouseManager) {
      return NextResponse.json(
        { error: "Only warehouse manager can send warehouse alerts" },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const message = typeof body?.message === "string" ? body.message.trim() : "";

    if (!message) {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      return NextResponse.json(
        { error: `Message cannot exceed ${MAX_MESSAGE_LENGTH} characters` },
        { status: 400 }
      );
    }

    const notification = await prisma.notification.create({
      data: {
        senderType: "WAREHOUSE",
        senderName: `${emp.name} (Warehouse Manager)`,
        title: "Out of Stock Alert",
        message,
        isRead: false,
      },
    });

    return NextResponse.json({ notification }, { status: 201 });
  } catch (error) {
    console.error("POST /api/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to send notification" },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const emp = await getAuthenticatedEmployee();
    if (!emp) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (!emp.isAdmin) {
      return NextResponse.json(
        { error: "Only Admin can mark notifications as read" },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => null);
    const id = Number(body?.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { error: "Invalid notification id" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.notification.findUnique({
        where: { id },
      });

      if (!existing) {
        return { notFound: true };
      }

      if (existing.isRead) {
        return { notification: existing, warehouseNotification: null };
      }

      const updated = await tx.notification.update({
        where: { id },
        data: { isRead: true },
      });

      let warehouseNotification = null;
      if (existing.senderType === "WAREHOUSE") {
        warehouseNotification = await tx.notification.create({
          data: {
            senderType: "WAREHOUSE_FEEDBACK",
            senderName: emp.name || "Admin",
            title: "Admin Opened Your Notification",
            message: `Admin (${emp.name}) opened your alert: "${existing.message}"`,
            isRead: false,
          },
        });
      }

      return { notification: updated, warehouseNotification };
    });

    if (result.notFound) {
      return NextResponse.json(
        { error: "Notification not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        notification: result.notification,
        warehouseNotification: result.warehouseNotification,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/notifications error:", error);
    return NextResponse.json(
      { error: "Failed to update notification" },
      { status: 500 }
    );
  }
}