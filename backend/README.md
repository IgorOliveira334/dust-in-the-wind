# Dust in the Wind — API

Backend REST do aplicativo Ionic/Angular.

## Stack

- Node.js 22.18+
- TypeScript + Express 5
- PostgreSQL + Prisma ORM 7
- JWT para autenticação
- bcryptjs para hash de senhas
- Zod para validação
- OpenRouter para o assistente (opcional)
- Resend para e-mails transacionais (opcional)

## Rotas

| Método | Rota | Acesso |
| --- | --- | --- |
| GET | /health | Público; verifica API e banco |
| POST | /api/auth/register | Público; limitado |
| POST | /api/auth/login | Público; limitado |
| POST | /api/auth/forgot-password | Público; limitado; requer Resend |
| POST | /api/auth/reset-password | Público; limitado; token de uso único |
| GET | /api/auth/me | Token Bearer |
| PATCH | /api/auth/me | Token Bearer |
| POST | /api/chat | Público; limitado; requer OpenRouter |
| GET | /api/football/fixtures | Público; chave protegida no backend |
| GET | /api/news/latest | Público; chave protegida no backend |

## Configuração local

1. Instale Node.js 22.18+ ou 24.x.
2. Dentro de `backend/`, execute `npm ci`.
3. Copie `.env.example` para `.env`.
4. Preencha `DATABASE_URL`, `DIRECT_URL` e um `JWT_SECRET` aleatório com pelo menos 32 caracteres.
5. Para o assistente, configure `OPENROUTER_API_KEY`; opcionalmente ajuste `OPENROUTER_MODEL` (padrão: `openrouter/free`).
6. Para recuperação de senha, configure `RESEND_API_KEY`, `RESEND_FROM` com um remetente/domínio autorizado no Resend e `APP_BASE_URL` com a URL pública do frontend.
7. Configure `API_FOOTBALL_KEY` e `NEWSDATA_API_KEY` se for usar esses serviços.
8. Gere o Prisma Client: `npm run prisma:generate`.
9. Aplique as migrações: `npm run prisma:migrate:dev`.
10. Inicie: `npm run dev`.

As chaves de serviços externos ficam exclusivamente no backend. Nunca coloque chaves privadas nos arquivos Angular ou no GitHub.

## Deploy na nuvem

Configure um serviço Node no Render com:

- Root Directory: `backend`
- Build Command: `npm ci && npm run build`
- Start Command: `npm run prisma:migrate:deploy && npm start`
- Health Check Path: `/health`

Configure no painel do serviço, nunca no Git:

- `DATABASE_URL` (conexão com pooling para a aplicação)
- `DIRECT_URL` (conexão direta para migrations; pode ser igual à DATABASE_URL se não houver pooler)
- `JWT_SECRET`
- `TRUST_PROXY_HOPS` com o número exato de proxies reversos confiáveis (0 por padrão; configure 1 somente se houver um proxy confiável à frente da API)
- `NODE_ENV=production`
- `CORS_ORIGINS` com a origem HTTPS real do frontend
- `APP_BASE_URL` com a URL pública do frontend
- `OPENROUTER_API_KEY` e `OPENROUTER_MODEL`, se usar o assistente
- `RESEND_API_KEY` e `RESEND_FROM`, se usar recuperação de senha
- `NEWSDATA_API_KEY` e `API_FOOTBALL_KEY`, se usar notícias e futebol

O banco PostgreSQL deve ser provisionado separadamente. Em provedores como Neon, use a URL com pooling em DATABASE_URL e a URL direta em DIRECT_URL.

## Testes

```bash
npm test          # testes automatizados (node:test + tsx)
npm run typecheck # checagem de tipos sem gerar arquivos
```

## Cache das APIs externas

`/api/football/fixtures` e `/api/news/latest` guardam a resposta em memória
(placares ao vivo: 60 s; jogos por data: 10 min; notícias: 10 min) e juntam
requisições simultâneas em uma só chamada ao provedor. Isso protege a cota diária
da API-Football e do NewsData. O cache é por instância: com várias réplicas,
cada uma mantém o seu.

## Segurança e pendências operacionais

- Tokens de redefinição são aleatórios, armazenados somente como hash e expiram em 30 minutos; há no máximo um token ativo por usuário, imposto por índice único no PostgreSQL, e tokens expirados são removidos a cada novo pedido.
- O Express não confia em `X-Forwarded-For` por padrão (`TRUST_PROXY_HOPS=0`). Em produção atrás de proxy reverso, configure a quantidade real de saltos confiáveis para que HTTPS, IP do cliente e rate limit sejam interpretados corretamente; não use `1` sem confirmar a topologia.
- O JWT carrega uma impressão digital da senha atual e é conferido no banco a cada requisição autenticada. Trocar ou redefinir a senha invalida todas as sessões antigas; `PATCH /api/auth/me` devolve um token novo quando a senha muda.
- O login faz a comparação de senha mesmo quando o e-mail não existe, para o tempo de resposta não revelar quais e-mails têm conta.
- `POST /api/chat` é público e limitado por IP. Quem precisar controlar custo do OpenRouter deve exigir autenticação nessa rota.
- Se o app for empacotado com Capacitor (Android), a origem das requisições é `http://localhost` (ou `https://localhost`); inclua-a em `CORS_ORIGINS`.
- A resposta de solicitação de recuperação não revela se o e-mail existe.
- Senhas são armazenadas com bcrypt; o backend exige pelo menos 12 caracteres e limita o tamanho a 72 bytes em UTF-8 (o que pode representar menos de 72 caracteres quando há símbolos multibyte).
- O JWT expira em uma hora. Refresh tokens e revogação imediata de sessões ainda não estão implementados.
- O rate limit atual usa memória local do processo; para múltiplas instâncias, adote um store compartilhado.
- Configure backup, monitoramento e alertas no provedor de produção.
- O CI valida lint/build do frontend e build do backend; testes automatizados de integração ainda precisam ser ampliados.
