# India Jobs Portal --- Project README

A centralized job portal for **government and private job opportunities
across all Indian states and Union Territories**. Users can discover
active recruitment notifications, read eligibility and important dates,
and apply through the official application link. Administrators can
manage jobs, upload recruitment PDFs, manage advertisements, and control
the website through a secure admin panel.

> **Important:** The portal should clearly show the original source and
> official application link for every job. A job should not be labelled
> "live" unless its application window has been checked and is still
> open. Admin review is recommended before publishing information
> extracted from a PDF.

> **Just want to run it?** Jump to [Section 12: Local Development Setup](#12-local-development-setup).
> Short version: install MongoDB, then `npm install` in `backend/` and
> `frontend/`, copy `backend/.env.example` to `backend/.env`, run
> `npm run seed` and `npm run dev` in `backend/`, and `npm run dev` in `frontend/`.

------------------------------------------------------------------------

## 1. Project Overview

The platform has two main panels:

1.  **User panel (public website):** Browse and search government and
    private jobs by state, category, department/company, qualification,
    and application status.
2.  **Admin panel:** Manage job posts, PDF uploads, advertisements,
    state/category sections, users, and website content.

The portal is an information and discovery platform. Unless a future
feature is explicitly added, candidates complete their applications on
the employer's or recruiting authority's official website---not on this
portal.

## 2. Main Objectives

-   Bring job notifications from all Indian states and Union Territories
    into one searchable portal.
-   Separate government and private-sector recruitment.
-   Make official notification PDFs and apply links easy to access.
-   Let admins create a job post by uploading a recruitment PDF and
    reviewing the extracted details.
-   Display admin-managed advertisements on selected areas of the public
    website.
-   Keep expired, cancelled, and closed vacancies clearly labelled so
    users are not misled.

## 3. User Panel Features

### 3.1 Home page

-   Modern, responsive landing page.
-   Search bar for job title, department, company, or keyword.
-   Quick filters for Government Jobs, Private Jobs, State Jobs, Central
    Government Jobs, and Latest Jobs.
-   Featured jobs, recently added jobs, closing-soon jobs, and sponsored
    advertisements.
-   Important recruitment alerts and useful links.

### 3.2 State and UT-wise job sections

-   Dedicated pages for all 28 states and 8 Union Territories.
-   Filter jobs by state/UT, district (where applicable), department,
    and recruitment authority.
-   Separate government and private job listings.
-   State-specific recruitment highlights and notices.
-   Include an "All India / Central Government" section for vacancies
    not limited to one state.

### 3.3 Job categories and filters

-   Government / Private.
-   Central / State / PSU / Banking / Railway / Defence / Teaching /
    Police / Healthcare / IT / Engineering / Other.
-   State or Union Territory.
-   Qualification: 10th, 12th, ITI, Diploma, Graduate, Postgraduate, and
    other.
-   Employment type: Full-time, Part-time, Contract, Internship,
    Apprenticeship.
-   Application status: Upcoming, Open, Closing Soon, Closed,
    Result/Admit Card (optional notice types).
-   Sort by newest, last date, and relevance.

### 3.4 Job details page

Each job detail page should show: - Job title and recruitment
organization. - Government/private classification. - State/UT and work
location. - Number of vacancies (if stated in the notification). -
Qualification, age limit, experience, and eligibility. - Salary/pay
scale (if stated). - Application start date and last date. - Application
fee and selection process (if stated). - Important dates and
instructions. - Official notification PDF link. - **Official apply
link** with a clear external-link indication. - Source URL, source name,
and "last verified" date. - Share option and report incorrect
information option.

Do not invent missing values. Display "Not specified in notification"
when information cannot be verified.

### 3.5 Candidate accounts (optional for first release)

-   Sign up, login, and profile.
-   Save/bookmark jobs.
-   Subscribe to state/category alerts.
-   View saved jobs and notification preferences.
-   Email alerts for new matching jobs (only with user consent).

## 4. Admin Panel Features

### 4.1 Admin dashboard

-   Total jobs, published jobs, drafts, pending review, expired jobs.
-   Government/private job counts.
-   Jobs by state and category.
-   Jobs closing soon.
-   Advertisement status and performance summary.
-   Recent admin activity.

### 4.2 Job management

Admins can: - Create, view, edit, publish, unpublish, archive, and
delete job posts. - Set job type, state/UT, category, organization, and
location. - Add eligibility, vacancies, salary, dates, fees, and
selection details. - Add official notification and application URLs. -
Set job status and publication date. - Mark a job as featured or
urgent. - Preview the public job detail page before publishing. - Bulk
import jobs through a validated CSV file (optional). - Keep an audit
history of important edits.

### 4.3 PDF-to-job-post workflow

This is a core feature of the project.

1.  Admin opens **Admin → Job Posts → Upload Recruitment PDF**.
2.  Admin selects a PDF and enters any known source details.
3.  Backend validates file type and size, scans the upload, and stores
    it securely.
4.  A PDF text-extraction service reads the document.
5.  The system attempts to identify fields such as:
    -   Recruitment title and organization.
    -   State/UT and job location.
    -   Vacancy count.
    -   Qualification and age limit.
    -   Salary/pay scale.
    -   Application start and closing dates.
    -   Application fee and selection process.
    -   Official apply URL and notification reference.
6.  The system creates a **draft job post**, showing extracted fields
    and the source PDF.
7.  Admin checks the extracted data against the original PDF, corrects
    mistakes, and enters any missing official links.
8.  Admin clicks **Approve & Publish**.
9.  The published job becomes visible on the public website and in the
    relevant state/category pages.

**Important implementation rules** - PDF extraction must never publish a
job automatically without admin review. - Scanned/image-only PDFs may
require OCR; extraction can be incomplete. - AI-extracted details must
be treated as suggestions, not verified facts. - Preserve the original
PDF and record the source URL and upload date. - If the official apply
URL cannot be found or verified, show "Apply link not verified" rather
than generating a guessed link. - Validate URLs and prevent unsafe file
uploads.

### 4.4 Advertisement management

Admins can: - Upload an image or provide an approved ad creative. - Add
advertiser name, title, description, destination URL, and call-to-action
text. - Select placement: homepage banner, sidebar, job-list page,
job-detail page, or footer. - Set start date, end date, active/inactive
status, and display priority. - Preview the ad before publishing. -
Edit, pause, archive, or delete advertisements. - View impressions and
clicks (where analytics and consent rules permit).

**Public website behaviour:** Only active ads within their scheduled
dates should appear in their selected placements. Ads should be clearly
labelled "Advertisement" or "Sponsored". Validate destination URLs and
image uploads.

### 4.5 Website content and settings

-   Manage homepage sections and featured jobs.
-   Manage state/UT and job-category lists.
-   Manage About, Contact, FAQ, Terms, Privacy Policy, and Disclaimer
    pages.
-   Configure logo, favicon, social links, and contact details.
-   Manage admin roles and permissions.
-   View audit logs and basic site analytics.

## 5. Recommended Technology Stack

A practical stack for a scalable JavaScript-based implementation:

  -----------------------------------------------------------------------
  Layer                               Technology
  ----------------------------------- -----------------------------------
  Frontend                            React.js + Vite

  UI                                  Tailwind CSS

  Routing                             React Router

  Backend                             Node.js + Express.js

  Database                            MongoDB + Mongoose

  Authentication                      JWT + bcrypt

  PDF text extraction                 pdf-parse or a maintained PDF
                                      extraction library

  OCR for scanned PDFs                Tesseract OCR or a managed OCR
                                      service

  File storage                        Cloudinary or Amazon S3-compatible
                                      storage

  Validation                          Zod or express-validator

  Charts                              Recharts

  Deployment                          Vercel (frontend) + Render/Railway
                                      (backend)

  Database hosting                    MongoDB Atlas
  -----------------------------------------------------------------------

Keep PDF parsing and OCR in a background worker for larger files so that
uploads do not block normal API requests. Choose maintained library
versions and review their licences before production use.

## 6. Suggested Project Structure

``` text
india-jobs-portal/
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       │   ├── public/
│       │   └── admin/
│       ├── routes/
│       ├── services/
│       ├── context/
│       ├── hooks/
│       └── utils/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   │   ├── pdf/
│   │   │   ├── ocr/
│   │   │   └── ads/
│   │   ├── jobs/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── app.js
│   └── server.js
│
├── docs/
│   ├── api-documentation.md
│   └── database-schema.md
├── .gitignore
├── .env.example
└── README.md
```

## 7. Suggested Database Models

### User

-   `name`
-   `email`
-   `passwordHash`
-   `role` (`user`, `admin`, `editor`)
-   `isActive`
-   `createdAt`

### Job

-   `title`
-   `slug`
-   `organization`
-   `jobType` (`government`, `private`)
-   `recruitmentLevel` (`central`, `state`, `other`)
-   `state`
-   `district`
-   `category`
-   `location`
-   `vacancyCount`
-   `qualification`
-   `ageLimit`
-   `salary`
-   `experience`
-   `applicationFee`
-   `selectionProcess`
-   `startDate`
-   `lastDate`
-   `status` (`draft`, `pending_review`, `published`, `closed`,
    `expired`, `archived`)
-   `notificationPdfUrl`
-   `officialSourceUrl`
-   `applyUrl`
-   `sourceName`
-   `lastVerifiedAt`
-   `createdBy`
-   `publishedAt`
-   `createdAt`, `updatedAt`

### Advertisement

-   `title`
-   `advertiserName`
-   `imageUrl`
-   `destinationUrl`
-   `placement`
-   `startAt`
-   `endAt`
-   `priority`
-   `status`
-   `createdBy`
-   `createdAt`, `updatedAt`

### SavedJob (optional)

-   `userId`
-   `jobId`
-   `createdAt`

### AuditLog

-   `adminId`
-   `action`
-   `entityType`
-   `entityId`
-   `changes`
-   `createdAt`

## 8. Suggested API Endpoints

All admin endpoints must require authentication and role-based
authorization.

### Authentication

``` http
POST /api/auth/register
POST /api/auth/login
POST /api/auth/logout
GET  /api/auth/me
```

### Public jobs

``` http
GET /api/jobs
GET /api/jobs/:slug
GET /api/jobs/states
GET /api/jobs/categories
GET /api/jobs/latest
GET /api/jobs/closing-soon
```

Example filters:

``` http
GET /api/jobs?state=Odisha&jobType=government&status=published
GET /api/jobs?category=IT&qualification=Graduate&page=1&limit=20
```

### Admin job management

``` http
GET    /api/admin/jobs
POST   /api/admin/jobs
GET    /api/admin/jobs/:id
PATCH  /api/admin/jobs/:id
DELETE /api/admin/jobs/:id
PATCH  /api/admin/jobs/:id/publish
PATCH  /api/admin/jobs/:id/close
POST   /api/admin/jobs/upload-pdf
POST   /api/admin/jobs/:id/reprocess-pdf
```

### Advertisements

``` http
GET    /api/ads/active
GET    /api/admin/ads
POST   /api/admin/ads
PATCH  /api/admin/ads/:id
DELETE /api/admin/ads/:id
```

### Admin dashboard and users

``` http
GET   /api/admin/dashboard
GET   /api/admin/users
PATCH /api/admin/users/:id/status
GET   /api/admin/audit-logs
```

## 9. Finding and Updating Live Jobs

"Live jobs across India" requires a reliable source and update process;
it cannot be guaranteed simply by building a website.

Recommended approach: 1. Prioritize official recruitment websites,
government department portals, Public Service Commission sites,
public-sector organizations, and employer career pages. 2. Store the
original source URL and official notification PDF for each listing. 3.
Use permitted APIs, feeds, partnerships, or manual admin submissions. Do
not assume a site permits scraping; check its terms, robots policy, and
applicable law before automated collection. 4. Run scheduled checks for
application deadlines and source-page changes where permitted. 5. Mark
jobs as expired or needing review when the last date passes or the
source changes. 6. Display a "Last verified" timestamp and let users
report incorrect or outdated posts. 7. Never promise that every vacancy
is included. Explain that users should verify details on the official
notification before applying.

For private jobs, use employer career pages or authorized job feeds and
retain the employer's original application link.

## 10. Security and Reliability

-   Hash passwords with bcrypt or Argon2; never store plain-text
    passwords.
-   Use secure JWT handling, short-lived access tokens, and
    refresh-token rotation where appropriate.
-   Protect admin APIs with role-based access control.
-   Validate and sanitize all user inputs.
-   Restrict upload size and allow only approved file types.
-   Store uploaded PDFs and ad images in private or controlled object
    storage; serve them through safe, authorized URLs.
-   Scan uploads and defend against malicious files and unsafe PDF
    content.
-   Rate-limit login, upload, and public form endpoints.
-   Use HTTPS in production.
-   Keep secrets in environment variables; never commit `.env`.
-   Add backups, error logging, monitoring, and audit logs.
-   Follow applicable privacy, consumer-protection, advertising, and
    data-protection requirements.

## 11. Environment Variables

Create `.env` files locally and configure the same variables in your
deployment provider.

Example `backend/.env.example`:

``` env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/india_jobs_portal
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
CLIENT_URL=http://localhost:5173
FILE_STORAGE_PROVIDER=local
MAX_UPLOAD_MB=10
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=ChangeMe@12345
```

`FILE_STORAGE_PROVIDER=local` saves uploaded PDFs and ad images into
`backend/uploads/`. The Cloudinary / S3 variables are placeholders: cloud
storage is not wired in yet (see "What is and is not included" below).
`SEED_ADMIN_*` are only read by `npm run seed`.

Do not put real credentials in `.env.example` or commit secret values to
Git.

## 12. Local Development Setup

### Prerequisites

-   Node.js 18 or newer (LTS recommended) and npm. Check with `node -v`.
-   MongoDB, either:
    -   a free MongoDB Atlas cluster (copy its connection string), or
    -   MongoDB Community Server running locally on port 27017, or
    -   Docker: `docker run -d --name ijp-mongo -p 27017:27017 mongo:7`

### Step 1: Unzip and install dependencies

``` bash
unzip india-jobs-portal.zip
cd india-jobs-portal

cd backend
npm install

cd ../frontend
npm install
cd ..
```

### Step 2: Configure the backend

``` bash
cd backend
cp .env.example .env        # Windows (cmd): copy .env.example .env
```

Open `backend/.env` and set:

-   `MONGODB_URI`: your Atlas string, or leave the local default
    `mongodb://127.0.0.1:27017/india_jobs_portal`.
-   `JWT_SECRET`: a long random value. Generate one with
    `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

### Step 3: Create the admin account and demo data (once)

``` bash
cd backend
npm run seed
```

This creates:

-   an admin user (`admin@example.com` / `ChangeMe@12345`, or the values
    of `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` if you set them). **Change
    the password before any real use.**
-   four clearly marked `[DEMO]` jobs, one demo ad, and starter text for the
    About / Contact / FAQ / Terms / Privacy / Disclaimer pages.

Delete the demo jobs from the admin panel when you add real ones. The seed
is safe to run again; it will not duplicate records.

### Step 4: Run the application

Open **two terminals**.

Terminal 1, API on <http://localhost:5000>:

``` bash
cd backend
npm run dev
```

Terminal 2, website on <http://localhost:5173>:

``` bash
cd frontend
npm run dev
```

Open <http://localhost:5173> in your browser.

-   Public site: <http://localhost:5173>
-   Admin panel: <http://localhost:5173/admin> (log in with the admin
    account from Step 3)
-   API health check: <http://localhost:5000/api/health>

The Vite dev server forwards `/api` and `/uploads` to the backend, so no
CORS setup is needed locally. If your API runs elsewhere, start the frontend
with `VITE_API_PROXY=http://host:port npm run dev`.

### Try the PDF-to-job workflow

1.  Log in at `/admin`, open **Upload PDF**.
2.  Choose a recruitment notification PDF that contains selectable text and
    press **Upload and create draft**.
3.  A draft opens with the details the system could find, marked
    "auto-suggested, please check". Compare each one with the PDF, correct
    mistakes, and add the official apply link.
4.  Press **Approve & Publish**. Publishing is refused if the organization,
    state or an official source/PDF is missing, or if the last date has
    already passed.

### Production build

``` bash
cd frontend && npm run build      # static files in frontend/dist
cd ../backend && NODE_ENV=production npm start
```

In production set a strong `JWT_SECRET` (the server refuses to start
without one), set `CLIENT_URL` to your exact site address, and serve
`frontend/dist` from a static host with `/api` and `/uploads` proxied to the
API (or set up the host's rewrite rules).

### Run the parser test

``` bash
cd backend
npm run test:parser
```

### Troubleshooting

| Problem | Fix |
| --- | --- |
| `Could not connect to MongoDB` | Start MongoDB or correct `MONGODB_URI`. For Atlas, allow your IP in Network Access. |
| Home page says "Could not load jobs" | The backend is not running, or is not on port 5000. |
| Cannot log in as admin | Run `npm run seed` in `backend/`; check the email and password. |
| `Port 5000 already in use` | Change `PORT` in `backend/.env` and start the frontend with `VITE_API_PROXY=http://localhost:NEWPORT npm run dev`. |
| PDF gives "needs OCR" | The PDF is a scan with no text. Fill the draft in by hand (OCR is not bundled). |

## What is and is not included in this starter

**Included:** public home, job list with filters/search/sort/pagination,
state and UT pages (all 28 states, 8 UTs, plus All India), job detail with
official links and "Not specified in notification" fallbacks, candidate
sign-up/login, saved jobs, report-incorrect-information, admin dashboard with
charts, job CRUD with draft/publish/unpublish/close/archive/verify, PDF upload
with text extraction and review-before-publish, advertisement management
(scheduling, placements, priority, impressions and clicks), reports queue,
editable site pages, user roles, audit log, hourly expiry job, rate limiting,
upload validation (type, size, file signature), and role-based access control.

**Not included yet (planned in the sections above):** OCR for scanned PDFs
(there is a hook in `backend/src/services/ocr/ocr.js`), Cloudinary/S3
storage (uploads use local disk), email/WhatsApp alerts (consent is stored
but nothing is sent), CSV bulk import, logo/favicon/social-link settings,
refresh-token rotation, upload malware scanning, and any automatic collection
of jobs from other websites. Jobs are added by admins only. Uploaded files on
local disk are served publicly under `/uploads`; move them to private object
storage before handling anything sensitive.

## 13. Deployment

-   Deploy the React frontend to Vercel or another static hosting
    provider.
-   Deploy the Express API and background worker to Render, Railway, or
    a suitable server.
-   Use MongoDB Atlas for the production database.
-   Use object storage for PDFs and ad images.
-   Configure production environment variables in the hosting
    dashboards.
-   Set CORS to the exact production frontend domain.
-   Configure HTTPS, health checks, backups, and logs.
-   Test PDF upload, extraction, admin approval, public display, ad
    scheduling, and external apply links after deployment.

## 14. Testing Checklist

### User panel

-   [ ] State and UT pages show the correct jobs.
-   [ ] Government/private filters work.
-   [ ] Search, sorting, and pagination work.
-   [ ] Job details show the correct dates and source.
-   [ ] Official PDF and apply links open correctly.
-   [ ] Expired jobs are not presented as open.
-   [ ] Responsive layout works on mobile and desktop.
-   [ ] Ads appear only in their assigned active placements.

### Admin panel

-   [ ] Only authorized admins can access admin routes.
-   [ ] Admin can create, edit, publish, close, and archive jobs.
-   [ ] PDF upload validation works.
-   [ ] Extracted fields appear as a draft for review.
-   [ ] Admin can correct extracted details before publishing.
-   [ ] Published jobs appear on the public website.
-   [ ] Admin can create, schedule, pause, and edit ads.
-   [ ] Audit logs record important changes.

### Security and operations

-   [ ] Invalid file types and oversized files are rejected.
-   [ ] Unauthorized API requests are blocked.
-   [ ] Secrets are not exposed in frontend code or Git.
-   [ ] Backups and error logging are configured.
-   [ ] Broken or outdated links can be reported and reviewed.

## 15. Recommended Development Phases

  -----------------------------------------------------------------------
  Phase                               Deliverables
  ----------------------------------- -----------------------------------
  1\. Foundation                      Project setup, database,
                                      authentication, roles, responsive
                                      layout

  2\. Public portal                   Home page, state/UT pages, search,
                                      filters, job details

  3\. Admin job management            Job CRUD, draft/publish workflow,
                                      source and apply links

  4\. PDF processing                  PDF upload, text extraction, OCR
                                      fallback, draft generation, admin
                                      review

  5\. Advertisement system            Ad upload, placements, scheduling,
                                      activation, click/impression
                                      tracking

  6\. Live-job operations             Official source directory,
                                      verification workflow, expiry
                                      checks, reporting

  7\. Launch                          Testing, security review,
                                      deployment, monitoring, backups
  -----------------------------------------------------------------------

## 16. Important Disclaimer

This website is an independent job-information platform and is not
automatically affiliated with any government department, recruiting
authority, or private employer. Job information, eligibility, dates,
fees, and application procedures can change. Candidates must read the
official notification and confirm all details on the recruiting
organization's official website before applying. The portal should
promptly correct or remove inaccurate, withdrawn, or expired listings.

------------------------------------------------------------------------

## Future Enhancements

-   Email and WhatsApp job alerts with user consent and compliant
    messaging.
-   Personalized job recommendations.
-   Candidate resume/profile builder.
-   Admit card, answer key, and result notification categories.
-   Multi-language interface (English, Hindi, and selected regional
    languages).
-   Duplicate-job detection and source-change alerts.
-   Employer self-service posting with verification.
-   Analytics for job views, apply-link clicks, and ad performance.
