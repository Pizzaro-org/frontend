import 'server-only';
import { serviceRequest } from '@/lib/serviceRequest';

export function userServiceEnabled() {
  return Boolean(process.env.USER_SERVICE_URL?.trim());
}

export function userServiceRequest(path: string, method: string, body?: unknown) {
  return serviceRequest('USER', path, method, body);
}
