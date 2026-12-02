import express from 'express';
import { getMyProfile, updateMyProfile, uploadResume, uploadProfilePicture, getCandidateById, parseResume } from '../controllers/candidateController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { imageUpload, resumeUpload } from '../middleware/upload.js';

const router = express.Router();

router.get('/me', protect, authorize('candidate'), getMyProfile);
router.put('/me', protect, authorize('candidate'), updateMyProfile);
router.post('/me/resume', protect, authorize('candidate'), resumeUpload.single('resume'), uploadResume);
router.post('/me/parse-resume', protect, authorize('candidate'), resumeUpload.single('resume'), parseResume);
router.post('/me/picture', protect, authorize('candidate'), imageUpload.single('picture'), uploadProfilePicture);
router.get('/:userId', protect, authorize('recruiter', 'admin'), getCandidateById);

export default router;

