import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET(request, { params }) {
  try {
    const { product } = await params;

    const products = await prisma.product.findMany({
      where: {
        typeId: Number(product),
      },
      include: {
        stocks: {
          select: {
            quantity: true,
          },
        },
        attributes: {
          include: {
            attribute: true,
          },
        },
      },
    });

    const formattedProducts = products.map((prod) => {
      const totalQuantity = prod.stocks.reduce((sum, item) => sum + item.quantity, 0);

      return {
        id: prod.id,
        name: prod.name,
        quantity: totalQuantity,
        price: prod.price ? Number(prod.price) : 0,
        attributes: prod.attributes.map((attr) => ({
          name: attr.attribute.name,
          value: attr.value,
        })),
      };
    });

    return NextResponse.json({ products: formattedProducts }, { status: 200 });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}