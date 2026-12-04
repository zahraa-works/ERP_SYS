import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      select: { id: true, name: true },
    });
    return NextResponse.json({ categories }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}