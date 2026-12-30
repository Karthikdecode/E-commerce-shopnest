-- Migrate existing shopnest.role_permissions from (role_id, permission_id) rows
-- to one row per role: (role_id, role_name, permissions JSONB).

BEGIN;

CREATE TEMP TABLE tmp_role_permissions AS
SELECT r.id AS role_id,
       r.name AS role_name,
       COALESCE(jsonb_agg(p.code ORDER BY p.id), '[]'::jsonb) AS permissions
FROM shopnest.role_permissions rp
JOIN shopnest.roles r ON r.id = rp.role_id
JOIN shopnest.permissions p ON p.id = rp.permission_id
GROUP BY r.id, r.name;

DROP TABLE shopnest.role_permissions;

CREATE TABLE shopnest.role_permissions (
  role_id     INTEGER      PRIMARY KEY REFERENCES shopnest.roles(id) ON DELETE CASCADE,
  role_name   VARCHAR(100) NOT NULL,
  permissions JSONB        NOT NULL DEFAULT '[]'::jsonb
);

INSERT INTO shopnest.role_permissions (role_id, role_name, permissions)
SELECT role_id, role_name, permissions
FROM tmp_role_permissions;

DROP TABLE tmp_role_permissions;

COMMIT;
