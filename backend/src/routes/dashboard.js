import { Router } from 'express';
import { getSummary } from '../controllers/dashboard.controller.js';
import { auth } from '../middlewares/auth.js';

const router = Router();

router.get('/summary', auth, getSummary);

export default router;