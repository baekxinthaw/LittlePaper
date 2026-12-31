import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';

const orderStatuses = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'SHIPPED',
  'COMPLETED',
  'CANCELLED',
];

const paymentStatuses = ['UNPAID', 'PAID'];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdmin(request))) {
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await request.json();

    if (
      body.status !== undefined &&
      !orderStatuses.includes(body.status)
    ) {
      return NextResponse.json(
        { error: 'Invalid order status.' },
        { status: 400 }
      );
    }

    if (
      body.paymentStatus !== undefined &&
      !paymentStatuses.includes(body.paymentStatus)
    ) {
      return NextResponse.json(
        { error: 'Invalid payment status.' },
        { status: 400 }
      );
    }

    if (
      body.status === undefined &&
      body.paymentStatus === undefined
    ) {
      return NextResponse.json(
        { error: 'No valid update provided.' },
        { status: 400 }
      );
    }

    const result = await db.$transaction(async (tx) => {
      const current = await tx.order.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!current) {
        throw new Error('ORDER_NOT_FOUND');
      }

      if (
        body.status !== undefined &&
        current.status === 'CANCELLED' &&
        body.status !== 'CANCELLED'
      ) {
        throw new Error('CANCELLED_ORDER');
      }

      if (
        body.status === 'PENDING' &&
        current.status !== 'PENDING'
      ) {
        throw new Error('INVALID_STATUS_CHANGE');
      }

      if (
        body.status === 'CONFIRMED' &&
        current.status === 'PENDING'
      ) {
        for (const item of current.items) {
          const updated = await tx.product.updateMany({
            where: {
              id: item.productId,
              active: true,
              stock: { gte: item.quantity },
            },
            data: {
              stock: { decrement: item.quantity },
            },
          });

          if (updated.count !== 1) {
            throw new Error('INSUFFICIENT_STOCK');
          }
        }
      }

      const updateData: {
        status?: string;
        paymentStatus?: string;
      } = {};

      if (body.status !== undefined) {
        updateData.status = body.status;
      }

      if (body.paymentStatus !== undefined) {
        updateData.paymentStatus = body.paymentStatus;
      }

      const changed = await tx.order.updateMany({
        where: {
          id,
          status: current.status,
        },
        data: updateData,
      });

      if (changed.count !== 1) {
        throw new Error('ORDER_CHANGED');
      }

      return tx.order.findUnique({
        where: { id },
      });
    });

    return NextResponse.json({
      success: true,
      order: result,
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : '';

    if (message === 'ORDER_NOT_FOUND') {
      return NextResponse.json(
        { error: 'Order not found.' },
        { status: 404 }
      );
    }

    if (message === 'INSUFFICIENT_STOCK') {
      return NextResponse.json(
        { error: 'Stock မလုံလောက်ပါ။ Order ကို Confirm မလုပ်နိုင်ပါ။' },
        { status: 409 }
      );
    }

    if (
      message === 'CANCELLED_ORDER' ||
      message === 'INVALID_STATUS_CHANGE'
    ) {
      return NextResponse.json(
        { error: 'ဒီ Order Status ကို ပြောင်းလို့မရပါ။' },
        { status: 400 }
      );
    }

    if (message === 'ORDER_CHANGED') {
      return NextResponse.json(
        { error: 'Order ကို အခြားနေရာမှ ပြောင်းထားပါသည်။ ပြန်စစ်ပါ။' },
        { status: 409 }
      );
    }

    console.error('Update order error:', error);

    return NextResponse.json(
      { error: 'Could not update order.' },
      { status: 500 }
    );
  }
}
