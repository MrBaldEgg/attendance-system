# Attendance System

Система учёта посещаемости занятий (лабораторная работа).

## Стек
- Backend: Node.js, TypeScript, Express, Prisma
- Frontend: React + Vite (TypeScript)
- DB: PostgreSQL 16 (Docker)

## Запуск

```bash
# 1. БД
docker compose up -d

# 2. Backend
cd backend
cp .env.example .env
npm install
npx prisma migrate dev
npm run dev

# 3. Frontend (в отдельном терминале)
cd frontend
npm install
npm run dev
```

Backend: http://localhost:3000  
Frontend: http://localhost:5173