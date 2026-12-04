import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET(request) {
  try {
    const categories = await prisma.category.findMany({
      include: {
        productTypes: {
          select: {
            id: true,
            name: true, 
          },
        },
        _count: {
          select: { 
            products: true, 
          },
        },
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json(
      {
        success: true,
        count: categories.length,
        categories,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error fetching categories with types:', error);
    return NextResponse.json(
      { error: 'Internal server error while fetching categories and types' },
      { status: 500 }
    );
  }
}