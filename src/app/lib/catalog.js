import 'server-only';
import prisma from '@/app/lib/client';

export function getCatalogCategories() {
  return prisma.category.findMany({
    select: { id: true, name: true },
  });
}
