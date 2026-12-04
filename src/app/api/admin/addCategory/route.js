import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';


export async function POST(request) {
  try {
    const body = await request.json();
    const { name } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { error: 'Category name is required.' },
        { status: 400 }
      );
    }

    const cleanName = name.trim();

    const existingCategory = await prisma.category.findUnique({
      where: { name: cleanName },
    });

    if (existingCategory) {
      return NextResponse.json(
        { error: 'This category already exists.' },
        { status: 400 }
      );
    }

    const newCategory = await prisma.category.create({
      data: {
        name: cleanName,
      },
    });

    return NextResponse.json(
      {
        message: 'Category created successfully.',
        category: newCategory,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json(
      { error: 'An error occurred while creating the category.' },
      { status: 500 }
    );
  }
}