# RBAC & Access Control Wiki

## How `rbac-admin` and `SRT` Communicate
- **RBAC Admin Panel** (`internal-tools/rbac-admin`, port `5176`) manages role permissions in PostgreSQL (`rbac_roles` table) via `GET /internal/rbac/roles` and `PATCH /internal/rbac/roles/:name`.
- **SRT (Single Review Tool)** (`internal-tools/admin-web`, port `5175`) reads the active role's permissions from `backend/api` so any permission change in RBAC Admin immediately controls what employees can access in SRT.

## Default Roles
- **Admin**: Full access (`home`, `my_cases`, `tickets`, `create_user`, `saw_rules`, `marketing`, `help`)
- **Trust & Safety**: `home`, `my_cases`, `saw_rules`
- **Customer Support**: `home`, `tickets`, `create_user`, `help`
- **Growth & Marketing**: `home`, `marketing`
