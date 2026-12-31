import { jwtVerify } from 'jose';
import { NextRequest } from 'next/server';

export async function isAdmin(request: NextRequest) {
  const token = request.cookies.get('lp_admin_session')?.value;
  const secret = process.env.SESSION_SECRET;

  if (!token || !secret) return false;

  try {
    const { payload } = await jwtVerify(
      token,
      new TextEncoder().encode(secret)
    );

    return payload.role === 'admin';
  } catch {
    return false;
  }
}
