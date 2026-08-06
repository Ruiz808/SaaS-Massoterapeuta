# Planejamento Técnico - SaaS Gorette

## 1. Objetivo

Construir uma aplicação web responsiva/PWA para operação de uma empresa de massagens massoterápicas, atendendo três experiências principais:

- Cliente: acesso por QR Code ou link, escolha de serviço, anamnese, consentimento e pagamento.
- Empresa/tablet: fila operacional, atendimento, terapeuta, kit, consumo extra, limpeza, intercorrências e assinatura final.
- Gestão: indicadores operacionais, financeiros e de qualidade.

O produto deve nascer com base segura para virar SaaS multiunidade/multiclínica, mas o MVP precisa ser enxuto o suficiente para ser implementado, testado e operado rapidamente.

## 2. Correções Sobre o Planejamento Inicial

### 2.1. Anamnese antes do pagamento

O fluxo original colocava pagamento antes da anamnese. Isso cria risco operacional e jurídico: o cliente pode pagar e depois informar uma contraindicação que impede o atendimento.

Fluxo corrigido:

```text
Cliente acessa QR Code
-> escolhe serviço
-> informa dados mínimos
-> preenche anamnese
-> aceita termo de consentimento
-> vai para checkout
-> pagamento confirmado
-> pedido entra na fila da empresa
```

### 2.2. Biometria facial fora do MVP

Reconhecimento facial e biometria aumentam muito o risco técnico, jurídico e operacional. Biometria é dado pessoal sensível pela LGPD. No MVP, a identificação deve ser feita por:

- nome;
- telefone;
- código curto do pedido;
- QR Code do pedido;
- confirmação manual pela recepção.

Biometria só deve entrar depois de relatório de impacto, consentimento explícito destacado, política de retenção, justificativa clara de necessidade e alternativa não biométrica.

### 2.3. IA para validação de limpeza fora do MVP

Validação de limpeza por IA deve ser uma evolução. No MVP, o terapeuta/funcionário registra:

- status da limpeza;
- horário;
- responsável;
- foto opcional;
- observação opcional.

A IA pode entrar depois como apoio, nunca como única fonte de decisão operacional.

### 2.4. Um gateway no MVP

O planejamento anterior sugeria Stripe, Mercado Pago, Pagar.me e Asaas como opções. A decisão correta é manter uma camada interna simples de `PaymentProvider`, mas implementar apenas um gateway real no MVP.

Critério recomendado:

| Prioridade                                                      | Gateway provável                                              |
| --------------------------------------------------------------- | ------------------------------------------------------------- |
| Brasil, Pix, cartão local, parcelamento e aprovação local       | Mercado Pago ou Pagar.me                                      |
| Cobrança recorrente, Pix, boleto e simplicidade financeira      | Asaas                                                         |
| Checkout moderno, Apple Pay/Google Pay e expansão internacional | Stripe, validando suporte real para conta e métodos no Brasil |

Decisão do projeto: **Pagar.me** será o gateway inicial.

A integração deve começar usando sandbox, variáveis de ambiente e webhooks validados. Nenhuma chave do Pagar.me deve ser versionada no repositório.

### 2.5. Arquitetura robusta, mas MVP sem excesso

Next.js + NestJS + PostgreSQL é uma boa base. Redis, BullMQ, OpenTelemetry completo, Grafana, WAF, EKS/Fargate e materialized views podem entrar quando houver carga, jobs reais ou necessidade operacional.

O MVP deve começar simples, mas sem abrir mão de segurança em pagamento, LGPD, auditoria e isolamento de tenant.

## 3. Escopo do MVP

### 3.1. App do cliente

Funcionalidades:

1. Acessar cardápio via QR Code/link.
2. Selecionar serviço, duração e adicionais permitidos.
3. Informar nome e telefone.
4. Preencher anamnese antes do pagamento.
5. Aceitar termo de consentimento inicial.
6. Pagar com Pix e cartão pelo gateway escolhido.
7. Ver status do pedido.
8. Assinar termo final ao término da sessão, quando solicitado no tablet.

Fora do MVP:

- reconhecimento facial;
- login completo do cliente;
- histórico avançado do cliente;
- programa de fidelidade;
- recomendação de serviço por IA.

### 3.2. App da empresa no tablet

Perfis:

| Perfil        | Permissões                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Recepcionista | Ver fila, auxiliar cliente, associar kit, resolver pagamento pendente, liberar/cancelar pedido conforme regra          |
| Terapeuta     | Ver sessões atribuídas, iniciar/finalizar sessão, registrar consumo extra, registrar limpeza, registrar intercorrência |
| Gerente       | Ver operação, corrigir pedido, reatribuir terapeuta, resolver exceções                                                 |
| Admin         | Configurações, funcionários, serviços, permissões, relatórios financeiros                                              |

Funcionalidades:

1. Kanban/lista de pedidos por status.
2. Notificação de novo pedido pago.
3. Associação de terapeuta, sala e kit.
4. Início e fim da massagem com timestamp.
5. Registro de consumo extra.
6. Pagamento de consumo extra no final, quando aplicável.
7. Registro de limpeza básica.
8. Registro de intercorrência.
9. Assinatura final do cliente e terapeuta.
10. Finalização do pedido.

### 3.3. Painel gerencial

Indicadores iniciais:

| Métrica                                        | Uso                             |
| ---------------------------------------------- | ------------------------------- |
| Faturamento por dia/semana/mês                 | Visão financeira                |
| Serviços mais vendidos                         | Decisão comercial               |
| Ticket médio                                   | Precificação                    |
| Conversão QR Code -> pagamento                 | Otimização do cardápio/checkout |
| Pix vs cartão                                  | Estratégia de pagamento         |
| Tempo médio de atendimento                     | Eficiência operacional          |
| Tempo entre fim da massagem e limpeza validada | SLA interno                     |
| Produtividade por terapeuta                    | Gestão da equipe                |
| Intercorrências por período                    | Controle de qualidade           |
| Consumo extra por pedido                       | Upsell                          |

No MVP, esses relatórios podem ser consultas transacionais otimizadas. Views materializadas ou camada analítica separada ficam para quando o volume justificar.

## 4. Stack Técnica Recomendada

### 4.1. MVP

```text
Frontend:
Next.js + TypeScript + PWA
Tailwind CSS + shadcn/ui
React Hook Form + Zod

Backend:
NestJS + Fastify
Zod/OpenAPI ou DTOs com validação forte

Banco:
PostgreSQL
Prisma
Migrações versionadas

Pagamentos:
PaymentProvider Adapter
Gateway inicial: Pagar.me

Arquivos:
S3 compatível com URLs assinadas

Auth:
OIDC ou auth própria bem delimitada
RBAC
MFA obrigatório para gerente/admin

Observabilidade:
Sentry
logs estruturados

QA:
Vitest
Playwright
testes de integração da API
testes em sandbox do gateway
```

### 4.2. Evolução de produção

```text
Redis + BullMQ para jobs reais
OpenTelemetry completo
Grafana/CloudWatch
WAF
fila/outbox para eventos críticos
RDS/PostgreSQL gerenciado
CloudFront/CDN
infra em região adequada para operação brasileira
```

## 5. Arquitetura

```text
[Cliente via QR Code]
        |
        v
[Next.js PWA]
        |
        v
[NestJS API]
        |
        |---- PostgreSQL
        |---- S3 compatível
        |---- Gateway de pagamento
        |---- Serviço de notificações
        |
        v
[Webhooks + jobs]
        |
        v
[Tablet operacional / Painel gerencial]
```

Regras arquiteturais:

- o frontend nunca calcula preço final confiável;
- o backend cria o pedido e calcula preço;
- o gateway retorna eventos por webhook;
- webhooks são validados, idempotentes e auditáveis;
- pagamento, pedido e sessão têm estados separados;
- toda ação crítica gera `AuditLog`;
- toda tabela operacional nasce com `company_id` e, quando fizer sentido, `branch_id`.

## 6. Multi-Tenant

Como o objetivo é vender como SaaS para várias clínicas/unidades, a base deve nascer multi-tenant.

Regras:

- tabelas operacionais devem conter `company_id`;
- tabelas ligadas à unidade física devem conter `branch_id`;
- índices compostos devem começar por `company_id` e/ou `branch_id` quando a consulta for por tenant;
- nenhuma query operacional deve rodar sem escopo de tenant;
- usuários podem pertencer a uma ou mais empresas/unidades;
- permissões são avaliadas por tenant e filial.

Para o MVP, a interface pode operar uma empresa/unidade, mas o banco não deve precisar ser refeito para virar SaaS.

## 7. Modelo de Domínio Inicial

Entidades principais:

```text
Company
Branch
User
Role
UserRole
Customer
CustomerConsent
Anamnesis
Service
ServiceCategory
Addon
Order
OrderItem
Payment
PaymentWebhookEvent
TreatmentSession
TherapistAssignment
Room
Kit
KitUsage
ConsumptionTab
ConsumptionItem
CleaningValidation
IncidentReport
Signature
AuditLog
```

Separações importantes:

- `Order` representa a compra e o fluxo geral.
- `Payment` representa cobrança, confirmação, falha, estorno e conciliação.
- `TreatmentSession` representa execução do atendimento.
- `CleaningValidation` representa a etapa pós-atendimento.
- `ConsumptionTab` representa consumos extras associados ao pedido.

## 8. Máquinas de Estado

### 8.1. Pedido

```text
DRAFT
-> ANAMNESIS_PENDING
-> CHECKOUT_PENDING
-> PAYMENT_PENDING
-> PAID
-> WAITING_THERAPIST
-> IN_SERVICE
-> SERVICE_FINISHED
-> CLEANING_PENDING
-> FINAL_SIGNATURE_PENDING
-> COMPLETED
```

Estados excepcionais:

```text
CANCELED
PAYMENT_FAILED
REFUND_PENDING
REFUNDED
EXPIRED
```

### 8.2. Pagamento

```text
CREATED
-> PENDING
-> PAID
```

Estados excepcionais:

```text
FAILED
CANCELED
REFUND_PENDING
REFUNDED
CHARGEBACK
```

### 8.3. Sessão de atendimento

```text
ASSIGNED
-> STARTED
-> FINISHED
```

Estados excepcionais:

```text
INTERRUPTED
CANCELED
```

### 8.4. Limpeza

```text
PENDING
-> DONE
-> VALIDATED
```

Estados excepcionais:

```text
REJECTED
REWORK_REQUIRED
```

## 9. Pagamentos

O backend deve criar uma intenção/preferência/cobrança no gateway e retornar ao frontend apenas os dados necessários para exibir o checkout seguro.

Fluxo:

```text
Cliente confirma pedido
-> Backend calcula preço e cria Payment
-> Backend cria cobrança no gateway
-> Frontend exibe checkout/componente seguro
-> Gateway processa Pix/cartão
-> Gateway chama webhook
-> Backend valida assinatura do webhook
-> Backend registra PaymentWebhookEvent
-> Backend atualiza Payment de forma idempotente
-> Backend atualiza Order quando pagamento estiver confirmado
```

Regras:

- nunca salvar número de cartão, CVV ou dados sensíveis do cartão;
- usar componente hospedado, iframe ou tokenização oficial do gateway;
- validar assinatura de webhook;
- bloquear replay de webhook;
- tratar webhook duplicado como evento normal;
- não liberar atendimento apenas por retorno do frontend;
- liberar atendimento apenas por confirmação confiável do backend;
- criar rotina de conciliação para pedidos pagos no gateway e não refletidos no sistema.

## 10. Segurança e LGPD

Dados sensíveis envolvidos:

- dados de saúde/anamnese;
- assinatura;
- eventuais imagens de limpeza;
- dados de pagamento indiretos;
- futuramente, biometria.

Controles obrigatórios desde o MVP:

1. HTTPS obrigatório.
2. Não armazenar dados de cartão.
3. Criptografar dados sensíveis em repouso quando aplicável.
4. RBAC por perfil, empresa e filial.
5. MFA para gerente/admin.
6. Timeout curto em tablet.
7. Rate limit em login, checkout e APIs públicas.
8. Logs de auditoria para ações críticas.
9. Política de retenção para anamnese, assinaturas, imagens e logs.
10. Backups automáticos com teste de restauração.
11. Segredos fora do repositório.
12. Validação forte de input.
13. Proteção contra XSS, CSRF, SSRF, SQL injection e upload malicioso.
14. Webhooks com assinatura e idempotência.
15. Termos de consentimento versionados.
16. Canal/processo para exclusão e acesso a dados do titular.

Referência de segurança: usar OWASP ASVS como checklist, mirando nível compatível com aplicação que lida com pagamento e dados sensíveis.

## 11. Roadmap de Implementação

### Fase 0 - Fundação do produto

- confirmar gateway inicial;
- fechar perguntas da anamnese;
- fechar texto dos termos;
- definir perfis e permissões;
- definir serviços, adicionais e regras de preço;
- definir se MVP começa com uma unidade ou múltiplas unidades visíveis na UI.

### Fase 1 - Base técnica

- criar monorepo/app;
- configurar Next.js;
- configurar NestJS;
- configurar PostgreSQL/Prisma;
- criar autenticação;
- criar RBAC;
- criar modelo multi-tenant;
- criar auditoria básica.

### Fase 2 - Fluxo do cliente

- cardápio por QR Code;
- criação de pedido;
- anamnese;
- consentimento;
- checkout;
- webhook de pagamento;
- status do pedido.

### Fase 3 - Operação no tablet

- fila por status;
- atribuição de terapeuta/sala/kit;
- início e fim da sessão;
- consumo extra;
- limpeza;
- intercorrência;
- assinatura final;
- finalização.

### Fase 4 - Painel gerencial

- métricas iniciais;
- filtros por período;
- filtros por unidade/terapeuta/serviço;
- exportação simples, se necessário.

### Fase 5 - Hardening e produção

- testes E2E dos fluxos críticos;
- testes de webhook duplicado/fora de ordem;
- testes de pagamento sandbox;
- revisão LGPD;
- revisão OWASP ASVS;
- backups e restauração;
- observabilidade;
- deploy de produção.

## 12. Critérios de Pronto Para Começar a Implementação

Antes de codar, precisamos decidir:

1. Escopo exato da anamnese.
2. Texto do consentimento inicial e assinatura final.
3. Lista inicial de serviços, durações, preços e adicionais.
4. Perfis de usuário no MVP.
5. Se o MVP terá uma única empresa/unidade na UI ou multiunidade já visível.
6. Provedor de banco gerenciado e hospedagem da API.

Com essas decisões, a implementação pode começar pela Fase 1.

## 13. Decisões Confirmadas

| Tema                   | Decisão                                                                        |
| ---------------------- | ------------------------------------------------------------------------------ |
| Gateway inicial        | Pagar.me                                                                       |
| Estrutura do repo      | Monorepo organizado, sem dados sensíveis versionados                           |
| Gerenciador de pacotes | pnpm                                                                           |
| Banco/servidor         | Usar Neon/PostgreSQL e API em Render para não depender de banco/servidor local |

## 14. Estratégia de Infra Sem Banco Local

Para evitar dependência de banco ou servidor local na máquina de desenvolvimento, o projeto deve usar:

### 14.1. Desenvolvimento e staging

Opção recomendada:

```text
Web: Vercel
API NestJS: Render, Railway ou Fly.io
PostgreSQL: Neon ou Supabase
Storage: Cloudflare R2, Supabase Storage ou S3
Secrets: variáveis de ambiente da plataforma
```

Escolha prática inicial:

```text
PostgreSQL: Neon
API: Render
Web: Vercel
Storage: Cloudflare R2
```

Essa combinação mantém o banco e a API fora da máquina local, evita acoplamento desnecessário com um backend-as-a-service e continua compatível com Prisma, NestJS e deploys de preview/staging.

### 14.2. Produção mais robusta

Quando houver volume ou exigência maior:

```text
AWS CloudFront
AWS ECS Fargate ou App Runner
RDS PostgreSQL
ElastiCache Redis
S3
Secrets Manager
WAF
CloudWatch/OpenTelemetry
```

### 14.3. Regra de segurança

O repositório deve conter apenas arquivos de exemplo, como `.env.example`. Arquivos reais de ambiente, chaves do Pagar.me, URLs privadas de banco, tokens, secrets e credenciais nunca devem ser commitados.
