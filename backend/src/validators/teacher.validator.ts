import { z } from 'zod';

export const createTeacherSchema = z.object({
  fullName: z.string().min(1).max(100),
});

export const updateTeacherSchema = createTeacherSchema.partial();