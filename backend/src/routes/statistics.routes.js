const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { authenticate, requireTeacher, requireCenter, requireStudent } = require("../middleware/authMiddleware");
const {
  getStatistics,
  getCenterStatistics,
  getMyStatistics,
} = require("../controllers/statistics_controller/statistics_controller");

const router = Router();

router.get("/", authenticate, requireTeacher, asyncHandler(getStatistics));
router.get("/center", authenticate, requireCenter, asyncHandler(getCenterStatistics));
router.get("/me", authenticate, requireStudent, asyncHandler(getMyStatistics));

module.exports = router;
