# API documentation

Base URL (local): `http://localhost:5000/api`. Send `Authorization: Bearer <token>` for protected routes.
Errors return `{ "message": "...", "details": [...] }`.

Roles: `user` (candidate), `editor`, `admin`. "Staff" = editor or admin.

## Authentication

| Method | Path | Access | Notes |
| --- | --- | --- | --- |
| POST | `/auth/register` | public | `{name,email,password}`; always creates a `user` |
| POST | `/auth/login` | public | returns `{token,user}` |
| POST | `/auth/logout` | public | client discards the token |
| GET | `/auth/me` | logged in | |
| PATCH | `/auth/preferences` | logged in | alert states/categories/consent |

## Public jobs

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/jobs` | filters: `q,state,district,jobType,recruitmentLevel,category,qualification,employmentType,status(published/expired/closed),sort(newest/lastDate/oldest),page,limit` |
| GET | `/jobs/:slug` | each job includes computed `applicationStatus`: `open, closing_soon, upcoming, closed, expired, check_notification` |
| GET | `/jobs/states` | all states/UTs + All India with published counts |
| GET | `/jobs/categories` | categories, qualifications, employment types |
| GET | `/jobs/latest`, `/jobs/closing-soon`, `/jobs/featured` | |
| POST | `/jobs/:slug/report` | `{message,contactEmail?}` |
| GET/POST/DELETE | `/saved`, `/saved/:slug` | logged in |

## Ads and pages (public)

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/ads/active?placement=` | only active ads inside their dates |
| POST | `/ads/:id/impression`, `/ads/:id/click` | counters |
| GET | `/pages/:slug` | about, contact, faq, terms, privacy, disclaimer |

## Admin: jobs (staff)

| Method | Path | Notes |
| --- | --- | --- |
| GET/POST | `/admin/jobs` | list / create (created as draft) |
| POST | `/admin/jobs/upload-pdf` | multipart: `sourceName`, `officialSourceUrl`, `jobType`, then `pdf`. Creates a `pending_review` draft |
| GET/PATCH | `/admin/jobs/:id` | |
| DELETE | `/admin/jobs/:id` | admin only |
| PATCH | `/admin/jobs/:id/publish` | validates required fields and last date |
| PATCH | `/admin/jobs/:id/unpublish`, `/close`, `/archive`, `/verify` | |
| POST | `/admin/jobs/:id/reprocess-pdf` | fills empty fields only |

## Admin: ads, reports, pages, system

| Method | Path | Access |
| --- | --- | --- |
| GET/POST | `/admin/ads` | staff |
| POST | `/admin/ads/upload-image` | staff (JPG/PNG/WebP, 3 MB) |
| GET/PATCH | `/admin/ads/:id` | staff |
| DELETE | `/admin/ads/:id` | admin |
| GET | `/admin/dashboard` | staff |
| GET/PATCH | `/admin/reports`, `/admin/reports/:id` | staff |
| GET | `/admin/pages` | staff |
| PUT | `/admin/pages/:slug` | admin |
| GET | `/admin/users` | admin |
| PATCH | `/admin/users/:id/status` | admin; `{isActive?, role?}` |
| GET | `/admin/audit-logs` | admin |
