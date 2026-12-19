# Database schema (MongoDB / Mongoose)

Models live in `backend/src/models/`.

- **User**: name, email (unique), passwordHash (bcrypt, never returned), role (`user|editor|admin`), isActive, alertStates, alertCategories, alertConsent.
- **Job**: title, slug (unique), organization, jobType, recruitmentLevel, state, district, category, employmentType, location, vacancyCount, qualification, qualificationLevel, ageLimit, salary, experience, eligibility, applicationFee, selectionProcess, importantInstructions, notificationReference, startDate, lastDate, status (`draft|pending_review|published|closed|expired|archived`), featured, urgent, notificationPdfUrl, officialSourceUrl, applyUrl, sourceName, lastVerifiedAt, publishedAt, createdBy, and a `pdf` sub-document (originalName, storedName, sizeBytes, uploadedAt, extractionStatus, extractedFields, note).
- **Advertisement**: title, advertiserName, description, ctaText, imageUrl, destinationUrl, placement (`homepage_banner|sidebar|job_list|job_detail|footer`), startAt, endAt, priority, status (`active|paused|archived`), impressions, clicks, createdBy.
- **SavedJob**: userId, jobId (unique pair).
- **AuditLog**: adminId, adminEmail, action, entityType, entityId, changes.
- **Report**: jobId, message, contactEmail, status (`open|resolved|dismissed`).
- **Page**: slug (unique), title, content (plain text), updatedBy.

`applicationStatus` (open / closing_soon / upcoming / closed / check_notification) is computed at read time from `status`, `startDate` and `lastDate`; it is not stored. A published job with no last date is shown as "check notification" because its window cannot be verified.
