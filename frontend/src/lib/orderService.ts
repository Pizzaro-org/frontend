import 'server-only';

export function orderServiceEnabled() {
  return Boolean(process.env.ORDER_SERVICE_URL?.trim());
}

export async function orderServiceRequest(path: string, method: string, body?: unknown): Promise<Response> {
  const base = process.env.ORDER_SERVICE_URL?.trim();
  const token = process.env.ORDER_SERVICE_TOKEN?.trim();
  if (!base || !token) {
    return Response.json({ error: 'Order service is not configured' }, { status: 503 });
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
      signal: AbortSignal.timeout(5000),
    });
    const data = await response.text();
    return new Response(response.status === 204 || response.status === 304 ? null : data, {
      status: response.status,
      headers: { 'Content-Type': response.headers.get('content-type') ?? 'application/json' },
    });
  } catch {
    return Response.json({ error: 'Order service unavailable' }, { status: 502 });
  }
}
