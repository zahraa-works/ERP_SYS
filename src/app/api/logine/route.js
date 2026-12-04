import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';


export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();

    let account = await prisma.employee.findUnique({
      where: { email: cleanEmail },
      include: {
        branch: true,
        role: {
          include: {
            permissions: true,
          },
        },
      },
    });

    let accountType = 'employee';

    if (!account) {
      account = await prisma.users.findUnique({
        where: { email: cleanEmail },
      });
      accountType = 'user';
    }

    if (!account) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const isPasswordValid = await bcrypt.compare(password, account.password);

    if (!isPasswordValid) {
      return NextResponse.json(
        { error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

let tokenPayload = {
  id: account.id,
  name: account.name, 
  email: account.email,
  type: accountType,
};


    let responseData = {
      message: 'Login successful.',
    };

    if (accountType === 'employee') {
      const permissionsList = account.role.permissions.map((p) => p.name);
      
      tokenPayload = {
        ...tokenPayload,
        employeeId: account.id,
        roleId: account.roleId,
        roleName: account.role.name,
        branchId: account.branchId,
        permissions: permissionsList,
      };

      responseData.employee = {
        id: account.id,
        name: account.name,
        email: account.email,
        salary: account.salary,
        branch: account.branch,
        role: account.role.name,
        permissions: permissionsList,
      };
    } else {
      responseData.user = {
        id: account.id,
        name: account.name,
        email: account.email,
      };
    }

    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secretKey = new TextEncoder().encode(jwtSecret);

    const token = await new SignJWT(tokenPayload)
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('1d')
      .sign(secretKey);

    const response = NextResponse.json(responseData, { status: 200 });

    response.cookies.set({
      name: 'token',
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    return response;

  } catch (error) {
    return NextResponse.json(
      { error: 'An error occurred during login.', details: error.message },
      { status: 500 }
    );
  }
}