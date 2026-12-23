const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Resolve upload dir relative to the server root (not cwd)
const SERVER_ROOT = path.resolve(__dirname, "..");
const UPLOAD_DIR = path.join(SERVER_ROOT, "uploads", "user_profiles");

// Ensure directory exists at startup
if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_MIME = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif"
]);

const MAX_FILE_SIZE = 3 * 1024 * 1024; // 3 MB

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const userId = String(req.user?._id || "unknown");
        const ext = path.extname(file.originalname).toLowerCase() || ".jpg";
        // short random suffix avoids collisions & cache busting
        const suffix = crypto.randomBytes(6).toString("hex");
        cb(null, `${userId}_${suffix}${ext}`);
    }
});

function fileFilter(req, file, cb) {
    if (!ALLOWED_MIME.has(file.mimetype)) {
        return cb(
            new Error(
                "Unsupported file type. Please upload a JPG, PNG, WEBP or GIF image."
            )
        );
    }
    cb(null, true);
}

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: MAX_FILE_SIZE,
        files: 1
    }
});

module.exports = {
    upload,
    UPLOAD_DIR,
    MAX_FILE_SIZE,
    ALLOWED_MIME
};