import { NextResponse, type NextRequest } from 'next/server';
import { deleteSession } from '@/app/lib/auth/session';

export async function POST(request: NextRequest) {
  await deleteSession();
  return NextResponse.redirect(new URL('/', request.url), 303);
}
