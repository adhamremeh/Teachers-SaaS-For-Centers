/**
 * Builders for seed content. Every course bank has the same layout, so the
 * assessment templates in index.js can point at bank indexes:
 * 0-2 mcq, 3-5 trueFalse, 6-7 complete, 8-9 essay.
 * trueFalse choices stay "True"/"False" in every language: the API and UI expect those values.
 */
const TF = ["True", "False"];

const mcq = (name, choices, correctAnswer) => ({ type: "mcq", name, choices, correctAnswer });
const tf = (name, correctAnswer) => ({ type: "trueFalse", name, choices: TF, correctAnswer });
/** `wrong` is the answer a seeded student gives when they miss it. */
const complete = (name, correctAnswer, wrong) => ({ type: "complete", name, choices: null, correctAnswer, wrong });
/** `sample` is the model answer seeded students submit. */
const essay = (name, sample) => ({ type: "essay", name, choices: null, correctAnswer: null, sample });

// Lesson mini-quiz items (max 3 per lesson, mcq / trueFalse only).
const mq = (id, type, name, choices, correctAnswer) => ({ id, type, name, choices, correctAnswer });
const mqTf = (id, name, correctAnswer) => mq(id, "trueFalse", name, TF, correctAnswer);

const wikiEn = (p) => `https://en.wikipedia.org/wiki/${p}`;
const wikiAr = (p) => `https://ar.wikipedia.org/wiki/${encodeURIComponent(p)}`;

module.exports = { mcq, tf, complete, essay, mq, mqTf, wikiEn, wikiAr };
