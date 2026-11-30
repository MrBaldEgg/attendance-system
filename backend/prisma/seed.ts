import 'dotenv/config';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { AttendanceStatus } from '../src/generated/prisma/enums';

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});
const prisma = new PrismaClient({ adapter });

async function main() {
  // Чистка таблиц
  await prisma.attendance.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.group.deleteMany();

  //  Группы
  const group1 = await prisma.group.create({
    data: { name: 'ИС-21', course: 2, semester: 4 },
  });
  const group2 = await prisma.group.create({
    data: { name: 'ИС-22', course: 2, semester: 4 },
  });
  const group3 = await prisma.group.create({
    data: { name: 'ПИ-31', course: 3, semester: 6 },
  });

  //  Преподаватели 
  const teacher1 = await prisma.teacher.create({
    data: { fullName: 'Иванов Иван Иванович' },
  });
  const teacher2 = await prisma.teacher.create({
    data: { fullName: 'Петрова Мария Сергеевна' },
  });

  //  Студенты 
  const students1 = await prisma.student.createManyAndReturn({
    data: [
      { fullName: 'Алексеев Алексей Алексеевич', recordBook: '21-001', groupId: group1.id },
      { fullName: 'Борисов Борис Борисович',     recordBook: '21-002', groupId: group1.id },
      { fullName: 'Владимирова Виктория Викторовна', recordBook: '21-003', groupId: group1.id },
      { fullName: 'Григорьев Григорий Григорьевич',  recordBook: '21-004', groupId: group1.id },
    ],
  });

  const students2 = await prisma.student.createManyAndReturn({
    data: [
      { fullName: 'Дмитриев Дмитрий Дмитриевич', recordBook: '22-001', groupId: group2.id },
      { fullName: 'Егорова Елена Евгеньевна',    recordBook: '22-002', groupId: group2.id },
      { fullName: 'Жукова Жанна Ивановна',       recordBook: '22-003', groupId: group2.id },
    ],
  });

  const students3 = await prisma.student.createManyAndReturn({
    data: [
      { fullName: 'Зайцев Захар Захарович',       recordBook: '31-001', groupId: group3.id },
      { fullName: 'Иванова Ирина Игоревна',       recordBook: '31-002', groupId: group3.id },
      { fullName: 'Кузнецов Кирилл Константинович', recordBook: '31-003', groupId: group3.id },
    ],
  });

  //  Занятия 
  const lessons1 = await prisma.lesson.createManyAndReturn({
    data: [
      { date: new Date('2026-09-05'), topic: 'Введение в веб-разработку', groupId: group1.id, teacherId: teacher1.id },
      { date: new Date('2026-09-12'), topic: 'HTML и CSS',                groupId: group1.id, teacherId: teacher1.id },
      { date: new Date('2026-09-19'), topic: 'JavaScript основы',         groupId: group1.id, teacherId: teacher2.id },
      { date: new Date('2026-09-26'), topic: 'Node.js',                   groupId: group1.id, teacherId: teacher2.id },
    ],
  });

  const lessons2 = await prisma.lesson.createManyAndReturn({
    data: [
      { date: new Date('2026-09-06'), topic: 'Базы данных', groupId: group2.id, teacherId: teacher2.id },
      { date: new Date('2026-09-13'), topic: 'SQL',         groupId: group2.id, teacherId: teacher2.id },
    ],
  });

  // Посещаемость 
  const statuses = [
    AttendanceStatus.present,
    AttendanceStatus.present,
    AttendanceStatus.present,  
    AttendanceStatus.absent,
    AttendanceStatus.late,
    AttendanceStatus.excused,
  ];
  const pick = () => statuses[Math.floor(Math.random() * statuses.length)];

  const attendanceData = [
    ...lessons1.flatMap((lesson) =>
      students1.map((student) => ({
        lessonId: lesson.id,
        studentId: student.id,
        status: pick(),
      })),
    ),
    ...lessons2.flatMap((lesson) =>
      students2.map((student) => ({
        lessonId: lesson.id,
        studentId: student.id,
        status: pick(),
      })),
    ),
  ];

  await prisma.attendance.createMany({ data: attendanceData });

  // --- Итог ---
  console.log(' Seed complete:');
  console.log('  groups:     ', await prisma.group.count());
  console.log('  teachers:   ', await prisma.teacher.count());
  console.log('  students:   ', await prisma.student.count());
  console.log('  lessons:    ', await prisma.lesson.count());
  console.log('  attendances:', await prisma.attendance.count());
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });