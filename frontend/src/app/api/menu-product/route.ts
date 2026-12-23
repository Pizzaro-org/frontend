import { catalogRequest } from '@/lib/catalogService';
import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { moveTempToUploads } from '@/lib/moveTempToUploads';

export async function GET(req: Request) {
    if (process.env.CATALOG_SERVICE_URL?.trim()) return catalogRequest(req, 'GET');
    const items = await prisma.product.findMany({
        orderBy: { order: 'asc' },
    });
    return NextResponse.json(items);
}

export async function POST(req: Request) {
    if (process.env.CATALOG_SERVICE_URL?.trim()) return catalogRequest(req, 'POST');
    const body = await req.json();

    const finalImageUrl = await moveTempToUploads(body.imageUrl);

    const item = await prisma.product.create({
        data: {
            sectionId: body.sectionId,
            name: body.name,
            description: body.description || '',
            imageUrl: finalImageUrl,
            data: body.data || {},
            order: body.order ?? 999,
        },
    });

    return NextResponse.json(item);
}
