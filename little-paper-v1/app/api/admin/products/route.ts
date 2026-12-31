import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { isAdmin } from '@/lib/admin-auth';

export async function GET(request: NextRequest) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const products = await db.product.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json(products);
}

export async function POST(request: NextRequest) {
  if (!(await isAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();

    if (
      typeof body.name !== 'string' ||
      !body.name.trim() ||
      !Number.isSafeInteger(body.price) ||
      body.price < 0 ||
      !Number.isSafeInteger(body.stock ?? 0) ||
      (body.stock ?? 0) < 0
    ) {
      return NextResponse.json(
        { error: 'Valid name, price and stock are required' },
        { status: 400 }
      );
    }

    const product = await db.product.create({
      data: {
        name: body.name.trim(),
        category: body.category || 'Stationery',
        description: body.description || '',
        imageUrl: body.imageUrl || '',
        price: body.price,
        stock: body.stock ?? 0,
        sku: body.sku || null,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: 'Could not create product. Check SKU is unique.' },
      { status: 400 }
    );
  }
}
