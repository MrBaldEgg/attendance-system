import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z.string().min(1).max(50),
  course: z.number().int().min(1).max(6),
  semester: z.number().int().min(1).max(12),
});

// .partial() делает все поля необязательными — для PATCH
export const updateGroupSchema = createGroupSchema.partial();