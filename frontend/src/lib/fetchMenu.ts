import { cache } from 'react';
import { serviceRequest } from '@/lib/serviceRequest';
import type { MenuSection } from '@/types/menu';

export const getMenuSections = cache(async (): Promise<MenuSection[]> => {
    const res = await serviceRequest('CATALOG', '/api/menu-section', 'GET');

    if (!res.ok) {
        throw new Error('Failed to load menu');
    }

    return res.json();
});
