import { z } from 'zod';

export const createStudentSchema = z.object({
  fullName: z.string().min(1).max(150),
  recordBook: z.string().min(1).max(20),
  groupId: z.number().int().positive(),
});

export const updateStudentSchema = createStudentSchema.partial();