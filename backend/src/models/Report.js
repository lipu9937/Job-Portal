import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    jobId: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    contactEmail: { type: String, trim: true, lowercase: true, maxlength: 200 },
    status: { type: String, enum: ['open', 'resolved', 'dismissed'], default: 'open' },
  },
  { timestamps: true }
);

export const Report = mongoose.model('Report', reportSchema);
