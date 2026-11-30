import { z } from 'zod';

export const createLessonSchema = z.object({
  date: z.coerce.date(),
  topic: z.string().min(1).max(200),
  groupId: z.number().int().positive(),
  teacherId: z.number().int().positive(),
});

export const updateLessonSchema = createLessonSchema.partial();

export const bulkAttendanceSchema = z.object({
  records: z
    .array(
      z.object({
        studentId: z.number().int().positive(),
        status: z.enum(['present', 'absent', 'late', 'excused']),
      }),
    )
    .min(1, 'records must not be empty'),
});