import { getServerSession } from 'next-auth';
import { clientAuthOptions } from '@/lib/auth/client';
import { userServiceRequest } from '@/lib/userService';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

async function authorize(id: number) {
  if (!Number.isInteger(id) || id <= 0) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });
  const session = await getServerSession(clientAuthOptions);
  if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  if (Number(session.user.id) !== id) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  return null;
}

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const id = Number((await params).id);
  const error = await authorize(id);
  return error ?? userServiceRequest('/api/user/' + id, 'GET');
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const id = Number((await params).id);
  const error = await authorize(id);
  if (error) return error;
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) return NextResponse.json({ error: 'Invalid body' }, { status: 400 });
  return userServiceRequest('/api/user/' + id, 'PATCH', body);
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const id = Number((await params).id);
  const error = await authorize(id);
  return error ?? userServiceRequest('/api/user/' + id, 'DELETE');
}
