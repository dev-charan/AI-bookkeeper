import multer from "multer";

// Store in memory — we don't need it on disk
// just parse it and save to DB
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB max
  },
  fileFilter: (req, file, cb) => {
    const allowed = ["text/csv", "application/pdf", "application/vnd.ms-excel"];

    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only CSV and PDF files are allowed"));
    }
  },
});
