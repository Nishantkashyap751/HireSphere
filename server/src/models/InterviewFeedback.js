import mongoose from 'mongoose';

const interviewFeedbackSchema = new mongoose.Schema(
  {
    interviewId: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true },
    interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ratings: {
      technicalKnowledge: { type: Number, min: 0, max: 30, default: 0 },
      problemSolving: { type: Number, min: 0, max: 25, default: 0 },
      communication: { type: Number, min: 0, max: 20, default: 0 },
      practicalSkills: { type: Number, min: 0, max: 15, default: 0 },
      confidenceApproach: { type: Number, min: 0, max: 10, default: 0 },
    },
    totalScore: { type: Number, min: 0, max: 100, default: 0 },
    comments: { type: String },
    recommendation: {
      type: String,
      enum: ['Hire', 'Hold', 'Reject'],
      default: 'Hold',
    },
  },
  { timestamps: true }
);

export default mongoose.model('InterviewFeedback', interviewFeedbackSchema);

