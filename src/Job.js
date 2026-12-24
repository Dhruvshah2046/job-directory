import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  organization: { type: String, required: true, trim: true },
  cause: { type: String, required: true, trim: true },
  city: { type: String, required: true, trim: true },
  jobType: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  responsibilities: [String],
  organizationInfo: { type: String, required: true },
  applyUrl: { type: String, required: true },
  salary: String
}, { timestamps: true });

export default mongoose.model('Job', jobSchema);
