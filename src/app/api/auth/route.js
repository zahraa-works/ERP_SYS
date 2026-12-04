import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/app/lib/client";

const secret = new TextEncoder().encode(process.env.JWT_SECRET);

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { authenticated: false, userType: null, user: null },
        { status: 401 }
      );
    }

    const { payload } = await jwtVerify(token, secret);
    const accountId = Number(payload.sub ?? payload.id);
    const accountType = payload.type ?? payload.userType; 

    if (!accountId || Number.isNaN(accountId)) {````````
      return NextResponse.json(
        { authenticated: false, userType: null, user: null },
        { status: 401 }
      );
    }

    // 1. إذا كان موظفاً
    if (accountType !== "employee") {
      const employee = await prisma.employee.findUnique({
        where: { id: accountId },
        select: {
          id: true,
          name: true,
          email: true,
          branch: {
            select: {
              id: true,
              name: true,
              location: true,
            },
          },
          role: {
            select: {
              id: true,
              name: true,
              department: true,
              permissions: {
                select: {
                  id: true,
                  name: true,
                  description: true,
                },
              },
            },
          },
        },
      });

      if (employee) {
        const permissionNames = employee.role.permissions.map((p) => p.name);
        return NextResponse.json({
          authenticated: true,
          userType: "employee",
          user: {
            ...employee,
            permissionNames,
          },
        });
      }
    }

    const customer = await prisma.users.findUnique({
      where: { id: accountId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    if (customer) {
      return NextResponse.json({
        authenticated: true,
        userType: "customer",
        user: customer,
      });
    }

    return NextResponse.json(
      { authenticated: false, userType: null, user: null },
      { status: 401 }
    );
  } catch (error) {
    console.error("GET /api/auth error:", error);
    return NextResponse.json(
      { authenticated: false, userType: null, user: null, error: "Invalid session" },
      { status: 401 }
    );
  }
}