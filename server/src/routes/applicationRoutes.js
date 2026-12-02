import express from 'express';
import { applyToJob, getMyApplications, getJobApplications, updateApplicationStatus } from '../controllers/applicationController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { resumeUpload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('candidate'), resumeUpload.single('resume'), applyToJob);
router.get('/my', protect, authorize('candidate'), getMyApplications);
router.get('/job/:jobId', protect, authorize('recruiter', 'admin'), getJobApplications);
router.patch('/:id/status', protect, authorize('recruiter'), updateApplicationStatus);

export default router;

