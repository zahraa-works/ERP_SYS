import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import prisma from '@/app/lib/client';

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Please login first' },
        { status: 401 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    if (payload.type !== 'user') {
      return NextResponse.json(
        { error: 'Forbidden: Only registered customers can place online orders' },
        { status: 403 }
      );
    }

    const customerId = Number(payload.id);

    const body = await request.json();
    const { productId, branchId, quantity } = body;

    if (!productId || !branchId || !quantity || Number(quantity) <= 0) {
      return NextResponse.json(
        { error: 'Product, branch, and valid quantity are required' },
        { status: 400 }
      );
    }

    const numProductId = Number(productId);
    const numBranchId = Number(branchId);
    const numQuantity = Number(quantity);

    const product = await prisma.product.findUnique({
      where: { id: numProductId },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const stockRecord = await prisma.productStock.findUnique({
      where: {
        productId_branchId: {
          productId: numProductId,
          branchId: numBranchId,
        },
      },
    });

    if (!stockRecord || stockRecord.quantity < numQuantity) {
      return NextResponse.json(
        { error: 'Insufficient stock available in the selected branch' },
        { status: 400 }
      );
    }

    const unitPrice = Number(product.price);
    const totalAmount = unitPrice * numQuantity;

    const completedSale = await prisma.$transaction(async (tx) => {
      const sale = await tx.sale.create({
        data: {
          totalAmount: totalAmount,
          paidAmount: totalAmount,
          change: 0,
          branch: {
            connect: { id: numBranchId },
          },
          user: {
            connect: { id: customerId }, 
          },
          items: {
            create: {
              product: {
                connect: { id: numProductId }, 
              },
              quantity: numQuantity,
              unitPrice: unitPrice,
              subtotal: totalAmount,
            },
          },
        },
        include: {
          items: true,
        },
      });

      await tx.productStock.update({
        where: {
          productId_branchId: {
            productId: numProductId,
            branchId: numBranchId,
          },
        },
        data: {
          quantity: {
            decrement: numQuantity,
          },
        },
      });

      return sale;
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Order placed successfully',
        saleId: completedSale.id,
        totalAmount: Number(completedSale.totalAmount),
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error processing customer order:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing order' },
      { status: 500 }
    );
  }
}
