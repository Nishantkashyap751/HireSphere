import multer from 'multer';

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed'), false);
  }
};

const pdfOnlyFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for resumes'), false);
  }
};

const limits = { fileSize: 5 * 1024 * 1024 }; // 5MB max

export const imageUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: imageFilter,
  limits,
});

export const resumeUpload = multer({
  storage: multer.memoryStorage(),
  fileFilter: pdfOnlyFilter,
  limits,
});
