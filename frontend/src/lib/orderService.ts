import 'server-only';
import { serviceRequest } from './serviceRequest';

export function orderServiceRequest(path: string, method: string, body?: unknown) {
  return serviceRequest('ORDER', path, method, body);
}
