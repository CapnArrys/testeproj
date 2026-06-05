'use client';

import { useEffect, useState } from 'react';

function money(value) {
  return Number(value || 0).toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

export default function DashboardPage() {
  const [token, setToken] = useState('');
  const [summary, setSummary] = useState({
    totalReceived: 0,
    totalPending: 0,
    overdue: 0,
    customers: 0
  });
  const [charges, setCharges] = useState([]);
  const [createdCharge, setCreatedCharge] = useState(null);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    customerDocument: '',
    amount: '',
    description: '',
    dueDate: ''
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedToken = window.localStorage.getItem('cobrefacil_token') || '';
    setToken(savedToken);
  }, []);

  useEffect(() => {
    if (!token) return;

    async function loadData() {
      try {
        const [summaryRes, chargesRes] = await Promise.all([
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/summary`, {
            headers: { Authorization: `Bearer ${token}` }
          }),
          fetch(`${process.env.NEXT_PUBLIC_API_URL}/charges`, {
            headers: { Authorization: `Bearer ${token}` }
          })
        ]);

        const summaryData = await summaryRes.json();
        const chargesData = await chargesRes.json();

        if (!summaryRes.ok || !chargesRes.ok) {
          setError('Não foi possível carregar o painel.');
          return;
        }

        setSummary(summaryData);
        setCharges(chargesData);
      } catch {
        setError('Erro ao carregar dados do painel.');
      }
    }

    loadData();
  }, [token]);

  async function handleCreateCharge(event) {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('Faça login novamente.');
      return;
    }

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/charges`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          ...form,
          amount: Number(form.amount)
        })
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Erro ao criar cobrança');
        return;
      }

      setCreatedCharge(data);
      setForm({
        customerName: '',
        customerPhone: '',
        customerDocument: '',
        amount: '',
        description: '',
        dueDate: ''
      });

      const [summaryRes, chargesRes] = await Promise.all([
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/dashboard/summary`, {
          headers: { Authorization: `Bearer ${token}` }
        }),
        fetch(`${process.env.NEXT_PUBLIC_API_URL}/charges`, {
          headers: { Authorization: `Bearer ${token}` }
        })
      ]);

      setSummary(await summaryRes.json());
      setCharges(await chargesRes.json());
    } catch {
      setError('Não foi possível criar a cobrança.');
    }
  }

  return (
    <main className="container grid" style={{ paddingTop: 32 }}>
      <div className="header">
        <div>
          <h1>Painel</h1>
          <p className="muted">Acompanhe cobranças, pagamentos e clientes em um só lugar.</p>
        </div>
      </div>

      {error ? (
        <div className="card" style={{ borderColor: '#fecaca', color: '#b91c1c' }}>
          {error}
        </div>
      ) : null}

      <section className="grid-4">
        <div className="card">
          <div className="muted">Total recebido</div>
          <div className="kpi">{money(summary.totalReceived)}</div>
        </div>
        <div className="card">
          <div className="muted">Total pendente</div>
          <div className="kpi">{money(summary.totalPending)}</div>
        </div>
        <div className="card">
          <div className="muted">Cobranças vencidas</div>
          <div className="kpi">{summary.overdue}</div>
        </div>
        <div className="card">
          <div className="muted">Clientes</div>
          <div className="kpi">{summary.customers}</div>
        </div>
      </section>

      <section className="grid-2">
        <div className="card">
          <h2>Nova cobrança</h2>

          <form onSubmit={handleCreateCharge} className="grid" style={{ marginTop: 16 }}>
            <div>
              <label className="label">Nome do cliente</label>
              <input
                className="input"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                placeholder="Ex: João da Silva"
                required
              />
            </div>

            <div>
              <label className="label">CPF ou CNPJ (Opcional)</label>
              <input
                className="input"
                value={form.customerDocument}
                onChange={(e) => setForm({ ...form, customerDocument: e.target.value })}
                placeholder="Ex: 12345678900"
              />
            </div>

            <div>
              <label className="label">WhatsApp</label>
              <input
                className="input"
                value={form.customerPhone}
                onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                placeholder="Ex: 83999998888"
              />
            </div>

            <div>
              <label className="label">Valor</label>
              <input
                className="input"
                type="number"
                step="0.01"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Descrição do serviço</label>
              <input
                className="input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div>
              <label className="label">Data de vencimento</label>
              <input
                className="input"
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              />
            </div>

            <button className="btn btn-primary" type="submit">
              Gerar cobrança
            </button>
          </form>
        </div>

        <div className="card">
          <h2>Compartilhamento</h2>

          {createdCharge ? (
            <div className="grid" style={{ marginTop: 16 }}>
              <div>
                <div className="label">Link público</div>
                <p>{createdCharge.publicUrl}</p>
              </div>

              <div>
                <div className="label">Mensagem pronta</div>
                <textarea
                  className="input"
                  rows="6"
                  readOnly
                  value={createdCharge.whatsappText}
                />
              </div>

              <a
                className="btn btn-primary"
                href={`https://wa.me/?text=${encodeURIComponent(createdCharge.whatsappText)}`}
                target="_blank"
                rel="noreferrer"
              >
                Compartilhar no WhatsApp
              </a>
            </div>
          ) : (
            <p className="muted" style={{ marginTop: 16 }}>
              Crie uma cobrança para gerar link e mensagem pronta.
            </p>
          )}
        </div>
      </section>

      <section className="card">
        <h2>Cobranças</h2>

        <table className="table" style={{ marginTop: 12 }}>
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Descrição</th>
              <th>Valor</th>
              <th>Vencimento</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {charges.length ? (
              charges.map((charge) => (
                <tr key={charge.id}>
                  <td>
                    <div><strong>{charge.customerName}</strong></div>
                    {charge.customerDocument && (
                      <div className="muted" style={{ fontSize: '11px', marginTop: '4px' }}>
                        CPF/CNPJ: {charge.customerDocument}
                      </div>
                    )}
                  </td>
                  <td>{charge.description}</td>
                  <td>{money(charge.amount)}</td>
                  <td>{charge.dueDate}</td>
                  <td>
                    <span className={`badge ${charge.computedStatus}`}>
                      {charge.computedStatus === 'paid' ? 'Pago' : charge.computedStatus === 'overdue' ? 'Vencido' : 'Pendente'}
                    </span>
                  </td>
                  <td>
                    <div className="actions" style={{ gap: 6 }}>
                      <a
                        href={`/pay/${charge.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-light"
                        style={{ padding: '6px 10px', fontSize: '12px', minHeight: 'auto', borderRadius: '8px' }}
                      >
                        Página
                      </a>
                      <a
                        href={`https://wa.me/${charge.customerPhone ? charge.customerPhone.replace(/\D/g, '') : ''}?text=${encodeURIComponent(
                          `Olá, ${charge.customerName}! Segue sua cobrança referente a ${charge.description}. ` +
                          `Valor: ${money(charge.amount)}. ` +
                          `Vencimento: ${charge.dueDate}. ` +
                          `Pague pelo link: ${typeof window !== 'undefined' ? window.location.origin : ''}/pay/${charge.slug}`
                        )}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-primary"
                        style={{ padding: '6px 10px', fontSize: '12px', minHeight: 'auto', borderRadius: '8px' }}
                      >
                        Cobrar
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="muted" style={{ textAlign: 'center' }}>
                  Nenhuma cobrança criada ainda.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </main>
  );
}