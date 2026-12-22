# Namastey Admin Portal

Reserved service folder for the **Admin Web Frontend** (to be implemented).

## Backend Admin APIs Ready (`backend-java/` & `backend/`)
- `GET /api/v1/admin/dashboard` — Platform metrics (users, artists, bookings, revenue)
- `GET /api/v1/admin/users` — Paginated user list (`?role=`, `?search=`, `?isActive=`)
- `PATCH /api/v1/admin/users/:id/status` — Activate / deactivate user accounts
- `GET /api/v1/admin/artists` — Artist list & approval queue
- `PATCH /api/v1/admin/artists/:id/approval` — Approve or reject artist profiles
- `GET /api/v1/admin/bookings` — All customer bookings

