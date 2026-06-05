import PaymentClient from './PaymentClient';

async function getCharge(slug) {
  const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/charges/public/${slug}`, {
    cache: 'no-store'
  });

  if (!response.ok) {
    return null;
  }

  return response.json();
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const charge = await getCharge(slug);

  if (!charge) {
    return { title: 'Cobrança não encontrada | CobraFácil' };
  }

  return {
    title: `Pagar ${Number(charge.amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} | CobraFácil`,
    description: `Pague a cobrança de ${Number(charge.amount).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} gerada por CobraFácil para ${charge.customerName}.`
  };
}

export default async function PayPage({ params }) {
  const { slug } = await params;
  const charge = await getCharge(slug);

  if (!charge) {
    return (
      <main className="container" style={{ paddingTop: 40 }}>
        <div className="card" style={{ maxWidth: 600, margin: '40px auto', textAlign: 'center' }}>
          <h1 style={{ color: 'var(--danger-text)' }}>Cobrança não encontrada</h1>
          <p className="muted">O link que você acessou pode estar incorreto ou a cobrança foi removida.</p>
          <a href="/" className="btn btn-primary" style={{ marginTop: 16 }}>
            Voltar ao Início
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="container" style={{ paddingTop: 32 }}>
      <PaymentClient initialCharge={charge} slug={slug} />
    </main>
  );
}