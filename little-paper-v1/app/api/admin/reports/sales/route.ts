import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const now = new Date();

    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const paidOrders = await db.order.findMany({
      where: { paymentStatus: 'PAID' },
      select: {
        subtotal: true,
        createdAt: true,
      },
    });

    const allOrders = await db.order.findMany({
      select: {
        paymentStatus: true,
      },
    });

    const totalRevenue = paidOrders.reduce(
      (sum, order) => sum + order.subtotal,
      0
    );

    const todaySales = paidOrders
      .filter(order => order.createdAt >= startOfToday)
      .reduce((sum, order) => sum + order.subtotal, 0);

    const monthlySales = paidOrders
      .filter(order => order.createdAt >= startOfMonth)
      .reduce((sum, order) => sum + order.subtotal, 0);

    return NextResponse.json({
      totalRevenue,
      totalOrders: allOrders.length,
      paidOrders: allOrders.filter(
        order => order.paymentStatus === 'PAID'
      ).length,
      unpaidOrders: allOrders.filter(
        order => order.paymentStatus !== 'PAID'
      ).length,
      todaySales,
      monthlySales,
    });
  } catch (error) {
    console.error('Sales report error:', error);

    return NextResponse.json(
      { error: 'Could not load sales report.' },
      { status: 500 }
    );
  }
}
