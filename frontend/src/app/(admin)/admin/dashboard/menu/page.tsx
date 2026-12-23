import type { Metadata } from 'next';
import { serviceRequest } from '@/lib/serviceRequest';
import AdminMenuClient from './AdminMenuClient';

export const metadata: Metadata = {
    title: 'Меню — Pizzaro Admin',
};

async function fetchMenuSections() {
    const res = await serviceRequest('CATALOG', '/api/menu-section', 'GET');
    if (!res.ok) {
        throw new Error('Failed to fetch menu sections');
    }
    return res.json();
}

export default async function AdminMenu() {
    const data = await fetchMenuSections();

    return <AdminMenuClient sectionsData={data} />;
}
