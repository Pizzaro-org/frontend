import { promises as fs } from 'fs';
import path from 'path';
import { mediaRequest, mediaServiceEnabled, validMediaName } from '@/lib/mediaService';

export async function GET(_req: Request, { params }: { params: Promise<{ scope: string; filename: string }> }) {
    const { scope, filename } = await params;
    if ((scope !== 'temp-uploads' && scope !== 'uploads') || !validMediaName(filename)) {
        return Response.json({ error: 'Invalid media path' }, { status: 400 });
    }
    if (mediaServiceEnabled()) {
        const response = await mediaRequest(`/api/media/${scope}/${encodeURIComponent(filename)}`, 'GET');
        if (!response.ok) return Response.json({ error: 'Media unavailable' }, { status: response.status >= 400 ? response.status : 502 });
        return new Response(response.body, { status: response.status, headers: {
            'Content-Type': response.headers.get('content-type') ?? 'application/octet-stream',
            'X-Content-Type-Options': 'nosniff',
        } });
    }
    try {
        const data = await fs.readFile(path.join(process.cwd(), 'public', scope, filename));
        const ext = filename.split('.').pop()?.toLowerCase() ?? '';
        const types: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif', avif: 'image/avif' };
        return new Response(new Uint8Array(data), { headers: { 'Content-Type': types[ext] ?? 'application/octet-stream', 'X-Content-Type-Options': 'nosniff' } });
    } catch { return Response.json({ error: 'Media not found' }, { status: 404 }); }
}
