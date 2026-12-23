import 'server-only';
import { promises as fs } from 'fs';
import path from 'path';
import { adminMediaAuthorized, mediaRequest, mediaServiceEnabled, validMediaName } from './mediaService';

export async function moveTempToUploads(tempUrl: string) {
    if (!tempUrl || typeof tempUrl !== 'string') return tempUrl;
    if (mediaServiceEnabled()) {
        const match = /^\/api\/media\/temp-uploads\/([^/]+)$/.exec(tempUrl);
        if (!match) {
            if (tempUrl.startsWith('/temp-uploads/') || tempUrl.startsWith('/api/media/temp-uploads/')) throw new Error('Invalid media URL');
            return tempUrl;
        }
        if (!validMediaName(match[1])) throw new Error('Invalid media URL');
        if (!await adminMediaAuthorized()) throw new Error('Unauthorized');
        const response = await mediaRequest('/api/media/promote', 'POST', JSON.stringify({ url: tempUrl }), 'application/json');
        if (!response.ok) throw new Error('Media promotion failed');
        const data = await response.json().catch(() => null);
        const final = data?.url;
        const finalMatch = typeof final === 'string' && /^\/api\/media\/uploads\/([^/]+)$/.exec(final);
        if (!finalMatch || !validMediaName(finalMatch[1])) throw new Error('Invalid media service response');
        return final as string;
    }
    if (!tempUrl.startsWith('/temp-uploads/')) return tempUrl;
    const filename = tempUrl.slice('/temp-uploads/'.length);
    if (!validMediaName(filename)) throw new Error('Invalid media filename');
    if (!await adminMediaAuthorized()) throw new Error('Unauthorized');
    const tempPath = path.join(process.cwd(), 'public', 'temp-uploads', filename);
    const finalDir = path.join(process.cwd(), 'public', 'uploads');
    await fs.mkdir(finalDir, { recursive: true });
    try { await fs.rename(tempPath, path.join(finalDir, filename)); } catch { return tempUrl; }
    return `/uploads/${filename}`;
}
export default moveTempToUploads;
