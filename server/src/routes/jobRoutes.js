import express from 'express';
import { createJob, getJobs, getJobById, updateJob, deleteJob, getMyJobs, toggleSaveJob, getSavedJobs, getRecruiterAnalytics } from '../controllers/jobController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.get('/', getJobs);
router.get('/my', protect, authorize('recruiter'), getMyJobs);
router.get('/analytics', protect, authorize('recruiter'), getRecruiterAnalytics);
router.get('/saved', protect, authorize('candidate'), getSavedJobs);
router.get('/:id', getJobById);
router.post('/', protect, authorize('recruiter'), createJob);
router.put('/:id', protect, authorize('recruiter'), updateJob);
router.delete('/:id', protect, authorize('recruiter', 'admin'), deleteJob);
router.post('/:id/save', protect, authorize('candidate'), toggleSaveJob);

export default router;

