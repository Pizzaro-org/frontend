import { orderServiceRequest } from '@/lib/orderService';
import { getServerSession } from 'next-auth';
import { adminAuthOptions } from '@/lib/auth/admin';
import { redirect } from 'next/navigation';
import React from 'react';
import OrdersList from './OrdersList';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Заказы — Pizzaro Admin',
};

export default async function OrdersPage() {
  const session = await getServerSession(adminAuthOptions);
  if (!session?.user?.id) redirect('/admin');
  const res = await orderServiceRequest('/api/orders?page=1&perPage=20', 'GET');
  if (!res.ok) {
    throw new Error(`Ошибка получения заказов: ${res.status}`);
  }
  const json = await res.json();

  return (
    <main style={{ 'paddingTop': '24px', 'overflowY': 'scroll', 'flexGrow': '1', 'transition': '0.3s' }}>
      <div className='container'>
        <h1>Все заказы</h1>
        <OrdersList initialOrders={json.orders} initialMeta={json.meta} />
      </div>

    </main>
  );
}
