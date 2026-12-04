import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import bcrypt from 'bcryptjs';
import { jwtVerify } from 'jose';

async function verifyAdmin(request) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return { ok: false, status: 401, error: 'Unauthorized: No token provided' };
    }

    const jwtSecret =
      process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);

    let payload;
    try {
      ({ payload } = await jwtVerify(token, secret));
    } catch {
      return { ok: false, status: 401, error: 'Unauthorized: Invalid or expired token' };
    }

    if (payload?.type !== 'employee' || !payload?.id) {
      return { ok: false, status: 403, error: 'Forbidden: Admins only' };
    }

    const employee = await prisma.employee.findUnique({
      where: { id: Number(payload.id) },
      select: {
        id: true,
        isActive: true,
        role: { select: { name: true } },
      },
    });

    if (!employee || !employee.isActive) {
      return { ok: false, status: 403, error: 'Forbidden: Account inactive or not found' };
    }

    const roleName = (employee.role?.name || payload.roleName || '')
      .trim()
      .toLowerCase();

    if (roleName !== 'admin') {
      return { ok: false, status: 403, error: 'Forbidden: Admins only' };
    }

    return { ok: true, employee };
  } catch {
    return { ok: false, status: 500, error: 'Authentication verification failed' };
  }
}

export async function GET(request) {
  try {
    const auth = await verifyAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const [branches, roles, rawEmployees] = await Promise.all([
      prisma.branch.findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }),
      prisma.role.findMany({
        select: { id: true, name: true },
        orderBy: { name: 'asc' },
      }),
      prisma.employee.findMany({
        orderBy: { id: 'asc' },
        select: {
          id: true,
          name: true,
          email: true,
          salary: true,
          isActive: true,
          createdAt: true,
          branch: { select: { name: true } },
          role: { select: { name: true } },
        },
      }),
    ]);

    const employees = rawEmployees.map((emp) => ({
      ...emp,
      salary: Number(emp.salary),
      branch: emp.branch?.name || '',
      role: emp.role?.name || '',
    }));

    return NextResponse.json(
      {
        employees,
        branches,
        roles,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await verifyAdmin(request);
    if (!auth.ok) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const email =
      typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const branchName =
      typeof body?.branchName === 'string' ? body.branchName.trim() : '';
    const roleName =
      typeof body?.roleName === 'string' ? body.roleName.trim() : '';
    const parsedSalary = Number(body?.salary);

    if (
      !name ||
      !email ||
      !password ||
      !branchName ||
      !roleName ||
      body?.salary === undefined ||
      body?.salary === null ||
      body?.salary === '' ||
      Number.isNaN(parsedSalary) ||
      parsedSalary < 0
    ) {
      return NextResponse.json(
        {
          error:
            'All fields are required and must be valid (name, email, password, salary, branchName, roleName)',
        },
        { status: 400 }
      );
    }

    const existingEmployee = await prisma.employee.findUnique({
      where: { email },
    });

    if (existingEmployee) {
      return NextResponse.json(
        { error: 'Email is already in use' },
        { status: 400 }
      );
    }

    const allBranches = await prisma.branch.findMany({
      select: { id: true, name: true },
    });
    const branchRecord = allBranches.find(
      (b) => b.name.trim().toLowerCase() === branchName.toLowerCase()
    );

    const allRoles = await prisma.role.findMany({
      select: { id: true, name: true },
    });
    const roleRecord = allRoles.find(
      (r) => r.name.trim().toLowerCase() === roleName.toLowerCase()
    );

    if (!branchRecord || !roleRecord) {
      return NextResponse.json(
        { error: 'Selected branch or role does not exist in the database' },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newEmployee = await prisma.employee.create({
      data: {
        name,
        email,
        password: hashedPassword,
        salary: parsedSalary,
        branch: {
          connect: { id: branchRecord.id },
        },
        role: {
          connect: { id: roleRecord.id },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        salary: true,
        isActive: true,
        branch: { select: { name: true } },
        role: { select: { name: true } },
        createdAt: true,
      },
    });

    return NextResponse.json(
      {
        message: 'Employee registered successfully',
        employee: {
          ...newEmployee,
          salary: Number(newEmployee.salary),
          branch: newEmployee.branch.name,
          role: newEmployee.role.name,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json(
      { error: 'Server error occurred during registration' },
      { status: 500 }
    );
  }
}