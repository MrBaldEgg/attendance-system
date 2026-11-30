import { prisma } from '../db';

export const teacherService = {
  list() {
    return prisma.teacher.findMany({ orderBy: { fullName: 'asc' } });
  },
  getById(id: number) {
    return prisma.teacher.findUnique({
      where: { id },
      include: { lessons: true },
    });
  },
  create(data: { fullName: string }) {
    return prisma.teacher.create({ data });
  },
  update(id: number, data: { fullName?: string }) {
    return prisma.teacher.update({ where: { id }, data });
  },
  remove(id: number) {
    return prisma.teacher.delete({ where: { id } });
  },
};