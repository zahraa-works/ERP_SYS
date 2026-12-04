import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import { jwtVerify } from 'jose';


export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
    }

    const secret = new TextEncoder().encode(process.env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret);
    
    if (payload.roleName!=='Admin') {
      return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    }

    const { name, description } = await request.json();

    if (!name) {
      return NextResponse.json({ error: 'Permission name is required' }, { status: 400 });
    }

    const existingPermission = await prisma.permission.findUnique({
      where: { name },
    });

    if (existingPermission) {
      return NextResponse.json({ error: `Permission '${name}' already exists` }, { status: 400 });
    }

    const permission = await prisma.permission.create({
      data: {
        name,
        description: description || null,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Permission created successfully',
        permission,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating permission:', error);
    return NextResponse.json(
      { error: 'Internal server error or invalid token' },
      { status: 500 }
    );
  }
}