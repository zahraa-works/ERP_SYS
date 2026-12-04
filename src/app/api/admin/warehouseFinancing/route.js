import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import prisma from "@/app/lib/client";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "your-super-secret-key-change-it-in-env"
);

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token =
      cookieStore.get("auth_token")?.value ||
      cookieStore.get("token")?.value;

    if (!token) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in." },
        { status: 401 }
      );
    }

    const { payload } = await jwtVerify(token, JWT_SECRET);
    const roleName = (payload.roleName || payload.role || "")
      .toString()
      .trim()
      .toLowerCase();

    if (payload.type !== "employee" || roleName !== "admin") {
      return NextResponse.json(
        { error: "Access denied. Only Admin can supply warehouse stock." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const productId = Number(body.productId);
    const addedQuantity = Number(body.quantity);

    if (!productId || !Number.isInteger(productId) || productId <= 0) {
      return NextResponse.json(
        { error: "Valid productId is required." },
        { status: 400 }
      );
    }

    if (!addedQuantity || !Number.isInteger(addedQuantity) || addedQuantity <= 0) {
      return NextResponse.json(
        { error: "Quantity must be a positive integer greater than 0." },
        { status: 400 }
      );
    }

    const [product, warehouseBranch] = await Promise.all([
      prisma.product.findUnique({
        where: { id: productId },
        select: { id: true, name: true },
      }),
      prisma.branch.findFirst({
        where: {
          name: {
            contains: "warehouse",
          },
        },
        select: { id: true, name: true },
      }),
    ]);

    if (!product) {
      return NextResponse.json(
        { error: "Product not found." },
        { status: 404 }
      );
    }

    if (!warehouseBranch) {
      return NextResponse.json(
        { error: "warehouse branch not found." },
        { status: 404 }
      );
    }

    const updatedStock = await prisma.productStock.upsert({
      where: {
        productId_branchId: {
          productId: product.id,
          branchId: warehouseBranch.id,
        },
      },
      update: {
        quantity: {
          increment: addedQuantity,
        },
      },
      create: {
        productId: product.id,
        branchId: warehouseBranch.id,
        quantity: addedQuantity,
      },
      include: {
        product: {
          select: { id: true, name: true, price: true },
        },
        branch: {
          select: { id: true, name: true },
        },
      },
    });

    return NextResponse.json(
      {
        message: `Added ${addedQuantity} units of "${product.name}" to ${warehouseBranch.name}.`,
        stock: updatedStock,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error supplying warehouse stock:", error);
    return NextResponse.json(
      { error: "Internal server error while supplying warehouse stock." },
      { status: 500 }
    );
  }
}