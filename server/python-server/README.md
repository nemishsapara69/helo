# Helo FastAPI service

FastAPI is available on the shared Compose port. It currently serves a health check and API documentation.

| Path | Response |
|---|---|
| `/api/python/health` | JSON health status |
| `/api/python/docs` | Swagger UI |
| `/api/python/openapi.json` | OpenAPI schema |

Start the full stack with `docker compose up -d --build` and open [Swagger UI](http://localhost:8080/api/python/docs). Compose injects configuration from the root `.env`.

## Develop independently

From the repository root:

```bash
python3.12 -m venv server/python-server/.venv
server/python-server/.venv/bin/python -m pip install -r server/python-server/requirements-test.txt
server/python-server/.venv/bin/python -m uvicorn app.main:app --app-dir server/python-server --env-file .env --reload --port 8000
```

Run the tests from `server/python-server` with `.venv/bin/python -m unittest discover -s tests`. Add future feature routers under `app/` and mount their routes under `/api/python`. Keep this service stateless so it can scale independently of Node.js.
