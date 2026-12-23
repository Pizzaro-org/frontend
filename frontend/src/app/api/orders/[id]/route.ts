import { orderServiceRequest } from '@/lib/orderService';
import { getServerSession } from 'next-auth';
import { adminAuthOptions } from '@/lib/auth/admin';

interface PatchBody {
  status: 'Принято' | 'Готовится' | 'Доставляется' | 'Доставлено';
}


export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  return orderServiceRequest('/api/orders/' + encodeURIComponent((await params).id), 'GET');
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await getServerSession(adminAuthOptions);

  if (!session?.user?.id) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as PatchBody;

  // Защита от пустого/неверного статуса
  if (!body.status) {
    return Response.json({ error: 'Status is required' }, { status: 400 });
  }

  return orderServiceRequest('/api/orders/' + encodeURIComponent((await params).id), 'PATCH', { status: body.status });
}