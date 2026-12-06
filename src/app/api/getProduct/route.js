import { NextResponse } from 'next/server';
import { getCatalogCategories } from '@/app/lib/catalog';

export async function GET() {
  try {
    const categories = await getCatalogCategories();
    return NextResponse.json({ categories }, { status: 200 });
  } catch {
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}
