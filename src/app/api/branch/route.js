import { NextResponse } from 'next/server';
import prisma from '@/app/lib/client';

export async function GET() {
  try {
    const branches = await prisma.branch.findMany({
      select: {
        id: true,
        name: true,
      },
    });

    const roles = await prisma.role.findMany({
      select: {
        id: true,
        name: true, 
      },
    });

    return NextResponse.json(
      {
        branches: branches || [],
        roles: roles || [], 
      },
      { status: 200 }
    );

  } catch (error) {
    console.error('Error fetching metadata:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch metadata',
        details: error.message 
      },
      { status: 500 }
    );
  }
}
