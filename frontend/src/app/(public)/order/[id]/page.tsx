import { orderServiceRequest } from '@/lib/orderService';
import OrderDetails from './OrderDetails';
import type { OrderData } from '@/types/order';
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

async function loadOrder(id: string): Promise<OrderData | null> {
  const response = await orderServiceRequest('/api/orders/' + encodeURIComponent(id), 'GET');
  if (response.status === 404) return null;
  if (!response.ok) throw new Error('Order service unavailable');
  return await response.json() as OrderData;
}

export default async function OrderPage({ params }: OrderPageParams) {
  const order = await loadOrder((await params).id);
  if (!order) return <div>Заказ не найден</div>;
  return <OrderDetails initialOrder={order} />;
}
