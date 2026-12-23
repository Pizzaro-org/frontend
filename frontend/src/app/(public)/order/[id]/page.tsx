import { orderServiceEnabled, orderServiceRequest } from '@/lib/orderService';
import { prisma } from '@/lib/prisma';
import OrderDetails from './OrderDetails';
import type { OrderData, OrderItem, OrderStatus } from '@/types/order';
import type { Metadata } from 'next';

interface OrderPageParams {
  params: Promise<{ id: string }>;
}

// Динамический title
export async function generateMetadata({ params }: OrderPageParams): Promise<Metadata> {
  const order = await loadOrder((await params).id);

  if (!order) {
    return {
      title: 'Заказ не найден — Pizzaro',
    };
  }

  return {
    title: `Заказ №${order.id} — Pizzaro`,
  };
}

// Твой основной компонент (остаётся почти без изменений)
function normalizeItems(value: unknown): OrderItem[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((it): it is Record<string, unknown> => typeof it === 'object' && it !== null)
    .map((raw) => {
      const name = typeof raw.name === 'string' ? raw.name : 'Unnamed';
      const count = typeof raw.count === 'number' ? raw.count : Number(raw.count) || 0;
      const cost = typeof raw.cost === 'number' ? raw.cost : Number(raw.cost) || 0;
      const variant = typeof raw.variant === 'string' ? raw.variant : undefined;
      const removedIngredients =
        Array.isArray(raw.removedIngredients) && raw.removedIngredients.every((x) => typeof x === 'string')
          ? raw.removedIngredients
          : undefined;
      const addons =
        Array.isArray(raw.addons) && raw.addons.every((x) => typeof x === 'string') ? raw.addons : undefined;

      return { name, count, cost, variant, removedIngredients, addons };
    });
}

async function loadOrder(id: string): Promise<OrderData | null> {
  if (orderServiceEnabled()) {
    const response = await orderServiceRequest('/api/orders/' + encodeURIComponent(id), 'GET');
    if (response.status === 404) return null;
    if (!response.ok) throw new Error('Order service unavailable');
    return await response.json() as OrderData;
  }
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) return null;
  const allowedStatuses = ['Принято', 'Готовится', 'Доставляется', 'Доставлено'] as const;
  const status = allowedStatuses.includes(order.status as OrderStatus)
    ? (order.status as OrderStatus)
    : 'Принято';
  return {
    id: order.id,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    deliveryTime: order.deliveryTime ?? '',
    paymentMethod: String(order.paymentMethod ?? ''),
    items: normalizeItems(order.items),
    total: order.total ?? 0,
    status,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export default async function OrderPage({ params }: OrderPageParams) {
  const order = await loadOrder((await params).id);
  if (!order) return <div>Заказ не найден</div>;
  return <OrderDetails initialOrder={order} />;
}
