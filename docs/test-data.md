# Local test data (created 2026-12-15)

Dev/test accounts created while QA-testing both sites. Local database only.

## Teacher dashboard (http://localhost:3003)
Seed accounts (`npm run db:seed`), all with password `password123`:

| Role | Name | Phone | Notes |
|---|---|---|---|
| Center admin | LearnFlow Center | 01000000000 | Overview, teachers & assistants, all students, levels |
| Teacher | Prof. Adham Remeh | 01001234567 | Owns the seeded courses; all seed students linked |
| Teacher | Ms. Hana Fathy | 01009876543 | No content; Sara (01223456789) also linked |
| Assistant | Mostafa Assistant | 01005556666 | Works for both teachers (switcher in the header) |

The older QA data below predates the center roles; it is not in the `teachers_saas_for_centers` seed.

## Student site (http://localhost:3002) — all 3rd Prep, password `student123`
| Name | Phone | State |
|---|---|---|
| يوسف أحمد محمود | 01112223344 | lesson 1 done, all quizzes/homework submitted + graded |
| مريم خالد عبد الله | 01223334455 | quiz + homework submitted, graded |
| عمر حسن إبراهيم | 01034445566 | homework graded, weekly quiz **pending grading** |
| سلمى طارق فؤاد | 01545556677 | quiz + homework submitted, graded |
| كريم وائل السيد | 01156667788 | never submitted anything |

## Content
- Course: الرياضيات - الصف الثالث الإعدادي (3rd Prep)
- Lessons: 1 (video + summary + PDF + mini-quiz), 2 (rich text + link), 3 (hidden)
- Question bank: 9 questions (MCQ, True/False, Complete, Essay)
- Quizzes: اختبار الأسبوع الأول (8 q, 20 min), اختبار قصير بكلمة سر (password `quiz2026`)
- Homework: واجب الدرس الأول (open, late allowed), واجب تمهيدي (closed, past due)
