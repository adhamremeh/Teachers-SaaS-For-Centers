const { makeAssessmentRouter } = require("./assessment.routes.factory");
const { updateQuizSchema } = require("../validators/assessment_validator/assessment.schema");

module.exports = makeAssessmentRouter("quiz", updateQuizSchema);
