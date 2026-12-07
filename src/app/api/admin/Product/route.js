import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import prisma from '@/app/lib/client';
export const dynamic='force-dynamic';

export async function POST(request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: Please login first' },
        { status: 401 }
      );
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    if (payload.type !== 'employee') {
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can add products' },
        { status: 403 }
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { id: Number(payload.id) },
      include: { role: true },
    });

    if (!employee || employee.role.name !== 'Admin') {
      return NextResponse.json(
        { error: 'Forbidden: Only Admin can add products to the warehouse' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { name, price, categoryName, typeName, quantity } = body;

    if (!name || !categoryName || price === undefined || price === '') {
      return NextResponse.json(
        { error: 'Product name, category, and price are required' },
        { status: 400 }
      );
    }

    const numericPrice = Number(price);
    const addQuantity = quantity ? Number(quantity) : 0;

    if (isNaN(numericPrice) || numericPrice < 0 || isNaN(addQuantity) || addQuantity < 0) {
      return NextResponse.json(
        { error: 'Price and quantity must be valid positive numbers' },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({
      where: { name: categoryName },
    });

    if (!category) {
      return NextResponse.json(
        { error: `Category '${categoryName}' not found` },
        { status: 404 }
      );
    }

    let typeId = null;
    if (typeName) {
      const productType = await prisma.productType.findFirst({
        where: {
          name: typeName,
          categoryId: category.id,
        },
      });

      if (!productType) {
        return NextResponse.json(
          { error: `Product type '${typeName}' not found in this category` },
          { status: 404 }
        );
      }
      typeId = productType.id;
    }

    const mainWarehouse = await prisma.branch.findFirst({
      where: { name: 'warehouse' },
    });

    if (!mainWarehouse) {
      return NextResponse.json(
        { error: "warehouse ('main warehouse') does not exist in branches. Please create it first." },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      let product = await tx.product.findFirst({
        where: {
          name: name.trim(),
          categoryId: category.id,
        },
      });

      if (!product) {
        product = await tx.product.create({
          data: {
            name: name.trim(),
            price: numericPrice,
            categoryId: category.id,
            typeId: typeId,
          },
        });
      } else {
        product = await tx.product.update({
          where: { id: product.id },
          data: { price: numericPrice },
        });
      }

      const warehouseStock = await tx.productStock.upsert({
        where: {
          productId_branchId: {
            productId: product.id,
            branchId: mainWarehouse.id,
          },
        },
        update: {
          quantity: {
            increment: addQuantity,
          },
        },
        create: {
          productId: product.id,
          branchId: mainWarehouse.id,
          quantity: addQuantity,
        },
      });

      return { product, warehouseStock };
    });

    return NextResponse.json(
      {
        success: true,
        message: `Product '${result.product.name}' added to main warehouse successfully`,
        product: {
          ...result.product,
          price: Number(result.product.price),
        },
        warehouseStock: result.warehouseStock,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error adding product to warehouse:', error);
    return NextResponse.json(
      { error: 'Internal server error while adding product' },
      { status: 500 }
    );
  }
}
