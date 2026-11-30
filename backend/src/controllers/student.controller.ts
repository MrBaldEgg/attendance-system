import { Request, Response } from 'express';
import { studentService } from '../services/student.service';
import { createStudentSchema, updateStudentSchema } from '../validators/student.validator';

export const studentController = {
  async list(_req: Request, res: Response) {
    res.json(await studentService.list());
  },
  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    const s = await studentService.getById(id);
    if (!s) return res.status(404).json({ error: 'Student not found' });
    res.json(s);
  },
  async create(req: Request, res: Response) {
    const parsed = createStudentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      res.status(201).json(await studentService.create(parsed.data));
    } catch (err: any) {
      if (err.code === 'P2003') return res.status(400).json({ error: 'Group not found' });
      if (err.code === 'P2002') return res.status(409).json({ error: 'recordBook already exists' });
      throw err;
    }
  },
  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    const parsed = updateStudentSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: parsed.error.flatten() });
    try {
      res.json(await studentService.update(id, parsed.data));
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Student not found' });
      if (err.code === 'P2003') return res.status(400).json({ error: 'Group not found' });
      if (err.code === 'P2002') return res.status(409).json({ error: 'recordBook already exists' });
      throw err;
    }
  },
  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    try {
      await studentService.remove(id);
      res.status(204).send();
    } catch (err: any) {
      if (err.code === 'P2025') return res.status(404).json({ error: 'Student not found' });
      if (err.code === 'P2003') return res.status(409).json({ error: 'Cannot delete student: attendance records exist' });
      throw err;
    }
  },
};