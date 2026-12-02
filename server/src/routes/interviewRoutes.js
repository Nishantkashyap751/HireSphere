import express from 'express';
import { scheduleInterview, getMyInterviews, updateInterview } from '../controllers/interviewController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.post('/', protect, authorize('recruiter'), scheduleInterview);
router.get('/my', protect, getMyInterviews);
router.put('/:id', protect, authorize('recruiter'), updateInterview);

export default router;

