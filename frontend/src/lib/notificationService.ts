import 'server-only';

import { serviceRequest } from '@/lib/serviceRequest';

export function notificationServiceEnabled(): boolean {
  return Boolean(process.env.NOTIFICATION_SERVICE_URL?.trim());
}

export function sendOtpNotification(email: string, code: string): Promise<Response> {
  return serviceRequest('NOTIFICATION', '/api/notifications/otp', 'POST', { email, code });
}
