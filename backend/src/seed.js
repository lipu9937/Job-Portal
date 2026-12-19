import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { User } from './models/User.js';
import { Job } from './models/Job.js';
import { Advertisement } from './models/Advertisement.js';
import { Page } from './models/Page.js';
import { makeSlug } from './utils/helpers.js';

const email = (process.env.SEED_ADMIN_EMAIL || 'admin@example.com').toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@12345';

const day = 24 * 60 * 60 * 1000;
const inDays = (n) => new Date(Date.now() + n * day);

// Demo records only. They are clearly fake (example.com links) so nobody mistakes them for real vacancies.
const demoJobs = [
  { title: '[DEMO] Junior Assistant Recruitment', organization: 'Demo State Service Commission', state: 'Odisha', category: 'State', qualificationLevel: 'Graduate', vacancyCount: 120, startDate: inDays(-5), lastDate: inDays(20) },
  { title: '[DEMO] Technical Officer (IT)', organization: 'Demo Central Institute', state: 'Delhi', jobType: 'government', recruitmentLevel: 'central', category: 'IT', qualificationLevel: 'Postgraduate', vacancyCount: 15, startDate: inDays(-2), lastDate: inDays(5) },
  { title: '[DEMO] Software Engineer', organization: 'Demo Tech Pvt Ltd', state: 'Karnataka', jobType: 'private', recruitmentLevel: 'other', category: 'IT', qualificationLevel: 'Graduate', startDate: inDays(-10), lastDate: inDays(30) },
  { title: '[DEMO] Constable Recruitment', organization: 'Demo Police Recruitment Board', state: 'Bihar', category: 'Police', qualificationLevel: '12th', vacancyCount: 800, startDate: inDays(3), lastDate: inDays(40) },
];

async function main() {
  await connectDB();

  let admin = await User.findOne({ email });
  if (!admin) {
    admin = await User.create({ name: 'Site Admin', email, passwordHash: await bcrypt.hash(password, 12), role: 'admin' });
    console.log(`Created admin: ${email}  (password from SEED_ADMIN_PASSWORD, default "ChangeMe@12345" - change it!)`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  if ((await Job.countDocuments({ title: /^\[DEMO\]/ })) === 0) {
    for (const j of demoJobs) {
      await Job.create({
        jobType: 'government', recruitmentLevel: 'state', employmentType: 'Full-time', ...j,
        slug: makeSlug(j.title), status: 'published', publishedAt: new Date(), lastVerifiedAt: new Date(),
        officialSourceUrl: 'https://example.com/careers', applyUrl: 'https://example.com/apply',
        sourceName: 'Demo data', createdBy: admin._id, featured: true,
      });
    }
    console.log(`Created ${demoJobs.length} demo jobs`);
  }

  if ((await Advertisement.countDocuments({ advertiserName: 'Demo Advertiser' })) === 0) {
    await Advertisement.create({
      title: 'Your ad could be here', advertiserName: 'Demo Advertiser', description: 'Sample sponsored banner.',
      ctaText: 'Learn more', destinationUrl: 'https://example.com', placement: 'homepage_banner',
      startAt: inDays(-1), endAt: inDays(60), priority: 1, status: 'active', createdBy: admin._id,
    });
    console.log('Created demo ad');
  }

  const pages = {
    about: ['About Us', 'India Jobs Portal brings government and private job notifications from every state and Union Territory into one place.'],
    contact: ['Contact', 'Write to us at contact@example.com. Edit this page from Admin > Pages.'],
    faq: ['FAQ', 'Q: Can I apply on this site?\nA: No. Every job links to the official application page of the recruiting organization.'],
    terms: ['Terms of Use', 'Replace this text with your terms of use from Admin > Pages.'],
    privacy: ['Privacy Policy', 'Replace this text with your privacy policy from Admin > Pages.'],
    disclaimer: ['Disclaimer', 'This website is an independent job-information platform and is not affiliated with any government department, recruiting authority, or private employer. Job details can change. Always read the official notification and confirm everything on the recruiter\'s official website before applying.'],
  };
  for (const [slug, [title, content]] of Object.entries(pages)) {
    await Page.updateOne({ slug }, { $setOnInsert: { slug, title, content } }, { upsert: true });
  }

  console.log('Seed complete');
  await mongoose.disconnect();
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
