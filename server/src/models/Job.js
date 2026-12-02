import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    responsibilities: { type: String },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Internship', 'Contract', 'Remote'],
      default: 'Full-time',
    },
    experience: { type: String, trim: true },
    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
    },
    requiredSkills: [{ type: String, trim: true }],
    location: { type: String, required: true, trim: true },
    deadline: { type: Date },
    vacancyCount: { type: Number, default: 1, min: 1 },
    status: {
      type: String,
      enum: ['open', 'closed', 'removed'],
      default: 'open',
    },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
    recruiterId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    applicantCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', requiredSkills: 'text' });
jobSchema.index({ location: 1, jobType: 1, status: 1 });

export default mongoose.model('Job', jobSchema);

