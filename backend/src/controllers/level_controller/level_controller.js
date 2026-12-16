const {
  listLevels: listLevelsService,
  createLevel: createLevelService,
  updateLevel: updateLevelService,
  deleteLevel: deleteLevelService,
} = require("../../services/level_service/level");
const { sendSuccess } = require("../../utils/response");

async function listLevels(req, res) {
  const data = await listLevelsService();
  return sendSuccess(res, data);
}

async function createLevel(req, res) {
  const created = await createLevelService(req.body);
  return sendSuccess(res, created, 201);
}

async function updateLevel(req, res) {
  const updated = await updateLevelService(req.params.id, req.body);
  return sendSuccess(res, updated);
}

async function deleteLevel(req, res) {
  const result = await deleteLevelService(req.params.id);
  return sendSuccess(res, result);
}

module.exports = {
  listLevels,
  createLevel,
  updateLevel,
  deleteLevel,
};
