import { userServiceEnabled, userServiceRequest } from '@/lib/userService';
import { orderServiceEnabled, orderServiceRequest } from '@/lib/orderService';
import { prisma } from '@/lib/prisma';
import { clientAuthOptions } from '@/lib/auth/client';
import { generateOrderId } from '@/utils';
import { getServerSession } from 'next-auth';
import type { UserProfileData } from '@/types/profile';

export async function POST(request: Request) {
  const body = await request.json();
  const session = await getServerSession(clientAuthOptions);

  let id: string;
  if (orderServiceEnabled()) {
    const response = await orderServiceRequest('/api/orders', 'POST', body);
    if (!response.ok) return response;
    let result: { id?: unknown };
    try {
      result = await response.json();
    } catch {
      return Response.json({ error: 'Invalid order service response' }, { status: 502 });
    }
    if (typeof result.id !== 'string' || !result.id) {
      return Response.json({ error: 'Invalid order service response' }, { status: 502 });
    }
    id = result.id;
  } else {
    id = generateOrderId();
    await prisma.order.create({
      data: {
        id,
        customerName: body.customerName,
        phone: body.phone,
        address: body.address,
        deliveryTime: body.deliveryTime,
        paymentMethod: body.paymentMethod,
        items: body.items,
        total: body.total,
        status: 'Принято',
        createdAt: new Date(),
      },
    });
  }

  if (session?.user?.id) {
    const userId = Number(session.user.id);

    if (userServiceEnabled()) {
      const link = await userServiceRequest('/api/user/' + userId + '/orders/' + encodeURIComponent(id), 'PUT');
      // The order already exists. A profile outage must not trigger another checkout.
      if (!link.ok) {
        console.error('Order history link failed', { orderId: id, status: link.status });
        return Response.json({ id, historyLinked: false }, { status: 201 });
      }
      return Response.json({ id }, { status: 201 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { data: true },
    });

    if (user) {
      const currentData = user.data as UserProfileData;

      await prisma.user.update({
        where: { id: userId },
        data: {
          data: {
            ...currentData,
            orders: [...(currentData.orders ?? []), id],
          },
        },
      });
    }
  }

  return Response.json({ id }, { status: 201 });
}


export async function GET(request: Request) {
  if (orderServiceEnabled()) {
    const url = new URL(request.url);
    return orderServiceRequest('/api/orders' + url.search, 'GET');
  }
  const url = new URL(request.url);
  const pageParam = Number(url.searchParams.get('page') ?? '1');
  const page = Number.isInteger(pageParam) && pageParam > 0 ? pageParam : 1;

  const TAKE = 20;
  const skip = (page - 1) * TAKE;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      skip,
      take: TAKE,
    }),
    prisma.order.count(),
  ]);

  const totalPages = Math.ceil(total / TAKE);

  return Response.json(
    {
      orders,
      meta: {
        total,
        page,
        totalPages,
        perPage: TAKE,
      },
    },
    { status: 200 }
  );
}