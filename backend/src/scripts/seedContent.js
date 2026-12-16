/**
 * Static seed content: 3 courses (one per secondary level).
 * Lesson `types` decide which sections the seed builds (see seed.js `buildSections`).
 * YouTube IDs and links were verified (oEmbed 200 / HTTP 200).
 * Plain text only; PDF text is ASCII.
 */

const TF = ["True", "False"];
const wiki = (p) => `https://en.wikipedia.org/wiki/${p}`;

// Same section-type sets per lesson position: distinct within a course, each type used >= 2 times.
const T = {
  1: ["summary", "video", "image", "link"],
  2: ["richText", "video", "file", "audio"],
  3: ["summary", "video", "file", "link"],
  4: ["richText", "image", "audio", "file"],
  5: ["summary", "richText", "video", "image", "audio"],
  6: ["richText", "link", "file", "image"],
};

// Bank layout is identical per course: 0-3 mcq, 4-6 trueFalse, 7-8 complete, 9-10 essay.
const mcq = (name, choices, correctAnswer) => ({ type: "mcq", name, choices, correctAnswer });
const tf = (name, correctAnswer) => ({ type: "trueFalse", name, choices: TF, correctAnswer });
const complete = (name, correctAnswer) => ({ type: "complete", name, choices: null, correctAnswer });
const essay = (name, sample) => ({ type: "essay", name, choices: null, correctAnswer: null, sample });
const mq = (id, type, name, choices, correctAnswer) => ({ id, type, name, choices, correctAnswer });
const mqTf = (id, name, correctAnswer) => mq(id, "trueFalse", name, TF, correctAnswer);

// Assessments (same shape per course): bank indexes + maxPoints. Timing is set in seed.js.
const QUIZZES = [
  { name: "Quiz 1: Warm-up Check", timing: "closed", duration: 20, questions: [[0, 1], [1, 2], [2, 1], [4, 1], [6, 1]], showGrades: true },
  { name: "Quiz 2: Core Skills", timing: "open", duration: 30, questions: [[3, 2], [5, 1], [7, 2], [9, 5]], showGrades: true },
  { name: "Quiz 3: Challenge Round", timing: "upcoming", duration: 45, questions: [[1, 2], [8, 2], [10, 4], [2, 1]], showGrades: false },
];
const HOMEWORKS = [
  { name: "Homework 1: Practice Set", timing: "closed", questions: [[0, 1], [3, 2], [5, 1], [8, 2], [10, 4]] },
  { name: "Homework 2: Mixed Problems", timing: "open", allowLate: true, questions: [[1, 1], [2, 1], [4, 1], [7, 3]] },
  { name: "Homework 3: Open Review", timing: "noDeadline", questions: [[3, 2], [6, 1], [9, 5], [0, 1], [5, 1]] },
];

const COURSES = [
  {
    level: "1st Secondary",
    name: "Algebra & Trigonometry Foundations",
    description: "Complex numbers, quadratic equations, and the basics of trigonometry for 1st Secondary.",
    studentEmails: ["youssef@student.edu", "mariam@student.edu"],
    lessons: [
      {
        name: "Complex Numbers Basics", types: T[1],
        summary: "The imaginary unit i satisfies i^2 = -1. A complex number is a + bi, where a is the real part and b the imaginary part.",
        video: "SP-YJe7Vldo", image: "complexPlane", link: [wiki("Complex_number"), "Complex numbers (Wikipedia)"],
        problems: ["Simplify i^5.", "Write (3 + 2i) in the form a + bi and name a and b.", "Find i^10."],
        mini: [mq("q1", "mcq", "What is i^2?", ["1", "-1", "i", "0"], "-1"), mqTf("q2", "i^4 = 1", "True")],
      },
      {
        name: "Operations on Complex Numbers", types: T[2],
        notes: "Add and subtract the real and imaginary parts separately. To multiply, expand and use i^2 = -1. To divide, multiply the top and bottom by the conjugate of the denominator.",
        video: "Yddjxj49C_M", problems: ["(2 + 3i)(1 - i)", "(4 + 2i) / (1 + i)", "Find the conjugate of 5 - 7i."],
        mini: [mq("q1", "mcq", "(2 + 3i) + (1 - i) = ?", ["3 + 2i", "3 + 4i", "1 + 2i", "3 + i"], "3 + 2i"), mqTf("q2", "The conjugate of 3 - 4i is 3 + 4i.", "True")],
      },
      {
        name: "Quadratic Equations and the Discriminant", types: T[3],
        summary: "For ax^2 + bx + c = 0 the discriminant is D = b^2 - 4ac. D > 0: two real roots. D = 0: one repeated root. D < 0: two complex roots.",
        video: "6fU9ZgwbU74", link: [wiki("Quadratic_equation"), "Quadratic equation (Wikipedia)"],
        problems: ["Find the discriminant of x^2 - 6x + 9.", "Solve x^2 + 2x - 8 = 0.", "For what k does x^2 + kx + 4 = 0 have equal roots?"],
        mini: [],
      },
      {
        name: "Relation Between Roots and Coefficients", types: T[4],
        notes: "If r1 and r2 are the roots of ax^2 + bx + c = 0, then r1 + r2 = -b/a and r1 * r2 = c/a. This lets you build an equation from its roots.",
        image: "parabola", problems: ["Find the sum and product of the roots of 2x^2 - 8x + 6 = 0.", "Form the equation whose roots are 3 and -2.", "If one root of x^2 - 5x + k = 0 is 2, find k."],
        mini: [mq("q1", "mcq", "For x^2 - 5x + 6 = 0, what is the sum of the roots?", ["5", "-5", "6", "-6"], "5"), mqTf("q2", "The product of the roots of ax^2 + bx + c = 0 is c/a.", "True")],
      },
      {
        name: "Trig Ratios and the Unit Circle", types: T[5],
        summary: "On the unit circle the point at angle theta is (cos theta, sin theta). The common angles 30, 45 and 60 degrees give exact values.",
        notes: "sin 30 = 1/2, cos 60 = 1/2, sin 45 = cos 45 = sqrt(2)/2. Memorise the first quadrant and use symmetry for the rest.",
        video: "57VrEiEPD1I", image: "unitCircle", problems: ["Find sin 150 degrees.", "Find cos 300 degrees.", "Find tan 45 degrees."],
        mini: [mq("q1", "mcq", "sin 30 degrees = ?", ["1/2", "sqrt(3)/2", "1", "0"], "1/2"), mqTf("q2", "On the unit circle the x-coordinate equals cos(theta).", "True")],
      },
      {
        name: "Trigonometric Identities", types: T[6], hidden: true,
        notes: "Pythagorean identity: sin^2(x) + cos^2(x) = 1. Dividing by cos^2(x) gives 1 + tan^2(x) = sec^2(x).",
        link: [wiki("Trigonometric_identity"), "Trigonometric identities (Wikipedia)"], image: "unitCircle",
        problems: ["Prove that 1 - sin^2(x) = cos^2(x).", "Simplify (1 - cos x)(1 + cos x).", "Show tan x * cos x = sin x."],
        mini: [],
      },
    ],
    bank: [
      mcq("Simplify i^3.", ["i", "-i", "1", "-1"], "-i"),
      mcq("The discriminant of x^2 - 4x + 4 = 0 is:", ["0", "4", "-4", "8"], "0"),
      mcq("sin 90 degrees equals:", ["0", "1", "1/2", "-1"], "1"),
      mcq("If the roots of x^2 - 7x + 10 = 0 are r1 and r2, then r1 + r2 =", ["7", "-7", "10", "-10"], "7"),
      tf("A quadratic with a negative discriminant has two distinct real roots.", "False"),
      tf("The conjugate of 2 + 3i is 2 - 3i.", "True"),
      tf("cos^2(x) + sin^2(x) = 1 for every real x.", "True"),
      complete("The discriminant of ax^2 + bx + c is ____.", "b^2 - 4ac"),
      complete("The value of i^2 is ____.", "-1"),
      essay("Explain how the sign of the discriminant tells you the nature of the roots of a quadratic equation.", "If D > 0 there are two real roots, if D = 0 one repeated real root, and if D < 0 two complex conjugate roots."),
      essay("Show how the sum and product of the roots of x^2 - 5x + 6 = 0 can be found without solving it.", "Sum = -b/a = 5 and product = c/a = 6, read straight from the coefficients."),
    ],
  },
  {
    level: "2nd Secondary",
    name: "Calculus Foundations: Limits & Derivatives",
    description: "Limits, continuity, and the first steps of differentiation for 2nd Secondary.",
    studentEmails: ["karim@student.edu", "nour@student.edu"],
    lessons: [
      {
        name: "Limits Graphically", types: T[1],
        summary: "The limit of f(x) as x approaches a is the value the graph approaches from both sides, even if f(a) itself is undefined.",
        video: "riXcZT2ICjA", image: "tangent", link: [wiki("Limit_(mathematics)"), "Limit of a function (Wikipedia)"],
        problems: ["Sketch f(x) = (x^2 - 1)/(x - 1) and find the limit as x approaches 1.", "Read the left and right limits from a given graph.", "Explain when a two-sided limit does not exist."],
        mini: [mq("q1", "mcq", "lim x->2 of (x + 3) = ?", ["5", "2", "3", "does not exist"], "5"), mqTf("q2", "A limit can exist even when f(a) is undefined.", "True")],
      },
      {
        name: "Limits Algebraically: Factoring and Conjugates", types: T[2],
        notes: "If direct substitution gives 0/0, factor and cancel, or multiply by the conjugate when square roots appear. Then substitute again.",
        video: "YNstP0ESndU", problems: ["lim x->3 (x^2 - 9)/(x - 3)", "lim x->0 (sqrt(x + 4) - 2)/x", "lim x->1 (x^3 - 1)/(x - 1)"],
        mini: [mq("q1", "mcq", "lim x->3 of (x^2 - 9)/(x - 3) = ?", ["6", "0", "3", "9"], "6"), mqTf("q2", "0/0 means the limit does not exist.", "False")],
      },
      {
        name: "Limits at Infinity", types: T[3],
        summary: "For a rational function compare the degrees of the numerator and denominator. Equal degrees give the ratio of leading coefficients.",
        video: "NmLljBAg82o", link: ["https://www.khanacademy.org/math/calculus-1", "Khan Academy: Calculus 1"],
        problems: ["lim x->infinity (3x^2 + 1)/(x^2 - 5)", "lim x->infinity 1/x", "lim x->infinity (2x + 1)/(x^2 + 3)"],
        mini: [],
      },
      {
        name: "Continuity", types: T[4],
        notes: "f is continuous at a when f(a) exists, the limit as x approaches a exists, and the two are equal. Jump, hole and infinite discontinuities break one of these.",
        image: "parabola", problems: ["Is f(x) = (x^2 - 4)/(x - 2) continuous at x = 2?", "Find k so that a piecewise function is continuous at x = 1.", "Classify the discontinuity of 1/(x - 3) at x = 3."],
        mini: [mqTf("q1", "A polynomial is continuous everywhere.", "True"), mq("q2", "mcq", "Which condition is NOT required for continuity at a?", ["f is differentiable at a", "f(a) exists", "the limit at a exists", "limit equals f(a)"], "f is differentiable at a")],
      },
      {
        name: "Derivative from First Principles", types: T[5],
        summary: "f'(x) = lim h->0 (f(x + h) - f(x))/h. It is the slope of the tangent line at x.",
        notes: "Example: for f(x) = x^2, (x + h)^2 - x^2 = 2xh + h^2, so f'(x) = lim (2x + h) = 2x.",
        video: "alUkVWVEP10", image: "tangent", problems: ["Find f'(x) for f(x) = 3x from first principles.", "Find f'(x) for f(x) = x^2 + x.", "Find the slope of y = x^2 at x = 3."],
        mini: [mq("q1", "mcq", "The derivative of x^2 is:", ["2x", "x", "x^2", "2"], "2x"), mqTf("q2", "The derivative measures the slope of the tangent line.", "True")],
      },
      {
        name: "Differentiation Rules", types: T[6], hidden: true,
        notes: "Power rule: d/dx x^n = n x^(n-1). Product rule: (uv)' = u'v + uv'. Quotient rule: (u/v)' = (u'v - uv')/v^2.",
        link: [wiki("Derivative"), "Derivative (Wikipedia)"], image: "tangent",
        problems: ["Differentiate 5x^4 - 3x + 2.", "Differentiate x^2 * sin x.", "Differentiate (x + 1)/(x - 1)."],
        mini: [],
      },
    ],
    bank: [
      mcq("lim x->4 of (x^2 - 16)/(x - 4) equals:", ["8", "0", "4", "16"], "8"),
      mcq("The derivative of x^3 is:", ["3x^2", "x^2", "3x", "x^3"], "3x^2"),
      mcq("lim x->infinity of 1/x equals:", ["0", "1", "infinity", "-1"], "0"),
      mcq("The slope of the tangent to y = x^2 at x = 2 is:", ["4", "2", "8", "1"], "4"),
      tf("If f is differentiable at a, then f is continuous at a.", "True"),
      tf("lim x->0 of sin(x)/x does not exist.", "False"),
      tf("The derivative of a constant is the constant itself.", "False"),
      complete("The derivative of x^2 is ____.", "2x"),
      complete("lim x->infinity of (3x + 1)/(x - 2) equals ____.", "3"),
      essay("Explain the three conditions for a function to be continuous at a point.", "f(a) is defined, the limit as x approaches a exists, and the limit equals f(a)."),
      essay("Describe in your own words what the derivative of a function represents.", "It is the instantaneous rate of change, the slope of the tangent line at each point."),
    ],
  },
  {
    level: "3rd Secondary",
    name: "Integration & Differential Equations",
    description: "Integration techniques, areas and volumes, and first-order differential equations for 3rd Secondary.",
    studentEmails: ["omar@student.edu", "sara@student.edu", "ali@student.edu"],
    lessons: [
      {
        name: "Indefinite Integrals", types: T[1],
        summary: "An indefinite integral is the family of antiderivatives F(x) + C. Power rule: the integral of x^n is x^(n+1)/(n+1) + C for n not equal to -1.",
        video: "o75AqTInKDU", image: "areaUnderCurve", link: [wiki("Integral"), "Integral (Wikipedia)"],
        problems: ["Integrate 3x^2 + 2x.", "Integrate (x + 1)^2.", "Find f(x) if f'(x) = 4x and f(0) = 5."],
        mini: [mq("q1", "mcq", "The integral of 2x dx is:", ["x^2 + C", "2 + C", "2x^2 + C", "x + C"], "x^2 + C"), mqTf("q2", "The constant C is not needed in an indefinite integral.", "False")],
      },
      {
        name: "Integration by Substitution", types: T[2],
        notes: "Choose u = g(x) so that du = g'(x) dx appears in the integrand. Rewrite, integrate in u, then substitute back.",
        video: "sdYdnpYn-1o", problems: ["Integrate 2x * (x^2 + 1)^3 dx.", "Integrate cos(3x) dx.", "Integrate x * e^(x^2) dx."],
        mini: [mq("q1", "mcq", "For the integral of 2x(x^2 + 1)^3 dx a good substitution is:", ["u = x^2 + 1", "u = 2x", "u = x", "u = (x^2 + 1)^3"], "u = x^2 + 1"), mqTf("q2", "After substituting you must convert dx into du.", "True")],
      },
      {
        name: "Integration by Parts", types: T[3],
        summary: "Integration by parts: the integral of u dv equals uv minus the integral of v du. Choose u so that it becomes simpler when differentiated.",
        video: "sWSLLO3DS1I", link: [wiki("Integration_by_parts"), "Integration by parts (Wikipedia)"],
        problems: ["Integrate x * e^x dx.", "Integrate x * cos x dx.", "Integrate ln x dx."],
        mini: [],
      },
      {
        name: "Definite Integrals and Area", types: T[4],
        notes: "The definite integral from a to b of f(x) dx equals F(b) - F(a). It gives the signed area between the curve and the x-axis.",
        image: "areaUnderCurve", problems: ["Evaluate the integral from 0 to 2 of x^2 dx.", "Find the area under y = 3x from x = 1 to x = 4.", "Find the area between y = x and y = x^2."],
        mini: [mq("q1", "mcq", "The integral from 0 to 1 of 2x dx equals:", ["1", "2", "0", "1/2"], "1"), mqTf("q2", "A definite integral can be negative.", "True")],
      },
      {
        name: "Volumes of Revolution", types: T[5],
        summary: "Rotating the region under y = f(x) about the x-axis gives a solid with volume V = pi times the integral of f(x)^2 dx.",
        notes: "Disk method: slice perpendicular to the axis and add up the disks. For a hollow solid subtract the inner disk.",
        video: "QLHJl2_aM5Q", image: "solidOfRevolution", problems: ["Find the volume when y = x from 0 to 3 is rotated about the x-axis.", "Find the volume when y = sqrt(x) from 0 to 4 is rotated about the x-axis.", "Explain why the formula squares f(x)."],
        mini: [mq("q1", "mcq", "The volume formula about the x-axis uses:", ["pi * integral of f(x)^2 dx", "integral of f(x) dx", "2 * pi * integral of f(x) dx", "pi * integral of f(x) dx"], "pi * integral of f(x)^2 dx"), mqTf("q2", "The solid is made of thin circular disks.", "True")],
      },
      {
        name: "First-order Differential Equations", types: T[6], hidden: true,
        notes: "A separable equation dy/dx = g(x)h(y) is solved by writing dy/h(y) = g(x) dx and integrating both sides.",
        link: [wiki("Differential_equation"), "Differential equation (Wikipedia)"], image: "areaUnderCurve",
        problems: ["Solve dy/dx = 2x.", "Solve dy/dx = y with y(0) = 1.", "Solve dy/dx = x/y."],
        mini: [],
      },
    ],
    bank: [
      mcq("The integral of 3x^2 dx is:", ["x^3 + C", "6x + C", "3x^3 + C", "x^2 + C"], "x^3 + C"),
      mcq("The integral from 0 to 2 of x dx equals:", ["2", "4", "1", "0"], "2"),
      mcq("A suitable substitution for the integral of 2x cos(x^2) dx is:", ["u = x^2", "u = 2x", "u = cos x", "u = x"], "u = x^2"),
      mcq("The solution of dy/dx = 2x is:", ["y = x^2 + C", "y = 2 + C", "y = x + C", "y = 2x^2 + C"], "y = x^2 + C"),
      tf("The integral of 1/x dx is ln|x| + C.", "True"),
      tf("Integration by parts is based on the product rule for derivatives.", "True"),
      tf("The definite integral of an odd function over [-a, a] is always positive.", "False"),
      complete("The integral of e^x dx is ____ + C.", "e^x"),
      complete("The integral from 0 to 1 of 3x^2 dx equals ____.", "1"),
      essay("Explain when integration by parts is a better choice than substitution.", "Use parts when the integrand is a product of unrelated functions, such as x * e^x, where substitution does not simplify it."),
      essay("Describe how to find the volume of a solid formed by rotating a curve about the x-axis.", "Slice the solid into thin disks of radius f(x), so V = pi times the integral of f(x)^2 dx over the interval."),
    ],
  },
];

// Seeded attempts: [courseIndex, studentEmail]. Entries are per question in the assessment order:
// `true`/`false` = auto question answered correctly/incorrectly; objects = manual answers.
// Manual `g` is a fraction of maxPoints (null = left ungraded).
const ATTEMPTS = {
  "omar@student.edu": {
    course: 2,
    quizzes: { 0: [true, true, false, true, true], 1: [true, true, { g: 1 }, { g: 0.8, f: "Good reasoning, state the conditions more clearly." }] },
    homeworks: { 0: [true, true, true, { g: 1, f: "Correct." }, { g: 0.75, f: "Nice work, show one more step." }] },
    lessonsCompleted: 3,
  },
  "youssef@student.edu": {
    course: 0,
    quizzes: { 0: [true, false, true, true, false], 1: [true, true, { g: 0.5, f: "Almost: check the final value." }, { g: null }] },
    homeworks: { 1: [true, true, false, { g: 1, f: "Well done." }] },
    lessonsCompleted: 2,
  },
};

module.exports = { COURSES, QUIZZES, HOMEWORKS, ATTEMPTS };
