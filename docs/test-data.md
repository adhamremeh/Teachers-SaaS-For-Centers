# Local test data (created 2026-12-15)

Dev/test accounts created while QA-testing both sites. Local database only.

## Seeded center (`seed-db.bat` or `npm run db:seed`)
**The seed empties every table first** (users included), then builds one center from
`backend/src/scripts/seedData/`. The test suite (`npm test`) runs the same seed, so it wipes the DB too.
All accounts use password `password123`. Dashboard: http://localhost:3003, student site: http://localhost:3002.

| Role | Name | Phone | Teaches / notes |
|---|---|---|---|
| Center admin | Al Noor Learning Center | 01000000000 | Overview, staff, all students, levels |
| Teacher (EN) | Mr. Adham Remeh | 01001234567 | Math, 1st-3rd Secondary (3 courses) |
| Teacher (EN) | Ms. Hana Fathy | 01009876543 | English, 2nd-3rd Secondary |
| Teacher (EN) | Mr. Karim Mansour | 01002345678 | Physics, 2nd-3rd Secondary |
| Teacher (AR) | Mr. Mahmoud Abdelaziz | 01003456789 | Chemistry, 2nd-3rd Secondary |
| Teacher (AR) | Dr. Mona El-Sherbiny | 01004567890 | Biology, 1st and 3rd Secondary |
| Teacher (AR) | Mr. Sayed Abdelrahman | 01006789012 | Arabic, 1st and 3rd Secondary |
| Assistant | Mostafa Hamdy | 01005556666 | Works for Math and English |
| Assistant | Asmaa Gamal | 01007778888 | Works for Chemistry, Biology and Arabic |

Students (41, levels 1st-3rd Secondary). Phones are generated but stay the same on every run. Some examples:

| Name | Phone | Level | Notes |
|---|---|---|---|
| Omar Khaled | 01112345678 | 3rd Secondary | Math only (test fixture: linked to Math teacher only) |
| Sara Ahmed | 01223456789 | 3rd Secondary | Math + English (test fixture: linked to two teachers) |
| Malak Hazem Tawfik | 01017038483 | 3rd Secondary | All 6 subjects |
| Mohamed Essam Helmy | 01239490727 | 2nd Secondary | Math, Physics, English, Chemistry |
| Salma Tarek Fouad | 01280140869 | 1st Secondary | Math, Biology, Arabic |
| Tamim Ramy Saad | 01194806672 | 2nd Secondary | Not linked to any teacher yet |
| Lina Osama | 01501590237 | 1st Secondary | Not linked to any teacher yet |

Full list: `docker exec teachers_saas_for_centers-db psql -U postgres -d teachers_saas_for_centers -c "select name, phone, level from users where role='student' order by level, name"`

Each course has 4-6 lessons (most courses have one hidden lesson), a 10-question bank, 3 quizzes (closed, open, upcoming) and
3 homeworks (closed, open with late submission, no deadline). Students have lesson progress and
submissions; part of the manual answers on open work wait for grading.
Math's 1st Secondary upcoming quiz has password `quiz123`.

The older QA data below predates the center roles; it is not in the `teachers_saas_for_centers` seed.

## Student site (http://localhost:3002) — all 3rd Prep, password `student123`
| Name | Phone | State |
|---|---|---|
| يوسف أحمد محمود | 01112223344 | lesson 1 done, all quizzes/homework submitted + graded |
| مريم خالد عبد الله | 01223334455 | quiz + homework submitted, graded |
| عمر حسن إبراهيم | 01034445566 | homework graded, weekly quiz **pending grading** |
| Salma Tarek Fouad | 01545556677 | quiz + homework submitted, graded |
| كريم وائل السيد | 01156667788 | never submitted anything |

## Content
- Course: الرياضيات - الصف الثالث الإعدادي (3rd Prep)
- Lessons: 1 (video + summary + PDF + mini-quiz), 2 (rich text + link), 3 (hidden)
- Question bank: 9 questions (MCQ, True/False, Complete, Essay)
- Quizzes: اختبار الأسبوع الأول (8 q, 20 min), اختبار قصير بكلمة سر (password `quiz2026`)
- Homework: واجب الدرس الأول (open, late allowed), واجب تمهيدي (closed, past due)
