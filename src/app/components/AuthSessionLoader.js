import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import prisma from '@/app/lib/client';
import { AuthProvider } from '../context/AuthContext';

async function getUserFromServer() {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) return null;

  try {
    const jwtSecret = process.env.JWT_SECRET || 'your-default-secret-key-change-it';
    const secret = new TextEncoder().encode(jwtSecret);
    const { payload } = await jwtVerify(token, secret);

    if (payload?.type === 'employee' && payload?.id) {
      const employee = await prisma.employee.findUnique({
        where: { id: Number(payload.id) },
        select: {
          id: true,
          name: true,
          email: true,
          branchId: true,
          roleId: true,
          role: { select: { id: true, name: true, department: true } },
          branch: { select: { id: true, name: true } },
        },
      });

      if (employee) {
        return {
          ...payload,
          id: employee.id,
          name: employee.name,
          email: employee.email,
          type: 'employee',
          roleId: employee.roleId,
          roleName: employee.role?.name || payload.roleName || '',
          role: employee.role,
          branchId: employee.branchId,
          branchName: employee.branch?.name || payload.branchName || '',
          branch: employee.branch,
        };
      }
    }

    return payload;
  } catch {
    return null;
  }
}

export default async function AuthSessionLoader({ children }) {
  const user = await getUserFromServer();
  return <AuthProvider initialUser={user}>{children}</AuthProvider>;
}