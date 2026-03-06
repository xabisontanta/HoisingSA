import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

const app = express();
const port = Number(process.env.WORKER_PORT || process.env.PORT || 4101);

app.use(helmet());
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'worker', uptime: process.uptime() });
});

// Placeholder: hook up queues, scheduled jobs, etc.
// This ensures the service can start and builds don't fail.

app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Worker service running on http://localhost:${port}`);
});
