import express from 'express';
import { createCompany, getMyCompany, getCompanyById, updateCompany } from '../controllers/companyController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { imageUpload } from '../middleware/upload.js';

const router = express.Router();

router.post('/', protect, authorize('recruiter'), imageUpload.single('logo'), createCompany);
router.get('/my', protect, authorize('recruiter'), getMyCompany);
router.get('/:id', getCompanyById);
router.put('/:id', protect, authorize('recruiter'), imageUpload.single('logo'), updateCompany);

export default router;

