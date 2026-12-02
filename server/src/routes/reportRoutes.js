import express from 'express';
import { createReport, getReports, resolveReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.post('/', protect, createReport);
router.get('/', protect, authorize('admin'), getReports);
router.patch('/:id/resolve', protect, authorize('admin'), resolveReport);

export default router;

