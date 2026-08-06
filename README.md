# SaaS Gorette

Aplicação web/PWA para operação de massagens massoterápicas, com fluxo de cliente via QR Code, operação em tablet e painel gerencial.

## Documentação

- [Planejamento técnico](docs/PLANEJAMENTO.md)
- [Estrutura do repositório](docs/ESTRUTURA_REPOSITORIO.md)
- [Segurança do repositório](docs/SEGURANCA_REPOSITORIO.md)

## Decisões iniciais

- Gateway de pagamento: Pagar.me.
- Gerenciador de pacotes: pnpm.
- Banco: PostgreSQL gerenciado, inicialmente Neon.
- API: NestJS hospedado fora da máquina local, inicialmente Render.
- Web: Next.js PWA, inicialmente Vercel.
- Storage: S3 compatível, inicialmente Cloudflare R2.

## Segurança

Não versionar credenciais, chaves de API, URLs privadas de banco, arquivos `.env` reais, dumps de banco ou dados reais de clientes. Use `.env.example` apenas como referência de configuração.

## Desenvolvimento

Este repositório usa monorepo com `pnpm` e Turborepo.

```bash
corepack pnpm install
corepack pnpm db:generate
corepack pnpm typecheck
corepack pnpm lint
corepack pnpm build
corepack pnpm test
```

Para iniciar tudo em modo desenvolvimento:

```bash
corepack pnpm dev
```

Apps:

- `apps/web`: Next.js PWA.
- `apps/api`: NestJS API com Fastify.

Pacotes:

- `packages/domain`: enums, estados e regras puras de domínio.
- `packages/database`: Prisma schema e Prisma Client.
- `packages/shared`: helpers compartilhados.

## Banco

O projeto está preparado para PostgreSQL gerenciado. Para rodar migrations ou a API conectada ao banco, configure `DATABASE_URL` nas variáveis de ambiente da plataforma ou em um `.env` local não versionado.

Seed demo:

```bash
corepack pnpm db:seed
```

O seed usa apenas dados fictícios e recusa banco local por padrão. Para um banco local intencional de desenvolvimento, defina `ALLOW_LOCAL_DATABASE_SEED=true`.

## API inicial

Catálogo público para QR Code:

```text
GET /v1/public/catalog/:companySlug/:branchSlug
```

Com o seed demo, a rota esperada é `/v1/public/catalog/gorette-demo/matriz`.
