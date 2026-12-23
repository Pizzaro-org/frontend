import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';
import { adminMediaAuthorized, mediaServiceEnabled, mediaRequest, mediaJsonResponse, readMediaBody } from '@/lib/mediaService';

export async function POST(req: Request) {
    try {
        if (!await adminMediaAuthorized()) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        const bytes = await readMediaBody(req);
        if (bytes === null) return NextResponse.json({ error: 'Request too large' }, { status: 413 });
        const contentType = req.headers.get('content-type') ?? '';
        const formData = await new Response(bytes, { headers: { 'Content-Type': contentType } }).formData().catch(() => null);
        const file = formData?.get('file');
        if (!(file instanceof File)) return NextResponse.json({ error: 'No file' }, { status: 400 });
        if (mediaServiceEnabled()) {
            const outgoing = new FormData();
            outgoing.append('file', file);
            return await mediaJsonResponse(await mediaRequest('/api/upload', 'POST', outgoing));
        }
        const publicTempDir = path.join(process.cwd(), 'public', 'temp-uploads');
        await fs.mkdir(publicTempDir, { recursive: true });
        const candidate = file.name.includes('.') ? file.name.split('.').pop() : file.type?.split('/')[1];
        const ext = candidate && /^[a-zA-Z0-9]{1,12}$/.test(candidate) ? candidate : 'png';
        const filename = `${randomUUID()}-${Date.now()}.${ext}`;
        await fs.writeFile(path.join(publicTempDir, filename), Buffer.from(await file.arrayBuffer()));
        return NextResponse.json({ url: `/temp-uploads/${filename}` }, { status: 201 });
    } catch { return NextResponse.json({ error: 'Upload failed' }, { status: 500 }); }
}
