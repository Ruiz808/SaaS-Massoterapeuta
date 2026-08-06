# Estrutura do Repositório

O projeto deve usar monorepo com `pnpm`, separando aplicações, pacotes compartilhados e documentação.

## Estrutura recomendada

```text
.
├── apps
│   ├── web
│   │   └── Next.js PWA
│   └── api
│       └── NestJS API
├── packages
│   ├── config
│   │   └── configurações compartilhadas de lint/tsconfig
│   ├── database
│   │   └── Prisma schema, migrations e client
│   ├── domain
│   │   └── tipos, enums, regras puras e máquinas de estado
│   └── shared
│       └── utilitários compartilhados sem dependência de framework
├── docs
│   └── planejamento, decisões e segurança
├── .env.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

## Regras de organização

- `apps/web` contém somente a experiência web/PWA.
- `apps/api` contém HTTP, autenticação, RBAC, webhooks e integração com serviços externos.
- `packages/database` contém Prisma, migrations e seed seguro.
- `packages/domain` contém regras compartilháveis que não dependem de Next.js ou NestJS.
- `packages/shared` contém helpers genéricos e tipos compartilhados.
- Integração com Pagar.me deve ficar encapsulada dentro da API.
- O frontend nunca deve importar segredo, SDK privado de gateway ou lógica confiável de preço.
- Entidades, status e regras críticas devem nascer no domínio/banco, não espalhadas em componentes React.

## Segurança no monorepo

- Nenhum pacote deve conter `.env` real.
- Nenhum teste deve usar credenciais reais.
- Seeds devem usar dados fictícios.
- Fixtures não podem conter dados reais de clientes.
- Arquivos enviados por clientes não devem ser armazenados no repo.
