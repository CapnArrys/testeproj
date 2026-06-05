import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import authRoutes from './routes/auth.js';
import chargesRoutes from './routes/charges.js';
import dashboardRoutes from './routes/dashboard.js';
import webhookRoutes from './routes/webhooks.js';
import { env } from './config/env.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.frontendUrl
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_, res) => {
  res.json({
    ok: true,
    service: 'cobrefacil-api',
    env: env.nodeEnv
  });
});

app.use('/auth', authRoutes);
app.use('/charges', chargesRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/webhooks', webhookRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  return res.status(500).json({ error: 'Erro interno do servidor' });
});

app.listen(env.port, () => {
  console.log(`CobraFácil API running on port ${env.port}`);
});