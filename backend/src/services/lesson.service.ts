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
};