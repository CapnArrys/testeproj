import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container">
      <section className="hero">
        <div className="card">
          <p className="muted">Cobranças simples por Pix para autônomos</p>
          <h1>CobraFácil</h1>
          <p>
            Gere cobranças profissionais, compartilhe um link público com o cliente
            e acompanhe pagamentos em um painel simples.
          </p>

          <div className="actions" style={{ marginTop: 16 }}>
            <Link href="/register" className="btn btn-primary">
              Criar conta
            </Link>
            <Link href="/login" className="btn btn-light">
              Entrar
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-4">
        <div className="card">
          <h3>Cadastro rápido</h3>
          <p>Crie sua conta e comece a gerar cobranças em poucos minutos.</p>
        </div>
        <div className="card">
          <h3>Pix com QR Code</h3>
          <p>Entregue ao cliente um QR Code e um código copia e cola.</p>
        </div>
        <div className="card">
          <h3>Link público</h3>
          <p>Cada cobrança tem uma página própria para compartilhamento.</p>
        </div>
        <div className="card">
          <h3>Painel simples</h3>
          <p>Veja recebidos, pendentes, vencidos e quantidade de clientes.</p>
        </div>
      </section>
    </main>
  );
}