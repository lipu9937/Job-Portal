import assert from 'node:assert/strict';
import { parseRecruitmentText } from './parser.js';

const sample = `
Odisha Public Service Commission
Recruitment Notification Advt. No. 12/2026
Total Vacancies: 1,250 posts in Odisha
Educational Qualification: Graduate degree from a recognised university
Age limit: 21 to 32 years as on 01/01/2026
Pay Level 8 salary Rs. 47,600 per month
Application fee: Rs. 500 for General, nil for SC/ST
Selection process: Written examination followed by interview
Online application starts from 05 January 2026
Last date to apply: 25/02/2026
Apply online at https://www.example-psc.gov.in/apply
`;

const f = parseRecruitmentText(sample);
assert.equal(f.state, 'Odisha');
assert.equal(f.vacancyCount, 1250);
assert.equal(f.lastDate, '2026-02-25');
assert.equal(f.startDate, '2026-01-05');
assert.equal(f.qualificationLevel, 'Graduate');
assert.equal(f.applyUrl, 'https://www.example-psc.gov.in/apply');
assert.ok(f.applicationFee.includes('500'));

// Nothing should be invented from empty text
assert.deepEqual(parseRecruitmentText(''), {});

console.log('parser tests passed');
