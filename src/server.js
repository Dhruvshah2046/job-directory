import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Job from './Job.js';
import { connectDB } from './db.js';

const app = express();
const publicDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
app.use(express.static(publicDir));

app.get('/api/jobs', async (req, res, next) => {
  try {
    const { cause, city, jobType } = req.query;
    const filters = {};
    for (const [key, value] of Object.entries({ cause, city, jobType })) {
      if (typeof value === 'string' && value.trim()) filters[key] = value.trim();
    }
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 6));
    const [jobs, total] = await Promise.all([
      Job.find(filters).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Job.countDocuments(filters)
    ]);
    res.json({ jobs, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (error) { next(error); }
});

app.get('/api/jobs/filters', async (_req, res, next) => {
  try {
    const [causes, cities, jobTypes] = await Promise.all(
      ['cause', 'city', 'jobType'].map(key => Job.distinct(key))
    );
    res.json({ causes: causes.sort(), cities: cities.sort(), jobTypes: jobTypes.sort() });
  } catch (error) { next(error); }
});

app.get('/api/jobs/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ error: 'Job not found' });
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ error: 'Job not found' });
    res.json(job);
  } catch (error) { next(error); }
});

app.get('/jobs/:id', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));
app.get('/apply/:id', (_req, res) => res.sendFile(path.join(publicDir, 'index.html')));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unable to load jobs' });
});

try {
  await connectDB();
  app.listen(process.env.PORT || 3000, () => console.log('Job directory is running'));
} catch (error) {
  console.error('Could not connect to MongoDB:', error.message);
  process.exit(1);
}
