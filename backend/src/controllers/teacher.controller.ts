import { Request, Response } from 'express';
import { teacherService } from '../services/teacher.service';
import { createTeacherSchema, updateTeacherSchema } from '../validators/teacher.validator';

export const teacherController = {
  async list(_req: Request, res: Response) {
    res.json(await teacherService.list());
  },
  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const teacher = await teacherService.getById(id);
    if (!teacher) return res.status(404).json({ error: 'Teacher not found' });
    res.json(teacher);
  },
  async create(req: Request, res: Response) {
    const parsed = createTeacherSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    res.status(201).json(await teacherService.create(parsed.data));
  },
  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    const parsed = updateTeacherSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      res.json(await teacherService.update(id, parsed.data));
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Teacher not found' });
      throw err;
    }
  },
  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    try {
      await teacherService.remove(id);
      res.status(204).send();
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Teacher not found' });
      if (err.code === 'P2003') return res.status(409).json({ error: 'Cannot delete teacher: related lessons exist' });
      throw err;
    }
  },
};