import 'server-only';

export async function serviceRequest(service: 'ORDER' | 'CATALOG' | 'USER' | 'AUTH' | 'NOTIFICATION', path: string, method: string, body?: unknown): Promise<Response> {
  const base = process.env[service + '_SERVICE_URL']?.trim();
  const token = process.env[service + '_SERVICE_TOKEN']?.trim();
  if (!base || !token) {
    return Response.json({ error: 'Backend service is not configured' }, { status: 503 });
  }

  try {
    const response = await fetch(base.replace(/\/+$/, '') + path, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(service === 'NOTIFICATION' ? 15000 : 5000),
    });
    const data = await response.text();
    return new Response(response.status === 204 || response.status === 304 ? null : data, {
      status: response.status,
      headers: { 'Content-Type': response.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return Response.json({ error: 'Backend service unavailable' }, { status: 502 });
  }
}
