import { Request, Response } from 'express';
import { reportService } from '../services/report.service';
import { pdfService } from '../services/pdf.service';

const parseRange = (req: Request) => {
  const from = req.query.from ? new Date(String(req.query.from)) : undefined;
  const to = req.query.to ? new Date(String(req.query.to)) : undefined;
  if (from && Number.isNaN(from.getTime())) throw new Error('Invalid "from"');
  if (to && Number.isNaN(to.getTime())) throw new Error('Invalid "to"');
  return { from, to };
};

export const reportController = {
  async student(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    let range;
    try { range = parseRange(req); }
    catch (e: any) { return res.status(400).json({ error: e.message }); }
    const report = await reportService.studentReport(id, range);
    if (!report) return res.status(404).json({ error: 'Student not found' });
    res.json(report);
  },

  async group(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    let range;
    try { range = parseRange(req); }
    catch (e: any) { return res.status(400).json({ error: e.message }); }
    const report = await reportService.groupReport(id, range);
    if (!report) return res.status(404).json({ error: 'Group not found' });
    res.json(report);
  },

  async groupPdf(req: Request, res: Response) {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) return res.status(400).json({ error: 'Invalid id' });
    let range;
    try { range = parseRange(req); }
    catch (e: any) { return res.status(400).json({ error: e.message }); }

    const pdf = await pdfService.groupReportPdf(id, range);
    if (!pdf) return res.status(404).json({ error: 'Group not found' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="group-${id}-report.pdf"`,
    );
    res.send(pdf);
  },
};