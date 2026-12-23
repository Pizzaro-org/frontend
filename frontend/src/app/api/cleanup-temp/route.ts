import { adminMediaAuthorized, mediaRequest, mediaJsonResponse, readMediaBody } from '@/lib/mediaService';

export async function POST(req: Request) {
    try {
        if (!await adminMediaAuthorized()) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (await readMediaBody(req) === null) return Response.json({ error: 'Request too large' }, { status: 413 });
        return await mediaJsonResponse(await mediaRequest('/api/cleanup-temp', 'POST'));
    } catch { return Response.json({ error: 'Cleanup failed' }, { status: 500 }); }
}
