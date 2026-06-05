import dotenv from 'dotenv';

dotenv.config();

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 3333),
  jwtSecret: process.env.JWT_SECRET || 'secret',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:3333',
  confraPixBaseUrl: process.env.CONFRA_PIX_BASE_URL || 'https://api.confrapix.com.br',
  confraPixToken: process.env.CONFRA_PIX_TOKEN || '',
  confraWebhookSecret: process.env.CONFRA_WEBHOOK_SECRET || ''
};