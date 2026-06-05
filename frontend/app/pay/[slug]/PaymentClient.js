'use client';

import { useState, useEffect } from 'react';

function money(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function Confetti() {
  const particles = Array.from({ length: 60 });
  return (
    <div className="confetti-container">
      {particles.map((_, i) => {
        const style = {
          left: `${Math.random() * 100}%`,
          top: `-20px`,
          backgroundColor: ['#6366f1', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'][
            Math.floor(Math.random() * 6)
          ],
          width: `${Math.random() * 6 + 6}px`,
          height: `${Math.random() * 12 + 6}px`,
          animationDelay: `${Math.random() * 2}s`,
          animationDuration: `${Math.random() * 2 + 1.5}s`,
          transform: `rotate(${Math.random() * 360}deg)`
        };
        return <div key={i} className="confetti-particle" style={style} />;
      })}
    </div>
  );
}

export default function PaymentClient({ initialCharge, slug }) {
  const [charge, setCharge] = useState(initialCharge);
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [simulatingError, setSimulatingError] = useState('');

  // Polling logic
  useEffect(() => {
    if (charge.status === 'paid') return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/charges/public/${slug}`
        );
        if (res.ok) {
          const data = await res.json();
          setCharge(data);
          if (data.status === 'paid') {
            clearInterval(interval);
          }
        }
      } catch (err) {
        console.error('Erro ao buscar status da cobrança:', err);
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [charge.status, slug]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(charge.pixCopyPaste);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Erro ao copiar código:', err);
    }
  };

  const handleSimulatePayment = async () => {
    setSimulating(true);
    setSimulatingError('');
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/charges/public/${slug}/simulate-pay`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }
      );
      if (!res.ok) {
        const data = await res.json();
        setSimulatingError(data.error || 'Erro ao simular pagamento.');
        return;
      }
      const data = await res.json();
      if (data.ok) {
        // Trigger checkmark and update status
        setCharge((prev) => ({
          ...prev,
          status: 'paid',
          computedStatus: 'paid',
          paidAt: new Date().toISOString()
        }));
      }
    } catch {
      setSimulatingError('Não foi possível conectar ao servidor para simular.');
    } finally {
      setSimulating(false);
    }
  };

  const isPaid = charge.status === 'paid';

  return (
    <div style={{ position: 'relative' }}>
      {isPaid && <Confetti />}

      <div className="card" style={{ maxWidth: 600, margin: '0 auto', overflow: 'hidden' }}>
        {isPaid ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
              <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
              <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
            </svg>
            <h1 style={{ color: 'var(--success-text)', fontSize: '28px', marginTop: 12 }}>
              Pagamento Confirmado!
            </h1>
            <p className="muted" style={{ marginBottom: 24 }}>
              Esta cobrança foi paga com sucesso via Pix.
            </p>

            <div
              style={{
                background: 'rgba(255,255,255,0.03)',
                borderRadius: '12px',
                padding: '16px',
                textAlign: 'left',
                border: '1px solid var(--border)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Serviço:</span>
                <strong>{charge.description}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Cliente:</span>
                <strong>{charge.customerName}</strong>
              </div>
              {charge.customerDocument && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="muted">CPF/CNPJ:</span>
                  <strong>{charge.customerDocument}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Valor:</span>
                <strong style={{ color: 'var(--success-text)' }}>{money(charge.amount)}</strong>
              </div>
              {charge.paidAt && (
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="muted">Pago em:</span>
                  <strong>{new Date(charge.paidAt).toLocaleString('pt-BR')}</strong>
                </div>
              )}
            </div>

            <a
              href="/"
              className="btn btn-light"
              style={{ marginTop: 24, width: '100%', borderRadius: '12px' }}
            >
              Voltar ao Início
            </a>
          </div>
        ) : (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <p className="muted" style={{ margin: 0, textTransform: 'uppercase', fontSize: '12px', letterSpacing: '0.05em' }}>
                Pagamento por Pix
              </p>
              <span className={`badge ${charge.computedStatus}`}>
                {charge.computedStatus === 'overdue' ? 'Vencido' : 'Pendente'}
              </span>
            </div>
            <h1 style={{ margin: '8px 0 20px', fontSize: '28px' }}>Pagar cobrança</h1>

            <div
              style={{
                background: 'rgba(255,255,255,0.02)',
                borderRadius: '12px',
                padding: '16px',
                border: '1px solid var(--border)',
                marginBottom: 24
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Prestador:</span>
                <strong>CobraFácil Freelancer</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Cliente:</span>
                <strong>{charge.customerName}</strong>
              </div>
              {charge.customerDocument && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span className="muted">CPF/CNPJ:</span>
                  <strong>{charge.customerDocument}</strong>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Serviço:</span>
                <strong>{charge.description}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span className="muted">Vencimento:</span>
                <strong>{charge.dueDate}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">Valor total:</span>
                <strong style={{ fontSize: '18px', color: 'var(--primary)' }}>
                  {money(charge.amount)}
                </strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 24 }}>
              <div
                style={{
                  background: 'white',
                  padding: '12px',
                  borderRadius: '16px',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}
              >
                <img
                  src={charge.qrCodeDataUrl}
                  alt="QR Code Pix"
                  width="220"
                  height="220"
                  style={{ display: 'block' }}
                />
              </div>
              <p className="muted" style={{ fontSize: '13px', marginTop: 12, textAlign: 'center' }}>
                Abra o app do seu banco e escaneie o QR Code acima.
              </p>
            </div>

            <div style={{ marginBottom: 24 }}>
              <label className="label">Pix copia e cola</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <input
                  className="input"
                  readOnly
                  value={charge.pixCopyPaste}
                  style={{ fontFamily: 'monospace', fontSize: '13px' }}
                />
                <button className="btn btn-primary" onClick={handleCopy} style={{ borderRadius: '12px' }}>
                  {copied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>
            </div>

            {/* Simulator details for judges */}
            <div
              style={{
                border: '1px dashed rgba(99, 102, 241, 0.4)',
                background: 'rgba(99, 102, 241, 0.05)',
                borderRadius: '14px',
                padding: '16px',
                textAlign: 'center'
              }}
            >
              <h4 style={{ margin: '0 0 6px 0', color: 'var(--primary)' }}>
                ⚡ Simulação do Hackathon (Avaliadores)
              </h4>
              <p className="muted" style={{ fontSize: '12px', margin: '0 0 12px 0' }}>
                Simule o pagamento da cobrança de forma instantânea para testar a experiência real-time sem precisar de dinheiro real.
              </p>
              <button
                className="btn btn-primary"
                onClick={handleSimulatePayment}
                disabled={simulating}
                style={{ width: '100%', borderRadius: '10px', minHeight: '38px', background: 'var(--primary)' }}
              >
                {simulating ? 'Processando simulação...' : 'Simular Pagamento via Pix'}
              </button>
              {simulatingError && (
                <p style={{ color: 'var(--danger-text)', fontSize: '12px', margin: '6px 0 0 0' }}>
                  {simulatingError}
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
