# Teachers-SaaS Backend API

A clean, production-ready Express + Drizzle ORM backend in JavaScript (CommonJS) designed following SRD Architecture standards.

---

## 📁 Directory Structure

```text
backend/
├── src/
│   ├── models/             # Modular Drizzle ORM database schemas (JavaScript)
│   │   ├── audit_logs.js   # Audit logs table
│   │   ├── courses.js      # Courses and enrollments
│   │   ├── homeworks.js    # Homeworks, submissions and answers
│   │   ├── index.js        # Central barrel schema exporter
│   │   ├── lessons.js      # Lessons and sections (JSONB)
│   │   ├── questions.js    # Question bank (MCQ, essay, true/false)
│   │   ├── quizzes.js      # Quizzes, attempts and answers
│   │   └── users.js        # Users table (Teachers and Students)
├── .env                    # Local environment variables
├── .env.example            # Environment variables template
├── .gitignore              # Git ignore rules
├── drizzle.config.js       # Drizzle kit configuration (CommonJS)
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Directly with Node.js
```bash
npm run dev       # node --watch src/server.js
npm start         # node src/server.js
```

### 3. Database Management (Drizzle ORM)
```bash
npm run db:push    # Push schema changes directly to PostgreSQL
npm run db:studio  # Open Drizzle Studio visual manager in browser
```
