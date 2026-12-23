import { adminMediaAuthorized, mediaRequest, mediaJsonResponse, readMediaBody } from '@/lib/mediaService';

export async function POST(req: Request) {
    try {
        if (!await adminMediaAuthorized()) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        const bytes = await readMediaBody(req);
        if (bytes === null) return Response.json({ error: 'Request too large' }, { status: 413 });
        const contentType = req.headers.get('content-type') ?? '';
        if (!/^multipart\/form-data(?:;|$)/i.test(contentType)) return Response.json({ error: 'Invalid content type' }, { status: 400 });
        return await mediaJsonResponse(await mediaRequest('/api/upload', 'POST', bytes, contentType));
    } catch { return Response.json({ error: 'Upload failed' }, { status: 500 }); }
}
