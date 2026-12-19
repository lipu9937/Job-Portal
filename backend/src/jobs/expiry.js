import cron from 'node-cron';
import { Job } from '../models/Job.js';

/** Move published jobs whose last date has passed to "expired". */
export async function expireOldJobs() {
  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const res = await Job.updateMany(
    { status: 'published', lastDate: { $lt: startOfToday } },
    { $set: { status: 'expired' } }
  );
  if (res.modifiedCount) console.log(`Expiry job: marked ${res.modifiedCount} job(s) as expired`);
  return res.modifiedCount;
}

export function startExpiryJob() {
  expireOldJobs().catch((e) => console.error('Expiry job failed:', e.message));
  // Every hour
  cron.schedule('0 * * * *', () => {
    expireOldJobs().catch((e) => console.error('Expiry job failed:', e.message));
  });
}
