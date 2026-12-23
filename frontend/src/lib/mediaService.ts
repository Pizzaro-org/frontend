import 'server-only';
export const MEDIA_BODY_LIMIT = 10 * 1024 * 1024;
export function mediaServiceEnabled() { return Boolean(process.env.MEDIA_SERVICE_URL?.trim()); }
export function validMediaName(name: string) { return /^[A-Za-z0-9][A-Za-z0-9._-]{0,254}$/.test(name); }
export async function adminMediaAuthorized() {
  const { getServerSession } = await import('next-auth');
  const { adminAuthOptions } = await import('./auth/admin');
  return Boolean((await getServerSession(adminAuthOptions))?.user?.id);
}
export async function readMediaBody(req: Request): Promise<ArrayBuffer | null> {
  const length = req.headers.get('content-length');
  if (length && (!/^\d+$/.test(length) || Number(length) > MEDIA_BODY_LIMIT)) return null;
  if (!req.body) return new ArrayBuffer(0);
  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MEDIA_BODY_LIMIT) { await reader.cancel(); return null; }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.length; }
  return result.buffer;
}
export async function mediaRequest(path: string, method: string, body?: BodyInit, contentType?: string) {
  const base = process.env.MEDIA_SERVICE_URL?.trim();
  const token = process.env.MEDIA_SERVICE_TOKEN?.trim();
  if (!base || !token) return Response.json({ error: 'Media service is not configured' }, { status: 503 });
  try {
    return await fetch(base.replace(/\/+$/, '') + path, {
      method, headers: { Authorization: `Bearer ${token}`, ...(contentType ? { 'Content-Type': contentType } : {}) },
      body, redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(15000),
    });
  } catch { return Response.json({ error: 'Media service unavailable' }, { status: 502 }); }
}
export async function mediaJsonResponse(response: Response) {
  if (!response.ok) return Response.json({ error: 'Media service request failed' }, { status: response.status >= 400 ? response.status : 502 });
  const data = await response.json().catch(() => null);
  if (data === null) return Response.json({ error: 'Invalid media service response' }, { status: 502 });
  return Response.json(data, { status: response.status });
}
