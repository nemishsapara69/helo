import assert from 'node:assert/strict';

const origin = process.env.SMOKE_ORIGIN ?? 'http://127.0.0.1:8080';

async function request(path, init) {
  const response = await fetch(origin + path, { ...init, signal: AbortSignal.timeout(15_000) });
  assert.ok(response.ok, `${path} returned ${response.status}`);
  return response;
}

const home = await request('/');
assert.match(await home.text(), /Meet new people, instantly/);
await request('/brand/logo.png');
await request('/health/ready');
assert.deepEqual(await (await request('/api/python/health')).json(), { status: 'ok' });
assert.match(await (await request('/api/python/docs')).text(), /\/api\/python\/openapi\.json/);
await request('/api/python/openapi.json');

const login = await request('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'demo001@example.test', password: 'HeloDemo!2026' }),
});
const { accessToken } = await login.json();
assert.ok(accessToken);
const profile = await request('/api/users/me', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
  body: JSON.stringify({ display_name: 'Compose Snapshot Check' }),
});
assert.match(await profile.text(), /Compose Snapshot Check/);

const wsUrl = new URL('/socket.io/?EIO=4&transport=websocket', origin);
wsUrl.protocol = wsUrl.protocol === 'https:' ? 'wss:' : 'ws:';
await new Promise((resolve, reject) => {
  const socket = new WebSocket(wsUrl);
  const timeout = setTimeout(() => {
    socket.close();
    reject(new Error('Socket.IO handshake timed out'));
  }, 10_000);
  socket.addEventListener('message', ({ data }) => {
    clearTimeout(timeout);
    socket.close();
    resolve(data);
  }, { once: true });
  socket.addEventListener('error', () => {
    clearTimeout(timeout);
    reject(new Error('Socket.IO WebSocket upgrade failed'));
  }, { once: true });
}).then(packet => assert.match(packet, /^0\{"sid":/));

console.log('Compose gateway, Node login and profile edit, FastAPI Swagger, and WebSocket verified.');
