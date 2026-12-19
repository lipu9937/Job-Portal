import { z } from 'zod';
import { AD_PLACEMENTS, JOB_STATUSES } from '../utils/constants.js';

const httpUrl = z
  .string()
  .trim()
  .url()
  .refine((u) => /^https?:\/\//i.test(u), 'URL must start with http:// or https://');

const optionalUrl = z.union([httpUrl, z.literal('')]).optional();
// A notification PDF is either an external https link or a file we stored ourselves.
const pdfUrl = z
  .union([httpUrl, z.literal(''), z.string().regex(/^\/uploads\/pdfs\/[A-Za-z0-9._-]+\.pdf$/, 'Invalid PDF path')])
  .optional();
const optionalDate = z.preprocess((v) => (v === '' || v === null ? undefined : v), z.coerce.date().optional());

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

export const jobSchema = z
  .object({
    title: z.string().trim().min(3).max(300),
    organization: z.string().trim().max(200).optional(),
    jobType: z.enum(['government', 'private']).optional(),
    recruitmentLevel: z.enum(['central', 'state', 'other']).optional(),
    state: z.string().trim().max(100).optional(),
    district: z.string().trim().max(100).optional(),
    category: z.string().trim().max(60).optional(),
    employmentType: z.string().trim().max(40).optional(),
    location: z.string().trim().max(200).optional(),
    vacancyCount: z.preprocess((v) => (v === '' || v === null ? undefined : v), z.coerce.number().int().min(0).optional()),
    qualification: z.string().trim().max(500).optional(),
    qualificationLevel: z.string().trim().max(40).optional(),
    ageLimit: z.string().trim().max(200).optional(),
    salary: z.string().trim().max(200).optional(),
    experience: z.string().trim().max(200).optional(),
    eligibility: z.string().trim().max(3000).optional(),
    applicationFee: z.string().trim().max(500).optional(),
    selectionProcess: z.string().trim().max(1000).optional(),
    importantInstructions: z.string().trim().max(3000).optional(),
    notificationReference: z.string().trim().max(200).optional(),
    startDate: optionalDate,
    lastDate: optionalDate,
    status: z.enum(JOB_STATUSES).optional(),
    featured: z.boolean().optional(),
    urgent: z.boolean().optional(),
    notificationPdfUrl: pdfUrl,
    officialSourceUrl: optionalUrl,
    applyUrl: optionalUrl,
    sourceName: z.string().trim().max(200).optional(),
  })
  .strict();

export const jobUpdateSchema = jobSchema.partial();

export const adSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    advertiserName: z.string().trim().min(2).max(150),
    description: z.string().trim().max(400).optional(),
    ctaText: z.string().trim().max(40).optional(),
    imageUrl: z.string().trim().max(500).optional(),
    destinationUrl: httpUrl,
    placement: z.enum(AD_PLACEMENTS),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    priority: z.coerce.number().int().min(0).max(1000).optional(),
    status: z.enum(['active', 'paused', 'archived']).optional(),
  })
  .strict()
  .refine((a) => a.endAt > a.startAt, { message: 'endAt must be after startAt', path: ['endAt'] });

export const adUpdateSchema = z
  .object({
    title: z.string().trim().min(2).max(150),
    advertiserName: z.string().trim().min(2).max(150),
    description: z.string().trim().max(400),
    ctaText: z.string().trim().max(40),
    imageUrl: z.string().trim().max(500),
    destinationUrl: httpUrl,
    placement: z.enum(AD_PLACEMENTS),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
    priority: z.coerce.number().int().min(0).max(1000),
    status: z.enum(['active', 'paused', 'archived']),
  })
  .partial()
  .strict();

export const reportSchema = z.object({
  message: z.string().trim().min(5).max(1000),
  contactEmail: z.union([z.string().trim().email(), z.literal('')]).optional(),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2).max(150),
  content: z.string().max(20000),
});

export const preferencesSchema = z.object({
  alertStates: z.array(z.string().max(100)).max(40).optional(),
  alertCategories: z.array(z.string().max(60)).max(20).optional(),
  alertConsent: z.boolean().optional(),
});
