import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;

  if (!token) {
    if (pathname === '/login' || pathname === '/') {
      return NextResponse.next();
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secretKey = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secretKey);

    const accountType = payload.type;     // 'user' أو 'employee'
    const roleName = payload.roleName; 

    if (accountType === 'employee' && roleName === 'Admin') {
      if (!pathname.startsWith('/AdminPage')) {
        return NextResponse.redirect(new URL('/AdminPage', request.url));
      }
      return NextResponse.next();
    }

//  Prevent anyone whose role is not 'Admin' from accessing '/AdminPage'
    if (pathname.startsWith('/AdminPage')) {
      return NextResponse.redirect(new URL('/', request.url));
    }

//  Protecting the shopping cart and purchases: permitted exclusively for customers (type === 'user')

    if ((pathname.startsWith('/cart') || pathname.startsWith('/purchases')) && accountType !== 'user') {
      return NextResponse.redirect(new URL('/', request.url));
    }

//  Protecting employee and cashier pages

    if (pathname.startsWith('/employee') && accountType !== 'employee') {
      return NextResponse.redirect(new URL('/', request.url));
    }


// If the user is logged in and attempts to access the /login page, redirect them to the home page. 
  if (pathname === '/login') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return NextResponse.next();

  } catch (error) {
// In case the token has expired or is invalid

    const response = NextResponse.redirect(new URL('/login', request.url));
    response.cookies.delete('token');
    return response;
  }
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/AdminPage/:path*',
    '/cart/:path*',
    '/purchases/:path*',
    '/employee/:path*',
  ],
};
