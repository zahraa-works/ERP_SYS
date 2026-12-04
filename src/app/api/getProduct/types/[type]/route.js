import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET(request, { params }) {
  try {
    const { type } = await params;

    const types = await prisma.productType.findMany({
      where: {
        categoryId: Number(type),
      },
      select: {
        id: true,
        name: true,
      },
    });

    return NextResponse.json({ types }, { status: 200 });
  } catch (error) {
    console.error('Error fetching product types:', error);
    return NextResponse.json({ error: 'Failed to fetch product types' }, { status: 500 });
  }
}