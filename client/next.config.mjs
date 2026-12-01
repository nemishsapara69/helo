import { fileURLToPath } from 'node:url';

const api = process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3000';

/** @type {import('next').NextConfig} */
const config = {
  output: 'standalone',
  outputFileTracingRoot: fileURLToPath(new URL('..', import.meta.url)),
  poweredByHeader: false,
  async rewrites() {
    return ['/api/:path*', '/socket.io/:path*', '/health/:path*'].map(source => ({
      source,
      destination: api + source,
    }));
  },
};

export default config;
