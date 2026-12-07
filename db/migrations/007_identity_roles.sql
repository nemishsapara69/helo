-- Separate authorization roles from customer accounts and subscription plans.
ALTER TABLE users
  ADD COLUMN email_verified_at timestamptz,
  ADD COLUMN account_status text NOT NULL DEFAULT 'ACTIVE'
    CHECK (account_status IN ('ACTIVE', 'DEACTIVATED', 'DELETED'));

CREATE TABLE identity_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text NOT NULL UNIQUE,
  name text NOT NULL
);

CREATE TABLE identity_permissions (
  key text PRIMARY KEY
);

CREATE TABLE identity_role_permissions (
  role_id uuid NOT NULL REFERENCES identity_roles(id) ON DELETE CASCADE,
  permission_key text NOT NULL REFERENCES identity_permissions(key) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_key)
);

CREATE TABLE identity_user_roles (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES identity_roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

INSERT INTO identity_roles (key, name) VALUES ('SUPER_ADMIN', 'Super Admin');
