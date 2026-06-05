import { Router } from 'express';
import {
  createCharge,
  getPublicCharge,
  listCharges,
  simulatePublicPayment
} from '../controllers/charges.controller.js';
import { auth } from '../middlewares/auth.js';

const router = Router();

router.post('/', auth, createCharge);
router.get('/', auth, listCharges);
router.get('/public/:slug', getPublicCharge);
router.post('/public/:slug/simulate-pay', simulatePublicPayment);

export default router;