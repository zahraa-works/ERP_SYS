import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import { jwtVerify } from 'jose';

export async function POST(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized: No token provided' },
        { status: 401 }
      );
    }

    let payload;
    try {
      const jwtSecret =
        process.env.JWT_SECRET || 'your-default-secret-key-change-it';
      const secret = new TextEncoder().encode(jwtSecret);
      const verified = await jwtVerify(token, secret);
      payload = verified.payload;
    } catch {
      return NextResponse.json(
        { error: 'Unauthorized: Invalid or expired token' },
        { status: 401 }
      );
    }

    // 3. التحقق من نوع الحساب وصلاحية Admin من قاعدة البيانات أولاً
    if (payload?.type !== 'employee' || !payload?.email) {
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can add branches' },
        { status: 403 }
      );
    }

    const employee = await prisma.employee.findUnique({
      where: { email: String(payload.email).trim().toLowerCase() },
      include: { role: true },
    });

    const roleName = (employee?.role?.name || '').trim().toLowerCase();

    if (!employee || roleName !== 'admin') {
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can add branches' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const location =
      typeof body?.location === 'string' ? body.location.trim() : '';

    if (!name) {
      return NextResponse.json(
        { error: 'Branch name is required' },
        { status: 400 }
      );
    }

    const existingBranch = await prisma.branch.findUnique({
      where: { name },
    });

    if (existingBranch) {
      return NextResponse.json(
        { error: 'Branch already exists' },
        { status: 400 }
      );
    }

    const newBranch = await prisma.branch.create({
      data: {
        name,
        location: location || null,
      },
    });

    return NextResponse.json(
      {
        message: 'Branch added successfully',
        branch: newBranch,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating branch:', error);
    return NextResponse.json(
      { error: 'Internal server error while creating branch' },
      { status: 500 }
    );
  }
}