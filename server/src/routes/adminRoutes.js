import express from 'express';
import { getPlatformStats, getAllUsers, updateUserStatus, getAllCompanies, verifyCompany, getAllJobs, moderateJob, getActivityLogs } from '../controllers/adminController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/status', updateUserStatus);
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/verify', verifyCompany);
router.get('/jobs', getAllJobs);
router.patch('/jobs/:id/moderate', moderateJob);
router.get('/logs', getActivityLogs);

export default router;

