const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { getHealth } = require("../controllers/health_controller");

const router = Router();

router.get("/", asyncHandler(getHealth));

module.exports = router;
