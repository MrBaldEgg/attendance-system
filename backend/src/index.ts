import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import { prisma } from './db';
import { groupRouter } from './routes/group.routes';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', async (_req, res) => {
  const groupsCount = await prisma.group.count();
  res.json({ status: 'ok', groupsCount });
});

app.use('/api/groups', groupRouter);










// Error-middleware 
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});