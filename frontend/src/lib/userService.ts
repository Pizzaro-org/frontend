import 'server-only';
import { serviceRequest } from '@/lib/serviceRequest';

export function userServiceRequest(path: string, method: string, body?: unknown) {
  return serviceRequest('USER', path, method, body);
}
