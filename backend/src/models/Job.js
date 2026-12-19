import mongoose from 'mongoose';
import { JOB_STATUSES } from '../utils/constants.js';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 300 },
    slug: { type: String, required: true, unique: true, index: true },
    organization: { type: String, trim: true, default: '' },
    jobType: { type: String, enum: ['government', 'private'], default: 'government' },
    recruitmentLevel: { type: String, enum: ['central', 'state', 'other'], default: 'state' },
    state: { type: String, trim: true, default: '' },
    district: { type: String, trim: true, default: '' },
    category: { type: String, trim: true, default: 'Other' },
    employmentType: { type: String, trim: true, default: 'Full-time' },
    location: { type: String, trim: true, default: '' },
    vacancyCount: { type: Number, min: 0 },
    qualification: { type: String, trim: true, default: '' },
    qualificationLevel: { type: String, trim: true, default: '' },
    ageLimit: { type: String, trim: true, default: '' },
    salary: { type: String, trim: true, default: '' },
    experience: { type: String, trim: true, default: '' },
    eligibility: { type: String, trim: true, default: '' },
    applicationFee: { type: String, trim: true, default: '' },
    selectionProcess: { type: String, trim: true, default: '' },
    importantInstructions: { type: String, trim: true, default: '' },
    notificationReference: { type: String, trim: true, default: '' },
    startDate: { type: Date },
    lastDate: { type: Date },
    status: { type: String, enum: JOB_STATUSES, default: 'draft', index: true },
    featured: { type: Boolean, default: false },
    urgent: { type: Boolean, default: false },
    notificationPdfUrl: { type: String, default: '' },
    officialSourceUrl: { type: String, default: '' },
    applyUrl: { type: String, default: '' },
    sourceName: { type: String, trim: true, default: '' },
    lastVerifiedAt: { type: Date },
    // PDF-to-draft workflow bookkeeping
    pdf: {
      originalName: String,
      storedName: String,
      sizeBytes: Number,
      uploadedAt: Date,
      extractionStatus: { type: String, enum: ['none', 'done', 'needs_ocr', 'failed'], default: 'none' },
      extractedTextLength: Number,
      extractedFields: [String],
      note: String,
    },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', organization: 'text' });
jobSchema.index({ state: 1, jobType: 1, status: 1 });
jobSchema.index({ lastDate: 1 });

export const Job = mongoose.model('Job', jobSchema);
