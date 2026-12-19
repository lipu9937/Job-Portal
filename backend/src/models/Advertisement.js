import mongoose from 'mongoose';
import { AD_PLACEMENTS } from '../utils/constants.js';

const adSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    advertiserName: { type: String, required: true, trim: true, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 400, default: '' },
    ctaText: { type: String, trim: true, maxlength: 40, default: 'Learn more' },
    imageUrl: { type: String, default: '' },
    destinationUrl: { type: String, required: true },
    placement: { type: String, enum: AD_PLACEMENTS, required: true, index: true },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true },
    priority: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'paused', 'archived'], default: 'active', index: true },
    impressions: { type: Number, default: 0 },
    clicks: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export const Advertisement = mongoose.model('Advertisement', adSchema);
