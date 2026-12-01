# DBeaver connection

Start the stack with `docker compose up -d --build`, then create a PostgreSQL connection in DBeaver:

| Field | Value |
|---|---|
| Host | `localhost` |
| Port | `55432` (or `POSTGRES_HOST_PORT` from `.env`) |
| Database | `helo` |
| Username | `helo` |
| Password | the value of `POSTGRES_PASSWORD` in `.env` (default: `helo`) |

The database is published only to the local host by default. The application
containers use the internal hostname `postgres`, so changing the host port does
not change application connectivity. DBeaver can inspect the live seed or
active-restored state while the stack is running.
