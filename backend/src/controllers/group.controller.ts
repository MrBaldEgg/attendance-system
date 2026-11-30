import { Request, Response } from 'express';
import { groupService } from '../services/group.service';
import { createGroupSchema, updateGroupSchema } from '../validators/group.validator';

export const groupController = {
  async list(_req: Request, res: Response) {
    const groups = await groupService.list();
    res.json(groups);
  },

  async getById(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      return res.status(400).json({ error: 'Invalid id' });
    }
    const group = await groupService.getById(id);
    if (!group) {
      return res.status(404).json({ error: 'Group not found' });
    }
    res.json(group);
  },

  async create(req: Request, res: Response) {
    const parsed = createGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    const group = await groupService.create(parsed.data);
    res.status(201).json(group);
  },

  async update(req: Request, res: Response) {
    const id = Number(req.params.id);
    const parsed = updateGroupSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: parsed.error.flatten() });
    }
    try {
      const group = await groupService.update(id, parsed.data);
      res.json(group);
    } catch (err: any) {
      // P2025 — Prisma: запись для обновления не найдена
      if (err.code === 'P2025') {
        return res.status(404).json({ error: 'Group not found' });
      }
      throw err;
    }
  },

  async remove(req: Request, res: Response) {
    const id = Number(req.params.id);
    try {
      await groupService.remove(id);
      res.status(204).send();
    } catch (err: any) {
      if (err.code === 'P2025') {
        return res.status(404).json({ error: 'Group not found' });
      }
      // P2003 — Prisma: нарушение foreign key 
      if (err.code === 'P2003') {
        return res.status(409).json({ error: 'Cannot delete group: related records exist' });
      }
      throw err;
    }
  },
};