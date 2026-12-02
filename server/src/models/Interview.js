import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
    interviewerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    round: { type: Number, default: 1 },
    date: { type: Date, required: true },
    time: { type: String, required: true },
    interviewType: {
      type: String,
      enum: ['Online', 'In-Person', 'Phone'],
      default: 'Online',
    },
    meetingLink: { type: String },
    status: {
      type: String,
      enum: ['Scheduled', 'Rescheduled', 'Completed', 'Cancelled'],
      default: 'Scheduled',
    },
    notes: { type: String },
  },
  { timestamps: true }
);

export default mongoose.model('Interview', interviewSchema);

