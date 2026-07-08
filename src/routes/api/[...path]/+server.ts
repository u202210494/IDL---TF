// Same-origin proxy to the FastAPI backend. Sidesteps CORS without touching
// the backend (which ships without CORSMiddleware). Browser calls /api/*, this
// endpoint forwards to ${VITE_API_URL}/* and streams the response back.
// Works in dev (vite) and prod (Cloudflare Workers via adapter-cloudflare).

const API_BASE = import.meta.env.VITE_API_URL ?? '';

// Headers we must not forward verbatim: the browser sets these on the
// client→proxy leg, and forwarding them to the upstream would either be ignored
// or rejected (Host mismatch, Content-Length recompute, etc.).
const DROP_HEADERS = new Set(['host', 'content-length', 'connection', 'transfer-encoding']);

async function forward(request: Request, url: URL): Promise<Response> {
	if (!API_BASE) {
		return json({ error: 'Bad gateway', detail: 'VITE_API_URL is not set' }, 503);
	}

	const upstream = new URL(`${API_BASE}${url.pathname}${url.search}`);
	const headers = new Headers();
	for (const [k, v] of request.headers) {
		if (!DROP_HEADERS.has(k.toLowerCase())) headers.set(k, v);
	}

	const init: RequestInit & { duplex?: 'half' } = {
		method: request.method,
		headers,
		// GET/HEAD must not have a body; everything else streams it through.
		body: request.method === 'GET' || request.method === 'HEAD' ? undefined : request.body,
		// Required to send a ReadableStream as body. The TS lib DOM RequestInit
		// omits this field, but it's standard web platform and honored by every
		// runtime this proxy targets (Cloudflare Workers, Node/undici, browsers).
		duplex: 'half'
	};

	const upstreamRes = await fetch(upstream, init);
	// Pass the body through untouched; only re-wrap status + headers we want.
	const respHeaders = new Headers(upstreamRes.headers);
	respHeaders.delete('content-encoding'); // already decoded by fetch
	respHeaders.delete('content-length'); // stream length differs
	return new Response(upstreamRes.body, {
		status: upstreamRes.status,
		statusText: upstreamRes.statusText,
		headers: respHeaders
	});
}

function json(body: unknown, status = 200): Response {
	return new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});
}

export const GET = forward;
export const POST = forward;
export const PUT = forward;
export const DELETE = forward;
export const PATCH = forward;

// this proxy is intentionally permissive (any method, any /api/* path).
// If the backend grows privileged endpoints later, add a path allowlist here.
