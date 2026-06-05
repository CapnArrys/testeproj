import crypto from 'crypto';
import { z } from 'zod';
import { store } from '../data/store.js';
import { env } from '../config/env.js';

const webhookSchema = z.object({
  id: z.any().optional(),
  uuid: z.string().optional(),
  status: z.string().optional(),
  confirmed: z.boolean().optional(),
  chargeId: z.string().optional()
});

export async function confraPixWebhook(req, res) {
  try {
    const signature = req.headers['x-webhook-secret'];

    if (env.confraWebhookSecret && signature !== env.confraWebhookSecret) {
      return res.status(401).json({ error: 'Webhook não autorizado' });
    }

    const data = webhookSchema.parse(req.body);

    store.webhookEvents.push({
      id: crypto.randomUUID?.() || String(Date.now()),
      type: 'confrapix',
      payload: data,
      receivedAt: new Date().toISOString()
    });

    const charge = store.charges.find((item) => {
      if (data.uuid && item.gatewayChargeId === data.uuid) return true;
      if (data.chargeId && item.id === data.chargeId) return true;
      return false;
    });

    if (!charge) {
      return res.status(404).json({ error: 'Cobrança não encontrada' });
    }

    const isPaid =
      data.confirmed === true ||
      data.status === 'succeeded' ||
      data.status === 'paid';

    if (isPaid) {
      charge.status = 'paid';
      charge.paidAt = new Date().toISOString();
    }

    store.save();

    return res.json({ ok: true, chargeId: charge.id, status: charge.status });
  } catch (error) {
    if (error?.issues) {
      return res.status(400).json({ error: error.issues[0].message });
    }

    return res.status(500).json({ error: 'Erro ao processar webhook' });
  }
}