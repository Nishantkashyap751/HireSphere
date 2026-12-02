import mongoose from 'mongoose';

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    phone: { type: String, trim: true },
    location: { type: String, trim: true },
    bio: { type: String, trim: true },
    profilePicture: { type: String },
    education: [
      {
        institution: String,
        degree: String,
        field: String,
        startYear: String,
        endYear: String,
      },
    ],
    experience: [
      {
        company: String,
        title: String,
        startDate: String,
        endDate: String,
        description: String,
      },
    ],
    skills: [{ type: String, trim: true }],
    certifications: [{ name: String, issuer: String, year: String }],
    projects: [{ title: String, description: String, link: String }],
    resume: { type: String },
    profileLinks: {
      linkedin: { type: String, trim: true },
      github: { type: String, trim: true },
      portfolio: { type: String, trim: true },
    },
    completionPercentage: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('CandidateProfile', candidateProfileSchema);

