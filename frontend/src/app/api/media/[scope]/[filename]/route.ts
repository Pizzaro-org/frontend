import { mediaRequest, validMediaName } from '@/lib/mediaService';

export async function GET(_req: Request, { params }: { params: Promise<{ scope: string; filename: string }> }) {
    const { scope, filename } = await params;
    if ((scope !== 'temp-uploads' && scope !== 'uploads') || !validMediaName(filename)) {
        return Response.json({ error: 'Invalid media path' }, { status: 400 });
    }
    const response = await mediaRequest(`/api/media/${scope}/${encodeURIComponent(filename)}`, 'GET');
    if (!response.ok) return Response.json({ error: 'Media unavailable' }, { status: response.status >= 400 ? response.status : 502 });
    return new Response(response.body, { status: response.status, headers: {
        'Content-Type': response.headers.get('content-type') ?? 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
    } });
}
