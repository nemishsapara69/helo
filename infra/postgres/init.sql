-- Runs once on first boot of an empty Postgres volume.
-- Migrations own the schema; this only installs the extensions they rely on so
-- a fresh volume has them before the first migration runs.
CREATE EXTENSION IF NOT EXISTS citext;
