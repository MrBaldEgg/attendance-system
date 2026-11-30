import { prisma } from '../db';

export const lessonService = {
  list() {
    return prisma.lesson.findMany({
      orderBy: { date: 'desc' },
      include: { group: true, teacher: true },
    });
  },

  getById(id: number) {
    return prisma.lesson.findUnique({
      where: { id },
      include: {
        group: true,
        teacher: true,
        attendances: { include: { student: true } },
      },
    });
  },

  create(data: { date: Date; topic: string; groupId: number; teacherId: number }) {
    return prisma.lesson.create({ data });
  },

  update(id: number, data: { date?: Date; topic?: string; groupId?: number; teacherId?: number }) {
    return prisma.lesson.update({ where: { id }, data });
  },

  remove(id: number) {
    return prisma.lesson.delete({ where: { id } });
  },

  async getAttendance(lessonId: number) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        group: { include: { students: { orderBy: { fullName: 'asc' } } } },
        attendances: true,
      },
    });
    if (!lesson) return null;

    const statusByStudent = new Map(
      lesson.attendances.map((a) => [a.studentId, a.status]),
    );

    return {
      lessonId: lesson.id,
      topic: lesson.topic,
      date: lesson.date,
      group: { id: lesson.group.id, name: lesson.group.name },
      students: lesson.group.students.map((s) => ({
        studentId: s.id,
        fullName: s.fullName,
        recordBook: s.recordBook,
        status: statusByStudent.get(s.id) ?? null,
      })),
    };
  },

  async bulkAttendance(
    lessonId: number,
    records: { studentId: number; status: 'present' | 'absent' | 'late' | 'excused' }[],
  ) {
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
    if (!lesson) {
      const e: any = new Error('Lesson not found');
      e.status = 404;
      throw e;
    }

    const studentIds = records.map((r) => r.studentId);
    const validStudents = await prisma.student.findMany({
      where: { id: { in: studentIds }, groupId: lesson.groupId },
      select: { id: true },
    });

    if (validStudents.length !== studentIds.length) {
      const e: any = new Error(
        'Some students do not exist or do not belong to this lesson group',
      );
      e.status = 400;
      throw e;
    }

    await prisma.$transaction(
      records.map((r) =>
        prisma.attendance.upsert({
          where: {
            lessonId_studentId: { lessonId, studentId: r.studentId },
          },
          create: { lessonId, studentId: r.studentId, status: r.status },
          update: { status: r.status },
        }),
      ),
    );

    return this.getAttendance(lessonId);
  },
};