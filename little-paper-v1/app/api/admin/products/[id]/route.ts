import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';

type Context = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: Context) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;
    const body = await request.json();

    const data: Record<string, unknown> = {};

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || !body.name.trim()) {
        return NextResponse.json({ error: 'Invalid name' }, { status: 400 });
      }
      data.name = body.name.trim();
    }

    if (body.price !== undefined) {
      if (!Number.isSafeInteger(body.price) || body.price < 0) {
        return NextResponse.json({ error: 'Invalid price' }, { status: 400 });
      }
      data.price = body.price;
    }

    if (body.stock !== undefined) {
      if (!Number.isSafeInteger(body.stock) || body.stock < 0) {
        return NextResponse.json({ error: 'Invalid stock' }, { status: 400 });
      }
      data.stock = body.stock;
    }

    for (const field of ['category', 'description', 'imageUrl', 'sku', 'active']) {
      if (body[field] !== undefined) {
        if (field === 'active' && typeof body[field] !== 'boolean') {
          return NextResponse.json({ error: 'Invalid active value' }, { status: 400 });
        }
        data[field] = body[field];
      }
    }

    const product = await db.product.update({
      where: { id },
      data,
    });

    return NextResponse.json(product);
  } catch {
    return NextResponse.json(
      { error: 'Product not found or update failed' },
      { status: 400 }
    );
  }
}

export async function DELETE(request: NextRequest, context: Context) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await context.params;

    const product = await db.product.findUnique({
      where: { id },
      include: { orderItems: true },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (product.orderItems.length > 0) {
      return NextResponse.json(
        { error: 'This product has order history. Deactivate it instead.' },
        { status: 409 }
      );
    }

    await db.product.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json(
      { error: 'Could not delete product' },
      { status: 400 }
    );
  }
}
