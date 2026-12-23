import { serviceRequest } from './serviceRequest';

export function orderServiceEnabled() {
  return Boolean(process.env.ORDER_SERVICE_URL?.trim());
}

export function orderServiceRequest(path: string, method: string, body?: unknown) {
  return serviceRequest('ORDER', path, method, body);
}
