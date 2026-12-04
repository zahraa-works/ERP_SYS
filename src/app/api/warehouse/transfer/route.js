import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import prisma from '@/app/lib/client';

export async function GET() {
  try {
    const warehouseBranch = await prisma.branch.findFirst({
      where: {
        name: { equals: 'warehouse' },
      },
    });

    if (!warehouseBranch) {
      return NextResponse.json(
        { error: 'warehouse (main warehouse) was not found in branches.' },
        { status: 404 }
      );
    }

    const warehouseStocks = await prisma.productStock.findMany({
      where: {
        branchId: warehouseBranch.id,
        quantity: { gt: 0 },
      },
      include: {
        product: {
          select: { id: true, name: true, price: true },
        },
      },
    });

    const targetBranches = await prisma.branch.findMany({
      where: {
        id: { not: warehouseBranch.id },
      },
      select: { id: true, name: true, location: true },
    });

    const formattedProducts = warehouseStocks.map((st) => ({
      productId: st.product.id,
      name: st.product.name,
      price: Number(st.product.price),
      availableQuantity: st.quantity,
    }));

    return NextResponse.json(
      {
        products: formattedProducts,
        branches: targetBranches,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error loading warehouse data:', error);
    return NextResponse.json(
      { error: 'Failed to load warehouse and branch data.' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Please sign in first.' },
        { status: 401 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    if (payload.type !== 'employee') {
      return NextResponse.json(
        { error: 'Forbidden: This action is restricted to employees only.' },
        { status: 403 }
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { id: Number(payload.id) },
      include: {
        role: true,
        branch: true,
      },
    });

    if (!employee) {
      return NextResponse.json({ error: 'Employee account not found.' }, { status: 404 });
    }

    const isManager = employee.role.name.toLowerCase() === 'manager';
    const isMainWarehouse = employee.branch.name.toLowerCase() === 'warehouse';

    if (!isManager || !isMainWarehouse) {
      return NextResponse.json(
        { error: 'Forbidden: This permission is restricted to the warehouse manager (manager - main warehouse) only.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { productId, targetBranchId, quantity } = body;

    if (!productId || !targetBranchId || !quantity || Number(quantity) <= 0) {
      return NextResponse.json(
        { error: 'Please select a product, target branch, and a valid quantity greater than zero.' },
        { status: 400 }
      );
    }

    const numProductId = Number(productId);
    const numTargetBranchId = Number(targetBranchId);
    const numQuantity = Number(quantity);
    const warehouseBranchId = employee.branchId;

    if (numTargetBranchId === warehouseBranchId) {
      return NextResponse.json(
        { error: 'Cannot transfer stock from the warehouse to itself.' },
        { status: 400 }
      );
    }

    const targetBranch = await prisma.branch.findUnique({
      where: { id: numTargetBranchId },
    });

    if (!targetBranch) {
      return NextResponse.json({ error: 'Target branch not found.' }, { status: 404 });
    }

    const warehouseStock = await prisma.productStock.findUnique({
      where: {
        productId_branchId: {
          productId: numProductId,
          branchId: warehouseBranchId,
        },
      },
    });

    if (!warehouseStock || warehouseStock.quantity < numQuantity) {
      return NextResponse.json(
        {
          error: `Insufficient stock in warehouse. Currently available: ${warehouseStock ? warehouseStock.quantity : 0}`,
        },
        { status: 400 }
      );
    }

    const transferResult = await prisma.$transaction(async (tx) => {
      const updatedWarehouseStock = await tx.productStock.update({
        where: {
          productId_branchId: {
            productId: numProductId,
            branchId: warehouseBranchId,
          },
        },
        data: {
          quantity: {
            decrement: numQuantity,
          },
        },
      });

      const updatedTargetStock = await tx.productStock.upsert({
        where: {
          productId_branchId: {
            productId: numProductId,
            branchId: numTargetBranchId,
          },
        },
        update: {
          quantity: {
            increment: numQuantity,
          },
        },
        create: {
          productId: numProductId,
          branchId: numTargetBranchId,
          quantity: numQuantity,
        },
      });

      return { updatedWarehouseStock, updatedTargetStock };
    });

    return NextResponse.json(
      {
        success: true,
        message: `Transferred ${numQuantity} units successfully to ${targetBranch.name}.`,
        warehouseRemaining: transferResult.updatedWarehouseStock.quantity,
        branchNewQuantity: transferResult.updatedTargetStock.quantity,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Warehouse Transfer Error:', error);
    return NextResponse.json(
      { error: 'Server error occurred during stock transfer.' },
      { status: 500 }
    );
  }
}