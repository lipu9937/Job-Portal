export const STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh',
  'Uttarakhand', 'West Bengal',
];

export const UNION_TERRITORIES = [
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const ALL_INDIA = 'All India';

export const REGIONS = [...STATES, ...UNION_TERRITORIES, ALL_INDIA];

export const CATEGORIES = [
  'Central', 'State', 'PSU', 'Banking', 'Railway', 'Defence', 'Teaching', 'Police',
  'Healthcare', 'IT', 'Engineering', 'Other',
];

export const QUALIFICATIONS = ['10th', '12th', 'ITI', 'Diploma', 'Graduate', 'Postgraduate', 'Other'];

export const EMPLOYMENT_TYPES = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Apprenticeship'];

export const JOB_STATUSES = ['draft', 'pending_review', 'published', 'closed', 'expired', 'archived'];

export const AD_PLACEMENTS = ['homepage_banner', 'sidebar', 'job_list', 'job_detail', 'footer'];

export const NOT_SPECIFIED = 'Not specified in notification';
