import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, categoryId } = body;

    if (!name || !name.trim() || !categoryId) {
      return NextResponse.json(
        { error: 'Product type name and categoryId are required.' },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const parsedCategoryId = Number(categoryId);

    if (isNaN(parsedCategoryId)) {
      return NextResponse.json(
        { error: 'Invalid category ID format.' },
        { status: 400 }
      );
    }

    const existingCategory = await prisma.category.findUnique({
      where: { id: parsedCategoryId },
    });

    if (!existingCategory) {
      return NextResponse.json(
        { error: 'The selected category does not exist.' },
        { status: 404 }
      );
    }

    const existingProductType = await prisma.productType.findFirst({
      where: {
        name: cleanName,
        categoryId: parsedCategoryId,
      },
    });

    if (existingProductType) {
      return NextResponse.json(
        { error: 'This product type already exists in this category.' },
        { status: 400 }
      );
    }

    const newProductType = await prisma.productType.create({
      data: {
        name: cleanName,
        categoryId: parsedCategoryId,
      },
      include: {
        category: {
          select: { name: true },
        },
      },
    });

    return NextResponse.json(
      {
        message: 'Product type created successfully.',
        productType: {
          id: newProductType.id,
          name: newProductType.name,
          categoryName: newProductType.category.name,
        },
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating product type:', error);
    return NextResponse.json(
      { error: 'An error occurred while creating the product type.' },
      { status: 500 }
    );
  }
}