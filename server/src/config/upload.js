const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
    ALLOWED_IMAGE_MIME_TYPES,
    ALLOWED_IMAGE_EXTENSIONS,
    MAX_UPLOAD_SIZE_BYTES,
} = require('../utils/constants');
const { createHttpError } = require('../utils/httpError');

const uploadDir = path.resolve(__dirname, '../../uploads');

const ensureUploadDir = () => {
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }
    return uploadDir;
};

ensureUploadDir();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const safeExt = path.extname(file.originalname).toLowerCase();
        cb(null, uniqueSuffix + safeExt);
    },
});

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const mime = (file.mimetype || '').toLowerCase();

    if (ALLOWED_IMAGE_MIME_TYPES.has(mime) && ALLOWED_IMAGE_EXTENSIONS.has(ext)) {
        return cb(null, true);
    }

    return cb(createHttpError(400, 'Only JPG, PNG, WebP, and GIF image files are allowed.'));
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_UPLOAD_SIZE_BYTES,
    },
});

module.exports = {
    uploadDir,
    ensureUploadDir,
    upload,
};
