import express from 'express';
import { submitFeedback, getFeedbackByInterview } from '../controllers/feedbackController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.post('/', protect, authorize('recruiter'), submitFeedback);
router.get('/interview/:interviewId', protect, getFeedbackByInterview);

export default router;

