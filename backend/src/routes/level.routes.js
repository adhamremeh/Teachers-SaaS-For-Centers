const { Router } = require("express");
const { asyncHandler } = require("../middleware/asyncHandler");
const { validate } = require("../middleware/validate");
const { authenticate, requireCenter } = require("../middleware/authMiddleware");
const {
  levelIdParamSchema,
  createLevelSchema,
  updateLevelSchema,
} = require("../validators/level_validator/level.schema");
const {
  listLevels,
  createLevel,
  updateLevel,
  deleteLevel,
} = require("../controllers/level_controller/level_controller");

const router = Router();

router.use(authenticate);

router.get("/", asyncHandler(listLevels));
router.post("/", requireCenter, validate({ body: createLevelSchema }), asyncHandler(createLevel));
router.patch(
  "/:id",
  requireCenter,
  validate({ params: levelIdParamSchema, body: updateLevelSchema }),
  asyncHandler(updateLevel)
);
router.delete(
  "/:id",
  requireCenter,
  validate({ params: levelIdParamSchema }),
  asyncHandler(deleteLevel)
);

module.exports = router;
