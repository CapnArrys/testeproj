import QRCode from 'qrcode';
import { env } from '../config/env.js';

export async function createPixCharge({
  amountInCents,
  description,
  customerName,
  customerDocument,
  dueDate,
  externalReference
}) {
  const isMock = !env.confraPixToken || env.confraPixToken === 'change-me' || env.confraPixToken === '';

  if (isMock) {
    const amount = (amountInCents / 100).toFixed(2);
    const safeName = customerName.slice(0, 25).toUpperCase();
    const pixCopyPaste = `00020126580014BR.GOV.BCB.PIX0136${externalReference}520400005303986540${amount}5802BR5913${safeName}6008CABEDELO62100506${dueDate.replace(/-/g, '').slice(2)}6304ABCD`;
    const qrCodeDataUrl = await QRCode.toDataURL(pixCopyPaste);

    return {
      gateway: 'confrapix',
      gatewayChargeId: externalReference,
      gatewayStatus: 'pending',
      pixCopyPaste,
      qrCodeDataUrl,
      rawGatewayResponse: {
        mocked: true,
        description
      }
    };
  }

  const amount = Number((amountInCents / 100).toFixed(2));
  const callbackUrl = `${env.backendUrl}/webhooks/confrapix`;
  const expirationDate = `${dueDate} 23:59:59`;

  const requestBody = {
    amount,
    description: description || 'Cobrança CobraFácil',
    expiration_date: expirationDate,
    callback_url: callbackUrl
  };

  if (customerDocument && customerName) {
    requestBody.customer_name = customerName;
    requestBody.customer_document = customerDocument.replace(/\D/g, '');
  }

  try {
    const response = await fetch(`${env.confraPixBaseUrl}/api/transaction-ec/store`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${env.confraPixToken}`
      },
      body: JSON.stringify(requestBody)
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || 'Erro na resposta do ConfraPix');
    }

    const transaction = data.transaction;
    const pixCopyPaste = transaction.pix.code;
    const qrCodeDataUrl = await QRCode.toDataURL(pixCopyPaste);

    return {
      gateway: 'confrapix',
      gatewayChargeId: transaction.uuid,
      gatewayStatus: transaction.status,
      pixCopyPaste,
      qrCodeDataUrl,
      rawGatewayResponse: data
    };
  } catch (error) {
    console.error('ConfraPix API Error:', error.message);
    throw new Error('Falha ao gerar cobrança no gateway de pagamento: ' + error.message);
  }
}