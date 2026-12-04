import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get('categoryId');

    const whereCondition = categoryId ? { categoryId: Number(categoryId) } : {};

    const productTypes = await prisma.productType.findMany({
      where: whereCondition,
      include: {
        category: {
          select: { name: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    return NextResponse.json({ productTypes }, { status: 200 });
  } catch (error) {
    console.error('Error fetching product types:', error);
    return NextResponse.json(
      { error: 'Failed to fetch product types.' },
      { status: 500 }
    );
  }
}