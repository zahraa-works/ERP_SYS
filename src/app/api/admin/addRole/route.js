import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import { jwtVerify } from 'jose';

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);
    
    if (payload.type !== 'employee' || payload.roleName !== 'Admin') {
      return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    }

    const { name, department, permissionIds } = await request.json();

    if (!name || !department) {
      return NextResponse.json({ error: 'Role name and department are required' }, { status: 400 });
    }

    const newRole = await prisma.role.create({
      data: {
        name,
        department,
        permissions: permissionIds && permissionIds.length > 0 ? {
          connect: permissionIds.map(id => ({ id: Number(id) })),
        } : undefined,
      },
      include: { permissions: true },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Role created successfully',
        role: newRole,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Error creating role:', error);
    return NextResponse.json(
      { error: 'Internal server error or invalid token' },
      { status: 500 }
    );
  }
}
