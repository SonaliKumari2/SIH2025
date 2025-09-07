const path = require('path');
const fs = require('fs');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const PROOF_UPLOAD_DIR = path.join(UPLOAD_DIR, 'proofs');

// Ensure directories exist
[UPLOAD_DIR, PROOF_UPLOAD_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// General upload storage
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || '.dat';
    cb(null, `${unique}${ext}`);
  },
});

// Proof upload storage
const proofStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, PROOF_UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname) || '.dat';
    cb(null, `proof-${unique}${ext}`);
  },
});

// General file filter (images only)
const fileFilter = (_req, file, cb) => {
  const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/jpg'];
  if (allowed.includes(file.mimetype)) return cb(null, true);
  cb(new Error('Only image uploads are allowed'));
};

// Proof file filter (images, PDFs, videos)
const proofFileFilter = (_req, file, cb) => {
  const allowed = [
    // Images
    'image/png',
    'image/jpeg',
    'image/webp',
    'image/jpg',
    'image/gif',
    // Documents
    'application/pdf',
    // Videos
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo', // .avi
  ];

  if (allowed.includes(file.mimetype)) {
    return cb(null, true);
  }

  cb(
    new Error(
      'File type not allowed. Supported: JPG, PNG, GIF, PDF, MP4, WebM, MOV, AVI'
    )
  );
};

// General upload middleware
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

// Proof upload middleware
const proofUpload = multer({
  storage: proofStorage,
  fileFilter: proofFileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB for videos/documents
    files: 5, // Maximum 5 files per submission
  },
});

module.exports = {
  upload,
  proofUpload,
  UPLOAD_DIR,
  PROOF_UPLOAD_DIR,
};
