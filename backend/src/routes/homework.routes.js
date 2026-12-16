const { makeAssessmentRouter } = require("./assessment.routes.factory");
const { updateHomeworkSchema } = require("../validators/assessment_validator/assessment.schema");

module.exports = makeAssessmentRouter("homework", updateHomeworkSchema);
