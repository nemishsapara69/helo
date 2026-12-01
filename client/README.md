# Helo website

The site uses the Next.js App Router. URL entries and the shared layout live in
`src/app/`. Screen implementations live in `src/screens/`, with shared UI
components and feature hooks under `src/components/` and `src/features/`.

From the repository root, run `npm --prefix client ci` and
`npm --prefix client run dev`. The dev server reads the root `.env` and serves
the site on port 8080. It proxies Node API and Socket.IO requests to
`API_PROXY_TARGET`, which defaults to `http://127.0.0.1:3000`. To run the full
stack with FastAPI on the same public port, use the root Docker Compose file.

Run `npm --prefix client test`, `npm --prefix client run typecheck`, and
`npm --prefix client run build` to check a change. The Dockerfile builds the
standalone Next.js server. `public/brand/` contains the mascot PNG and reusable
lettering SVG.
