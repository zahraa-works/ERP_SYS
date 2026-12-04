import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const productId = Number(id);

    if (isNaN(productId)) {
      return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: {
        category: { select: { name: true } },
        type: { select: { name: true } },
        attributes: {
          include: {
            attribute: { select: { name: true } },
          },
        },
        stocks: {
          include: {
            branch: { select: { id: true, name: true, location: true } },
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    const totalQuantity = product.stocks.reduce((sum, item) => sum + item.quantity, 0);

    const formattedProduct = {
      id: product.id,
      name: product.name,
      price: Number(product.price),
      categoryName: product.category?.name || '',
      typeName: product.type?.name || '',
      totalQuantity,
      attributes: product.attributes.map((attr) => ({
        name: attr.attribute.name,
        value: attr.value,
      })),
      stocks: product.stocks.map((st) => ({
        branchId: st.branch.id,
        branchName: st.branch.name,
        location: st.branch.location,
        quantity: st.quantity,
      })),
    };

    return NextResponse.json({ product: formattedProduct }, { status: 200 });

  } catch (error) {
    console.error('Error fetching product details:', error);
    return NextResponse.json(
      { error: 'Failed to load product details' },
      { status: 500 }
    );
  }
}
