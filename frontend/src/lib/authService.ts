import 'server-only';

import { serviceRequest } from '@/lib/serviceRequest';

export function authServiceEnabled(): boolean {
  return Boolean(process.env.AUTH_SERVICE_URL?.trim());
}

export function authServiceRequest(path: string, body: unknown): Promise<Response> {
  return serviceRequest('AUTH', path, 'POST', body);
}
