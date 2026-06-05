# CobraFácil

Plataforma para autônomos e pequenos prestadores gerarem cobranças por Pix com link público, QR Code e painel simples de acompanhamento.

## Stack
- Frontend: Next.js 15
- Backend: Node.js + Express
- Banco: In-memory no MVP atual
- Pagamento: ConfraPix com adapter preparado
- Deploy: Vercel + Render/Railway

## Fluxo principal
1. Usuário cria conta.
2. Usuário faz login.
3. Usuário cria cobrança.
4. Backend gera QR Code e código Pix.
5. Sistema cria um link público da cobrança.
6. Cliente abre a página e realiza o pagamento.
7. Webhook confirma o pagamento.
8. Dashboard atualiza o status.

## Setup
### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

## Próximos passos
- Substituir store em memória por PostgreSQL/Supabase.
- Implementar cookies httpOnly para auth.
- Adicionar testes e logs de auditoria.