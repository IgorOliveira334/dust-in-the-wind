# Dust in the Wind

Aplicação web sobre futebol, desenvolvida com **Ionic, Angular e TypeScript**, com backend REST em Node.js.

## Funcionalidades

- Notícias relacionadas ao futebol.
- Consulta de partidas e placares.
- Cadastro, login, recuperação de senha e perfil.
- Chatbot conectado ao OpenRouter.
- Persistência local com Ionic Storage.
- Backend para proteger credenciais e intermediar integrações externas.

## Tecnologias

| Tecnologia | Uso |
| --- | --- |
| Angular e TypeScript | Interface, componentes e rotas |
| Ionic | Componentes de interface |
| SCSS | Estilização |
| RxJS | Fluxos assíncronos |
| Ionic Storage | Persistência local |
| Node.js e Express | API REST |
| PostgreSQL e Prisma | Banco de dados e ORM |
| API-Football | Dados de partidas |
| NewsData | Notícias |
| OpenRouter | Chatbot |
| Resend | E-mails de recuperação de senha |

As versões exatas das dependências estão registradas nos arquivos `package.json` e nos lockfiles.

## Requisitos

- Node.js e npm compatíveis com as dependências do frontend.
- Node.js 22.18 ou superior para o backend.
- PostgreSQL.
- Credenciais dos serviços externos que deseja habilitar.

## Executar localmente

### 1. Clonar e instalar o frontend

```bash
git clone https://github.com/IgorOliveira334/Dust-in-the-Wind.git
cd Dust-in-the-Wind
npm ci
```

### 2. Configurar o backend

Em outro terminal:

```bash
cd backend
npm ci
```

Copie `backend/.env.example` para `backend/.env` e configure, no mínimo:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET` com pelo menos 32 caracteres.

Configure também as chaves dos serviços externos que pretende utilizar. Nunca envie o arquivo `.env` real para o GitHub.

### 3. Preparar o banco e iniciar a API

Dentro da pasta `backend`:

```bash
npm run prisma:generate
npm run prisma:migrate:dev
npm run dev
```

A API local utiliza a porta `3333` por padrão.

### 4. Iniciar a aplicação web

Na raiz do projeto:

```bash
npm start
```

O arquivo `proxy.conf.json` encaminha as chamadas `/api/*` para o backend local.

## API de placares

A consulta utiliza:

```http
GET /api/football/fixtures
```

É possível consultar partidas ao vivo ou partidas de uma data específica. A chave da API-Football permanece no backend, nunca no código executado pelo navegador.

## Build, testes e qualidade

Na raiz do frontend:

```bash
npm run lint
npm test -- --watch=false --browsers=ChromeHeadless
npm run build -- --configuration production
```

No diretório `backend`:

```bash
npm test
npm run typecheck
npm run build
```

## Produção

A URL pública da API é configurada em `src/environments/environment.prod.ts`. As origens permitidas pelo CORS e a URL pública do frontend devem ser configuradas nas variáveis de ambiente do backend:

- `CORS_ORIGINS`
- `APP_BASE_URL`
- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`

O endpoint `/health` verifica a disponibilidade da API e a conexão com o banco de dados.

## Segurança

- Não versione arquivos `.env`, tokens ou chaves privadas.
- Mantenha credenciais de provedores externos exclusivamente no backend.
- Configure CORS com a origem real da aplicação web.
- Notícias, placares e chatbot dependem da disponibilidade e das credenciais dos serviços externos.

## Autor

**Igor Oliveira**

- [GitHub](https://github.com/IgorOliveira334)
- [LinkedIn](https://www.linkedin.com/in/igor-oliveira-15b949320/)
