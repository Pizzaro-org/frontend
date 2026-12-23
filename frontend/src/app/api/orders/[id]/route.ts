import { orderServiceEnabled, orderServiceRequest } from '@/lib/orderService';
import { prisma } from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { adminAuthOptions } from '@/lib/auth/admin';

interface PatchBody {
  status: 'Принято' | 'Готовится' | 'Доставляется' | 'Доставлено';
}


export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (orderServiceEnabled()) {
    return orderServiceRequest('/api/orders/' + encodeURIComponent((await params).id), 'GET');
  }
  const order = await prisma.order.findUnique({
    where: { id: (await params).id },
  });

  if (!order) {
    return Response.json({ error: 'Заказ не найден' }, { status: 404 });
  }

  return Response.json(order);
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

  if (orderServiceEnabled()) {
    return orderServiceRequest('/api/orders/' + encodeURIComponent((await params).id), 'PATCH', { status: body.status });
  }

  const updatedOrder = await prisma.order.update({
    where: { id: (await params).id },
    data: { status: body.status },
  });

  return Response.json(updatedOrder);
}