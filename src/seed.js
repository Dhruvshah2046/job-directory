import Job from './Job.js';
import { connectDB } from './db.js';
import mongoose from 'mongoose';

// Fictional example listings for local development.
const examples = [
  ['Community Program Coordinator', 'Greenway Collective', 'Environment', 'Mumbai', 'Full-time'],
  ['Youth Outreach Officer', 'Bright Futures Network', 'Education', 'Delhi', 'Full-time'],
  ['Volunteer Manager', 'Community Table', 'Food Security', 'Bengaluru', 'Part-time'],
  ['Education Project Assistant', 'Bright Futures Network', 'Education', 'Pune', 'Contract'],
  ['Habitat Support Officer', 'Greenway Collective', 'Environment', 'Pune', 'Full-time'],
  ['Food Programs Lead', 'Community Table', 'Food Security', 'Hyderabad', 'Full-time'],
  ['Community Learning Assistant', 'Learning Circle', 'Education', 'Mumbai', 'Part-time'],
  ['Sustainability Associate', 'Greenway Collective', 'Environment', 'Hyderabad', 'Contract']
];

try {
  await connectDB();
  for (const [title, organization, cause, city, jobType] of examples) {
    await Job.updateOne({ title, organization }, { $setOnInsert: {
      title, organization, cause, jobType,
      description: `Help deliver ${cause.toLowerCase()} initiatives and support day-to-day projects with local partners.`,
      responsibilities: [
        'Coordinate activities and maintain project schedules.',
        'Work with colleagues and community partners.',
        'Track progress and prepare regular updates.'
      ],
      organizationInfo: `${organization} is a fictional nonprofit focused on ${cause.toLowerCase()} projects.`,
      applyUrl: 'https://example.org/'
    }, $set: { city } }, { upsert: true });
  }
  console.log('Sample jobs are ready. Replace example application links before publishing.');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
