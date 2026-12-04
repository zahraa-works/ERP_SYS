import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request) {
  try {
    const body = await request.json();
    const { items, paidAmount, userId, branchId, employeeId } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'Cart is empty. Products must be added to the invoice.' }, { status: 400 });
    }

    if (!branchId || !employeeId || paidAmount === undefined) {
      return NextResponse.json({ error: 'Missing branch, employee, or paid amount data.' }, { status: 400 });
    }

    let totalAmount = 0;
    const processedItems = [];

    for (const item of items) {
      const { productId, quantity, unitPrice } = item;

      if (!productId || !quantity || !unitPrice) {
        return NextResponse.json({ error: 'Incomplete data for one of the products.' }, { status: 400 });
      }

      const stockRecord = await prisma.productStock.findUnique({
        where: {
          productId_branchId: {
            productId: Number(productId),
            branchId: Number(branchId),
          },
        },
      });

      if (!stockRecord || stockRecord.quantity < quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for product ID: ${productId}` },
          { status: 400 }
        );
      }

      const subtotal = Number(quantity) * Number(unitPrice);
      totalAmount += subtotal;

      processedItems.push({
        productId: Number(productId),
        quantity: Number(quantity),
        unitPrice: Number(unitPrice),
        subtotal: subtotal,
      });
    }

    if (Number(paidAmount) < totalAmount) {
      return NextResponse.json({ error: 'Paid amount is less than the total invoice amount.' }, { status: 400 });
    }

    const change = Number(paidAmount) - totalAmount;

    // 3. Execute transaction using Prisma to ensure data consistency
    const newSale = await prisma.$transaction(async (tx) => {
      // A. Create main sale record and items
      const sale = await tx.sale.create({
        data: {
          totalAmount,
          paidAmount: Number(paidAmount),
          change,
          branchId: Number(branchId),
          employeeId: Number(employeeId),
          userId: userId ? Number(userId) : null,
          items: {
            create: processedItems.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.subtotal,
            })),
          },
        },
        include: {
          items: true,
        },
      });

      for (const item of processedItems) {
        await tx.productStock.update({
          where: {
            productId_branchId: {
              productId: item.productId,
              branchId: Number(branchId),
            },
          },
          data: {
            quantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return sale;
    });

    return NextResponse.json(
      {
        message: 'Sale completed successfully and stock updated.',
        sale: newSale,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'An error occurred while processing the sale.', details: error.message },
      { status: 500 }
    );
  }
}