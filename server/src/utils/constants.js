const DEPARTMENT_MAPPING = {
    'Road': 'Transportation',
    'Roads & Infrastructure': 'Transportation',
    'Water': 'Public Works',
    'Electricity': 'Public Works',
    'Garbage': 'Sanitation',
    'Public Safety': 'Police',
    'Other': 'Other',
};

const ISSUE_CATEGORIES = Object.keys(DEPARTMENT_MAPPING);

const ISSUE_STATUSES = ['New', 'In Progress', 'Resolved'];

const ROLES = {
    CITIZEN: 'Citizen',
    ADMIN: 'Admin',
};

const ALLOWED_IMAGE_MIME_TYPES = new Set([
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
]);

const ALLOWED_IMAGE_EXTENSIONS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);

const MAX_UPLOAD_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

module.exports = {
    DEPARTMENT_MAPPING,
    ISSUE_CATEGORIES,
    ISSUE_STATUSES,
    ROLES,
    ALLOWED_IMAGE_MIME_TYPES,
    ALLOWED_IMAGE_EXTENSIONS,
    MAX_UPLOAD_SIZE_BYTES,
};
