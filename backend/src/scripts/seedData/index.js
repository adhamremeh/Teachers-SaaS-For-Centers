/**
 * Seed data for one tutoring center: 6 teachers (3 teach in English, 3 in Arabic),
 * 2 assistants and ~40 students across 1st-3rd Secondary.
 *
 * The test suite (test_endpoints/08-center-isolation.test.js) relies on these phones:
 * center 01000000000, teacher A (math) 01001234567, teacher B (english) 01009876543,
 * assistant 01005556666 working for exactly A and B, 01112345678 linked to A only,
 * 01223456789 linked to A and B. Seeded phones avoid the 014/016/017/018/019 prefixes the tests generate.
 */
const math = require("./math");
const english = require("./english");
const physics = require("./physics");
const chemistry = require("./chemistry");
const biology = require("./biology");
const arabic = require("./arabic");

const PASSWORD = "password123";

const LEVELS = [
  { nameEn: "1st Prep", nameAr: "أولى إعدادي", order: 1 },
  { nameEn: "2nd Prep", nameAr: "تانية إعدادي", order: 2 },
  { nameEn: "3rd Prep", nameAr: "تالتة إعدادي", order: 3 },
  { nameEn: "1st Secondary", nameAr: "أولى ثانوي", order: 4 },
  { nameEn: "2nd Secondary", nameAr: "تانية ثانوي", order: 5 },
  { nameEn: "3rd Secondary", nameAr: "تالتة ثانوي", order: 6 },
];

// Same name as the student portal header (teachers-saas en.json header.teacherName).
const CENTER = { name: "Al Noor Learning Center", email: "center@learnflow.edu", phone: "01000000000" };

// All user names are in English; `lang` only sets the language of a teacher's course content.
const TEACHERS = [
  { key: "math", lang: "en", name: "Mr. Adham Remeh", email: "teacher@learnflow.edu", phone: "01001234567", courses: math.COURSES },
  { key: "english", lang: "en", name: "Ms. Hana Fathy", email: "hana@learnflow.edu", phone: "01009876543", courses: english.COURSES },
  { key: "physics", lang: "en", name: "Mr. Karim Mansour", email: "karim.mansour@learnflow.edu", phone: "01002345678", courses: physics.COURSES },
  { key: "chemistry", lang: "ar", name: "Mr. Mahmoud Abdelaziz", email: "mahmoud.chem@learnflow.edu", phone: "01003456789", courses: chemistry.COURSES },
  { key: "biology", lang: "ar", name: "Dr. Mona El-Sherbiny", email: "mona.bio@learnflow.edu", phone: "01004567890", courses: biology.COURSES },
  { key: "arabic", lang: "ar", name: "Mr. Sayed Abdelrahman", email: "sayed.arabic@learnflow.edu", phone: "01006789012", courses: arabic.COURSES },
];

const ASSISTANTS = [
  { name: "Mostafa Hamdy", email: "assistant@learnflow.edu", phone: "01005556666", teachers: ["math", "english"] },
  { name: "Asmaa Gamal", email: "asmaa.assistant@learnflow.edu", phone: "01007778888", teachers: ["chemistry", "biology", "arabic"] },
];

// `subjects` fixed = exact enrollment; otherwise the seed picks 2+ subjects offered at the student's level.
// `unlinked` = signed up but not yet linked to any teacher.
const STUDENTS = [
  { name: "Omar Khaled", phone: "01112345678", level: "3rd Secondary", subjects: ["math"] },
  { name: "Sara Ahmed", phone: "01223456789", level: "3rd Secondary", subjects: ["math", "english"] },
  ...[
    "Youssef Ahmed Mahmoud", "Mariam Khaled Abdallah", "Omar Hassan Ibrahim", "Salma Tarek Fouad", "Karim Wael El-Sayed",
    "Nour Mohamed", "Ali Mahmoud", "Farah Adel Youssef", "Ziad Hesham Fathy", "Malak Ashraf", "Habiba Ehab Saeed",
    "Youssef Tarek", "Mazen Sherif Ramadan",
  ].map((name) => ({ name, level: "1st Secondary" })),
  ...[
    "Aya Mohamed Soliman", "Hamza Adel", "Rana Mostafa Kamel", "Abdelrahman Samy", "Jana Ahmed Farouk", "Mariam Adel",
    "Mohamed Essam Helmy", "Layla Hassan", "Seif Eldin Nasser", "Rawan Ibrahim Shawky", "Adham Walid Ezzat",
    "Karim Hassan", "Nada Gamal Abdelhamid",
  ].map((name) => ({ name, level: "2nd Secondary" })),
  ...[
    "Ahmed Yasser El-Shafei", "Jana Sherif", "Mostafa Raafat Hussein", "Hana Amr Mansour", "Omar Fawzy", "Dina Salah Eldin",
    "Islam Mahmoud Kassem", "Nada Wael", "Khaled Ayman Rashad", "Malak Hazem Tawfik", "Basma Sameh Nabil",
  ].map((name) => ({ name, level: "3rd Secondary" })),
  { name: "Tamim Ramy Saad", level: "2nd Secondary", unlinked: true },
  { name: "Lina Osama", level: "1st Secondary", unlinked: true },
];

// Same shape for every course; bank indexes follow the layout in helpers.js. Timing is set in seed.js.
const QUIZZES = [
  { en: "Quiz 1: Warm-up Check", ar: "اختبار 1: اختبار تمهيدي", timing: "closed", duration: 20, questions: [[0, 1], [3, 1], [1, 1], [6, 1], [8, 3]], showGrades: true },
  { en: "Quiz 2: Unit Test", ar: "اختبار 2: اختبار الوحدة", timing: "open", duration: 30, questions: [[2, 1], [4, 1], [7, 2], [9, 4]], showGrades: true },
  { en: "Quiz 3: Monthly Exam", ar: "اختبار 3: امتحان الشهر", timing: "upcoming", duration: 45, questions: [[0, 2], [1, 2], [5, 1], [6, 1], [8, 4]], showGrades: false },
];
const HOMEWORKS = [
  { en: "Homework 1: Practice Set", ar: "واجب 1: تدريبات الدرس", timing: "closed", questions: [[0, 1], [3, 1], [6, 1], [8, 3]] },
  { en: "Homework 2: Revision", ar: "واجب 2: مراجعة", timing: "open", allowLate: true, questions: [[1, 1], [4, 1], [7, 2], [9, 3]] },
  { en: "Homework 3: Extra Practice", ar: "واجب 3: تدريبات إضافية", timing: "noDeadline", questions: [[2, 1], [5, 1], [6, 1]] },
];

// Teacher feedback on manually graded answers, from weak to strong.
const FEEDBACK = {
  en: ["Review this part of the lesson again.", "Almost: check your final answer.", "Good, but add more detail.", "Well done."],
  ar: ["راجع هذا الجزء من الدرس مرة أخرى.", "قريب من الصحيح، راجع إجابتك النهائية.", "جيد، لكن أضف تفاصيل أكثر.", "أحسنت."],
};

module.exports = { PASSWORD, LEVELS, CENTER, TEACHERS, ASSISTANTS, STUDENTS, QUIZZES, HOMEWORKS, FEEDBACK };
