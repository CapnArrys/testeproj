# Arquitetura CobraFácil

## Componentes
- Frontend em Next.js para landing, autenticação, dashboard e página pública de cobrança.
- Backend em Express para autenticação, gestão de cobranças, resumo do dashboard e webhooks.
- Serviço isolado para integração de pagamento com ConfraPix.
- Store em memória no MVP atual, com migração planejada para PostgreSQL.

## Fluxo
1. Usuário se cadastra e faz login.
2. Usuário cria uma cobrança.
3. Backend chama o adapter de pagamento.
4. Sistema retorna QR Code, código copia e cola e link público.
5. Cliente abre a página de pagamento.
6. Gateway envia confirmação por webhook.
7. Sistema atualiza o status da cobrança para pago.
8. Dashboard reflete os totais atualizados.

## Decisões
- ConfraPix como fluxo principal do MVP.
- Link público da cobrança como tela de pagamento.
- Webhook separado para confirmação automática.
- Backend desacoplado por camadas para facilitar troca do gateway.