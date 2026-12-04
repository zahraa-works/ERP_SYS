import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import prisma from '@/app/lib/client';

export async function GET() {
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
        { error: 'Forbidden: Customers only' },
        { status: 403 }
      );
    }

    const customerId = Number(payload.id);

    const sales = await prisma.sale.findMany({
      where: {
        userId: customerId,
      },
      orderBy: {
        createdAt: 'desc', 
      },
      include: {
        branch: {
          select: { name: true },
        },
        items: {
          include: {
            product: {
              select: { name: true },
            },
          },
        },
      },
    });

    const formattedSales = sales.map((sale) => ({
      id: sale.id,
      totalAmount: Number(sale.totalAmount),
      branchName: sale.branch.name,
      date: sale.createdAt,
      items: sale.items.map((item) => ({
        id: item.id,
        productName: item.product.name,
        quantity: item.quantity,
        unitPrice: Number(item.unitPrice),
        subtotal: Number(item.subtotal),
      })),
    }));

    return NextResponse.json({ purchases: formattedSales }, { status: 200 });

  } catch (error) {
    console.error('Error fetching customer purchases:', error);
    return NextResponse.json(
      { error: 'Failed to load purchase history' },
      { status: 500 }
    );
  }
}
