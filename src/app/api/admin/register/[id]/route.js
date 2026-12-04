import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import { jwtVerify } from 'jose';

export async function PUT(request, { params }) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized: No token provided' }, { status: 401 });
    }

    const jwtSecret =
      process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);

    let payload;
    try {
      ({ payload } = await jwtVerify(token, secret));
    } catch {
      return NextResponse.json({ error: 'Unauthorized: Invalid or expired token' }, { status: 401 });
    }

    if (payload?.type !== 'employee' || !payload?.id) {
      return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    }

    const adminUser = await prisma.employee.findUnique({
      where: { id: Number(payload.id) },
      select: {
        id: true,
        isActive: true,
        role: { select: { name: true } },
      },
    });

    const roleName = (adminUser?.role?.name || payload.roleName || '')
      .trim()
      .toLowerCase();

    if (!adminUser || !adminUser.isActive || roleName !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admins only' }, { status: 403 });
    }

    const { id } = await params;
    const employeeId = Number(id);

    if (!Number.isInteger(employeeId) || employeeId <= 0) {
      return NextResponse.json({ error: 'Invalid employee ID' }, { status: 400 });
    }

    const existingEmployee = await prisma.employee.findUnique({
      where: { id: employeeId },
      select: { id: true, isActive: true },
    });

    if (!existingEmployee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    const body = await request.json().catch(() => ({}));
    const nextActive =
      typeof body?.isActive === 'boolean' ? body.isActive : !existingEmployee.isActive;

    if (!nextActive && adminUser.id === employeeId) {
      return NextResponse.json(
        { error: 'You cannot freeze your own account' },
        { status: 400 }
      );
    }

    const updatedEmployee = await prisma.employee.update({
      where: { id: employeeId },
      data: { isActive: nextActive },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
      },
    });

    return NextResponse.json(
      {
        message: nextActive ? 'Employee activated' : 'Employee frozen',
        employee: updatedEmployee,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating employee status:', error);
    return NextResponse.json(
      { error: 'Failed to update employee status' },
      { status: 500 }
    );
  }
}