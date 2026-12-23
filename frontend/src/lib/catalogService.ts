import { getServerSession } from 'next-auth';
import { adminAuthOptions } from './auth/admin';
import { moveTempToUploads } from './moveTempToUploads';
import { serviceRequest } from './serviceRequest';

export async function catalogRequest(req: Request, method: string) {
  const path = new URL(req.url).pathname.replace(/\/$/, '');
  if (!/^\/api\/menu-(section|product)(\/\d+)?$/.test(path)) {
    return Response.json({ error: 'Invalid menu path' }, { status: 400 });
  }
  if (method === 'GET') return serviceRequest('CATALOG', path, method);
  const session = await getServerSession(adminAuthOptions);
  if (!session?.user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (method === 'DELETE') return serviceRequest('CATALOG', path, method);
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return Response.json({ error: 'Invalid payload' }, { status: 400 });
  }
  if (path.startsWith('/api/menu-product') && typeof body.imageUrl === 'string') {
    body.imageUrl = await moveTempToUploads(body.imageUrl);
  }
  return serviceRequest('CATALOG', path, method, body);
}
