import { prisma } from '../db';

export const groupService = {
  list() {
    return prisma.group.findMany({ orderBy: { name: 'asc' } });
  },

  getById(id: number) {
    return prisma.group.findUnique({
      where: { id },
      include: { students: true, lessons: true },
    });
  },

  create(data: { name: string; course: number; semester: number }) {
    return prisma.group.create({ data });
  },

  update(id: number, data: { name?: string; course?: number; semester?: number }) {
    return prisma.group.update({ where: { id }, data });
  },

  remove(id: number) {
    return prisma.group.delete({ where: { id } });
  },
};