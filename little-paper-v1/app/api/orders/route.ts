import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const {
      name,
      phone,
      city,
      address,
      delivery,
      payment,
      note,
      items,
    } = body;

    if (
      !name?.trim() ||
      !phone?.trim() ||
      !city ||
      !delivery ||
      !payment ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return NextResponse.json(
        { error: 'Please complete the order details.' },
        { status: 400 }
      );
    }

    const quantities = items.map((item) => ({
      id: String(item.id),
      quantity: Number(item.quantity),
    }));

    if (
      quantities.some(
        (item) =>
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      )
    ) {
      return NextResponse.json(
        { error: 'Invalid product quantity.' },
        { status: 400 }
      );
    }

    const products = await db.product.findMany({
      where: {
        id: { in: quantities.map((item) => item.id) },
        active: true,
      },
    });

    if (products.length !== quantities.length) {
      return NextResponse.json(
        { error: 'Some products are unavailable.' },
        { status: 400 }
      );
    }

    for (const item of quantities) {
      const product = products.find((p) => p.id === item.id);

      if (!product || product.stock < item.quantity) {
        return NextResponse.json(
          { error: 'Insufficient stock for a product.' },
          { status: 400 }
        );
      }
    }

    const subtotal = quantities.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.id)!;
      return sum + product.price * item.quantity;
    }, 0);

    const order = await db.$transaction(async (tx) => {
      const customer = await tx.customer.create({
        data: {
          name: name.trim(),
          phone: phone.trim(),
          city,
          address: address || '',
        },
      });

      return tx.order.create({
        data: {
          orderNo: `LP-${Date.now()}`,
          customerId: customer.id,
          paymentMethod: payment,
          deliveryMethod: delivery,
          note: note || '',
          subtotal,
          status: 'PENDING',
          paymentStatus: 'UNPAID',
          items: {
            create: quantities.map((item) => {
              const product = products.find(
                (p) => p.id === item.id
              )!;

              return {
                productId: product.id,
                productName: product.name,
                unitPrice: product.price,
                quantity: item.quantity,
                lineTotal: product.price * item.quantity,
              };
            }),
          },
        },
        select: {
          id: true,
          orderNo: true,
          subtotal: true,
          status: true,
        },
      });
    });

    return NextResponse.json(
      { success: true, order },
      { status: 201 }
    );
  } catch (error) {
    console.error('Order creation error:', error);

    return NextResponse.json(
      { error: 'Could not create order.' },
      { status: 500 }
    );
  }
}
