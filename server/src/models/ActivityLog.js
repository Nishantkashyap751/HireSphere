import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    action: { type: String, required: true },
    entityType: { type: String, required: true },
    entityId: { type: mongoose.Schema.Types.ObjectId },
  },
  { timestamps: { createdAt: 'timestamp', updatedAt: false } }
);

export default mongoose.model('ActivityLog', activityLogSchema);

