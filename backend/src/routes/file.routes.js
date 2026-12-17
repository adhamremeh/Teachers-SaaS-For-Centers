const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, denyCenter, requireTeacher } = require("../middleware/authMiddleware");
const {
  uploadUrlSchema,
  downloadUrlQuerySchema,
} = require("../validators/file_validator/file.schema");
const {
  getUploadUrl,
  getDownloadUrl,
} = require("../controllers/file_controller/file_controller");

const router = Router();

router.use(authenticate, denyCenter);

// Teacher (Admin) generates Presigned PUT URL for direct-to-MinIO uploads
router.post(
  "/upload-url",
  requireTeacher,
  validate({ body: uploadUrlSchema }),
  asyncHandler(getUploadUrl)
);

// Authenticated users generate Presigned GET URL for viewing/downloading files
router.get(
  "/download-url",
  validate({ query: downloadUrlQuerySchema }),
  asyncHandler(getDownloadUrl)
);

module.exports = router;
