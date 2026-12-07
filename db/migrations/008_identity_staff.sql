-- Staff credentials are kept separate from customer profiles, which require a DOB.
CREATE TABLE identity_staff (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email citext NOT NULL UNIQUE,
  password_hash text NOT NULL,
  role_key text NOT NULL REFERENCES identity_roles(key),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX identity_single_super_admin
  ON identity_staff (role_key) WHERE role_key = 'SUPER_ADMIN';
