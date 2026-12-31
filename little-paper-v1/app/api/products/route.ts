import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET() {
  try {
    const products = await db.product.findMany({
      where: { active: true },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        category: true,
        description: true,
        imageUrl: true,
        price: true,
        stock: true,
      },
    });

    return NextResponse.json(products);
  } catch {
    return NextResponse.json(
      { error: 'Could not load products' },
      { status: 500 }
    );
  }
}
