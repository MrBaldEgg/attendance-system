import { Request, Response } from 'express';
import { lessonService } from '../services/lesson.service';
import {
  createLessonSchema,
  updateLessonSchema,
  bulkAttendanceSchema,
} from '../validators/lesson.validator';

export const lessonController = {
  async list(_req: Request, res: Response) {
    res.json(await lessonService.list());
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const lesson = await lessonService.getById(id);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    res.json(lesson);
  },

  async create(req: Request, res: Response) {
    const parsed = createLessonSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      res.status(201).json(await lessonService.create(parsed.data));
    } catch (err: any) {
      if (err.code === 'P2003') return res.status(400).json({ error: 'Group or Teacher not found' });
      throw err;
    }
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    const parsed = updateLessonSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      res.json(await lessonService.update(id, parsed.data));
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Lesson not found' });
      if (err.code === 'P2003') return res.status(400).json({ error: 'Group or Teacher not found' });
      throw err;
    }
  },

  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    try {
      await lessonService.remove(id);
      res.status(204).send();
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Lesson not found' });
      if (err.code === 'P2003') return res.status(409).json({ error: 'Cannot delete lesson: attendance records exist' });
      throw err;
    }
  },

  async getAttendance(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const data = await lessonService.getAttendance(id);
    if (!data) return res.status(404).json({ error: 'Lesson not found' });
    res.json(data);
  },

  async bulkAttendance(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const parsed = bulkAttendanceSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      const result = await lessonService.bulkAttendance(id, parsed.data.records);
      res.json(result);
    } catch (err: any) {
      if (err.status === 404) return res.status(404).json({ error: err.message });
      if (err.status === 400) return res.status(400).json({ error: err.message });
      throw err;
    }
  },
};