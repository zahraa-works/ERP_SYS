import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET() {
  try {
    const totalSalesCount = await prisma.sale.count();

    const totalRevenueResult = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
    });
    const totalRevenue = totalRevenueResult._sum.totalAmount || 0;

    const lowStockCount = await prisma.productStock.count({
      where: { quantity: { lt: 5 } },
    });

    const employeesCount = await prisma.employee.count();

    const recentSales = await prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        branch: { select: { name: true } },
        employee: { select: { name: true } },
        user: { select: { name: true } },
        items: { select: { quantity: true } },
      },
    });

    const salesData = await prisma.sale.findMany({
      select: {
        createdAt: true,
        totalAmount: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    const salesByDate = {};
    salesData.forEach((sale) => {
      const dateStr = new Date(sale.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      if (!salesByDate[dateStr]) {
        salesByDate[dateStr] = 0;
      }
      salesByDate[dateStr] += Number(sale.totalAmount);
    });

    const chartData = Object.keys(salesByDate).map((date) => ({
      date,
      revenue: salesByDate[date],
    }));

    return NextResponse.json(
      {
        stats: {
          totalSalesCount,
          totalRevenue: Number(totalRevenue),
          lowStockCount,
          employeesCount,
        },
        recentSales: recentSales.map((sale) => {
          const totalItemsQuantity = (sale.items || []).reduce(
            (sum, item) => sum + Number(item.quantity || 0),
            0
          );

          return {
            id: `#INV-${sale.id}`,
            branch: sale.branch?.name || 'Unknown Branch',
            cashier:
              sale.employee?.name ||
              (sale.user?.name ? `Customer: ${sale.user.name}` : 'Online Order'),
            itemsCount: totalItemsQuantity,
            totalAmount: Number(sale.totalAmount),
            createdAt: sale.createdAt,
          };
        }),
        chartData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    return NextResponse.json(
      { error: 'Failed to fetch dashboard statistics.' },
      { status: 500 }
    );
  }
}