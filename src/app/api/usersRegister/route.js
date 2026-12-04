import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { SignJWT } from 'jose';
// ملاحظة: إذا كان ملف lib/prisma.js يستخدم export default فاستخدم السطر التالي:
import prisma from '@/app/lib/client';
// أما إذا كان يستخدم export const prisma فاستبدل السطر أعلاه بـ: import { prisma } from '@/lib/prisma';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'your-super-secret-key-change-it-in-env'
);

export async function POST(request) {
  try {
    const body = await request.json();
    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;

    // 1. التحقق من البيانات الأساسية
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters long.' },
        { status: 400 }
      );
    }

    // 2. التحقق من عدم وجود البريد الإلكتروني مسبقاً في جدول users
    const existingUser = await prisma.users.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: 'This email is already registered.' },
        { status: 409 }
      );
    }

    // 3. تشفير كلمة المرور
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. إنشاء الحساب الجديد في قاعدة البيانات
    const newUser = await prisma.users.create({
      data: {
        name,
        email,
        password: hashedPassword,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    // 5. إنشاء توكن الجلسة (JWT) لتسجيل الدخول التلقائي
    const token = await newUserToken(newUser);

    // 6. إرجاع الرد مع حفظ الكوكيز بشكل آمن
    const response = NextResponse.json(
      {
        message: 'Account created successfully',
        user: newUser,
      },
      { status: 201 }
    );

    response.cookies.set('auth_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // صالحة لمدة 7 أيام
      path: '/',
    });

    return response;

  } catch (error) {
    console.error('Error during registration and auto-login:', error);
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    );
  }
}

// دالة مساعدة لتوليد التوكن
async function newUserToken(user) {
  return await new SignJWT({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: 'customer', // لتمييز الزبون عن الموظفين (Employee) لاحقاً
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(JWT_SECRET);
}
