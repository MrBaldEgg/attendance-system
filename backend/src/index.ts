import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { prisma } from './db';

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', async (_req, res) => {
  const groupsCount = await prisma.group.count();
  res.json({ status: 'ok', groupsCount });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => {
  console.log(`Server: http://localhost:${PORT}`);
});