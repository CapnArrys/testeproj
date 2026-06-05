import crypto from 'crypto';
import slugify from 'slugify';
import { z } from 'zod';
import { store } from '../data/store.js';
import { createPixCharge } from '../services/confrapix.service.js';
import { env } from '../config/env.js';
import { formatMoneyBRL } from '../utils/format.js';

const createChargeSchema = z.object({
  customerName: z.string().min(2, 'Nome do cliente é obrigatório'),
  customerPhone: z.string().optional().default(''),
  customerDocument: z.string().optional().default(''),
  amount: z.number().positive('Valor deve ser maior que zero'),
  description: z.string().min(3, 'Descrição deve ter pelo menos 3 caracteres'),
  dueDate: z.string().min(10, 'Data de vencimento inválida')
});

function getComputedStatus(charge) {
  if (charge.status === 'paid') return 'paid';

  const due = new Date(`${charge.dueDate}T23:59:59`);
  const now = new Date();

  if (charge.status === 'pending' && due < now) {
    return 'overdue';
  }

  return 'pending';
}

export async function createCharge(req, res) {
  try {
    const data = createChargeSchema.parse(req.body);

    const id = crypto.randomUUID();
    const slugBase = slugify(data.customerName, { lower: true, strict: true }) || 'cliente';
    const slug = `${slugBase}-${id.slice(0, 8)}`;

    const gateway = await createPixCharge({
      amountInCents: Math.round(data.amount * 100),
      description: data.description,
      customerName: data.customerName,
      customerDocument: data.customerDocument,
      dueDate: data.dueDate,
      externalReference: id
    });

    const charge = {
      id,
      userId: req.user.sub,
      customerName: data.customerName,
      customerPhone: data.customerPhone || '',
      customerDocument: data.customerDocument || '',
      amount: Number(data.amount),
      description: data.description,
      dueDate: data.dueDate,
      slug,
      status: 'pending',
      paidAt: null,
      createdAt: new Date().toISOString(),
      gateway: gateway.gateway,
      gatewayChargeId: gateway.gatewayChargeId,
      pixCopyPaste: gateway.pixCopyPaste,
      qrCodeDataUrl: gateway.qrCodeDataUrl,
      rawGatewayResponse: gateway.rawGatewayResponse
    };

    store.charges.push(charge);
    store.save();

    const publicUrl = `${env.frontendUrl}/pay/${slug}`;
    const whatsappText =
      `Olá, ${charge.customerName}! Segue sua cobrança referente a ${charge.description}. ` +
      `Valor: ${formatMoneyBRL(charge.amount)}. ` +
      `Vencimento: ${charge.dueDate}. ` +
      `Pague pelo link: ${publicUrl}`;

    return res.status(201).json({
      ...charge,
      computedStatus: getComputedStatus(charge),
      publicUrl,
      whatsappText
    });
  } catch (error) {
    if (error?.issues) {
      return res.status(400).json({ error: error.issues[0].message });
    }

    return res.status(500).json({ error: 'Erro ao criar cobrança' });
  }
}

export async function listCharges(req, res) {
  const items = store.charges
    .filter((charge) => charge.userId === req.user.sub)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .map((charge) => ({
      ...charge,
      computedStatus: getComputedStatus(charge)
    }));

  return res.json(items);
}

export async function getPublicCharge(req, res) {
  const charge = store.charges.find((item) => item.slug === req.params.slug);

  if (!charge) {
    return res.status(404).json({ error: 'Cobrança não encontrada' });
  }

  return res.json({
    id: charge.id,
    customerName: charge.customerName,
    customerDocument: charge.customerDocument || '',
    amount: charge.amount,
    description: charge.description,
    dueDate: charge.dueDate,
    status: charge.status,
    computedStatus: getComputedStatus(charge),
    qrCodeDataUrl: charge.qrCodeDataUrl,
    pixCopyPaste: charge.pixCopyPaste,
    paidAt: charge.paidAt
  });
}

export async function simulatePublicPayment(req, res) {
  const charge = store.charges.find((item) => item.slug === req.params.slug);

  if (!charge) {
    return res.status(404).json({ error: 'Cobrança não encontrada' });
  }

  charge.status = 'paid';
  charge.paidAt = new Date().toISOString();
  store.save();

  store.webhookEvents.push({
    id: crypto.randomUUID?.() || String(Date.now()),
    type: 'confrapix_simulator',
    payload: {
      uuid: charge.gatewayChargeId,
      status: 'succeeded',
      confirmed: true
    },
    receivedAt: new Date().toISOString()
  });
  store.save();

  return res.json({ ok: true, status: charge.status });
}