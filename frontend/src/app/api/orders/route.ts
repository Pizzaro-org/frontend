import { userServiceRequest } from '@/lib/userService';
import { orderServiceRequest } from '@/lib/orderService';
import { clientAuthOptions } from '@/lib/auth/client';
import { adminAuthOptions } from '@/lib/auth/admin';
import { getServerSession } from 'next-auth';

export async function POST(request: Request) {
  const body = await request.json();
  const session = await getServerSession(clientAuthOptions);
  const response = await orderServiceRequest('/api/orders', 'POST', body);
  if (!response.ok) return response;
  const result = await response.json().catch(() => null);
  if (typeof result?.id !== 'string' || !result.id) {
    return Response.json({ error: 'Invalid order service response' }, { status: 502 });
  }
  const id: string = result.id;
  if (session?.user?.id) {
    const link = await userServiceRequest('/api/user/' + encodeURIComponent(session.user.id) + '/orders/' + encodeURIComponent(id), 'PUT');
    if (!link.ok) {
      console.error('Order history link failed', { orderId: id, status: link.status });
      return Response.json({ id, historyLinked: false }, { status: 201 });
    }
  }
  return Response.json({ id }, { status: 201 });
}

export async function GET(request: Request) {
  const session = await getServerSession(adminAuthOptions);
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  return orderServiceRequest('/api/orders' + new URL(request.url).search, 'GET');
}
