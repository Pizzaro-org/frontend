import 'server-only';

import { serviceRequest } from '@/lib/serviceRequest';

export function authServiceRequest(path: string, body: unknown): Promise<Response> {
  return serviceRequest('AUTH', path, 'POST', body);
}
