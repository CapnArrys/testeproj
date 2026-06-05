import { Router } from 'express';
import { confraPixWebhook } from '../controllers/webhooks.controller.js';

const router = Router();

router.post('/confrapix', confraPixWebhook);

export default router;