import { sendOtpNotification } from '@/lib/notificationService';
import { authServiceRequest } from '@/lib/authService';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body?.email ?? '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Неверный email' }, { status: 400 });
    }

    const response = await authServiceRequest('/api/auth/otp/issue', { email });
    if (response.status === 429) {
      return NextResponse.json({ error: 'Повторите через минуту' }, { status: 429 });
    }
    if (response.status === 400) {
      return NextResponse.json({ error: 'Неверный email' }, { status: 400 });
    }
    const data = response.ok ? await response.json().catch(() => null) : null;
    if (typeof data?.code !== 'string' || !/^[0-9]{6}$/.test(data.code)) {
      return NextResponse.json({ error: 'Сервис входа недоступен' }, { status: 503 });
    }

    const notification = await sendOtpNotification(email, data.code);
    if (notification.status !== 204) {
      return NextResponse.json({ error: 'Ошибка отправки email' }, { status: 500 });
    }
    return NextResponse.json({ message: 'Код отправлен' });
  } catch {
    return NextResponse.json({ error: 'Внутренняя ошибка сервера' }, { status: 500 });
  }
}
