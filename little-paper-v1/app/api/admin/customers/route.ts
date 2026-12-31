import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const q = request.nextUrl.searchParams.get('q')?.trim() || '';

    const customers = await db.customer.findMany({
      where: q
        ? {
            OR: [
              { name: { contains: q, mode: 'insensitive' } },
              { phone: { contains: q } },
              { city: { contains: q, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        _count: {
          select: { orders: true },
        },
        orders: {
          select: {
            id: true,
            orderNo: true,
            subtotal: true,
            status: true,
            paymentStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json(customers);
  } catch (error) {
    console.error('Load customers error:', error);

    return NextResponse.json(
      { error: 'Could not load customers.' },
      { status: 500 }
    );
  }
}
