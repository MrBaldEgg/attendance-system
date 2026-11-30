import { z } from 'zod';

export const createLessonSchema = z.object({
  date: z.coerce.date(),
  topic: z.string().min(1).max(200),
  groupId: z.number().int().positive(),
  teacherId: z.number().int().positive(),
});

export const updateLessonSchema = createLessonSchema.partial();