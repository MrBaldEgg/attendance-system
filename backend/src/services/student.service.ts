import { prisma } from '../db';

export const studentService = {
  list() {
    return prisma.student.findMany({
      orderBy: { fullName: 'asc' },
      include: { group: true },
    });
  },
  getById(id: number) {
    return prisma.student.findUnique({
      where: { id },
      include: { group: true, attendances: true },
    });
  },
  create(data: { fullName: string; recordBook: string; groupId: number }) {
    return prisma.student.create({ data });
  },
  update(id: number, data: { fullName?: string; recordBook?: string; groupId?: number }) {
    return prisma.student.update({ where: { id }, data });
  },
  remove(id: number) {
    return prisma.student.delete({ where: { id } });
  },
};