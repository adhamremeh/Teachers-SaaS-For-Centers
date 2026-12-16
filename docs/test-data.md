# Local test data (created 2026-12-15)

Dev/test accounts created while QA-testing both sites. Local database only.

## Teacher dashboard (http://localhost:3003)
| Role | Name | Phone | Password |
|---|---|---|---|
| Teacher (admin) | Prof. Adham Remeh | 01001234567 | password123 (seed default) |
| Assistant (role `teacher`) | مساعد أحمد سمير | 01287654321 | assist123 |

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
