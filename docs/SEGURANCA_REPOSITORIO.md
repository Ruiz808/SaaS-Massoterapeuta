# Segurança do Repositório

Este repositório não deve conter segredos, credenciais, chaves privadas, tokens, URLs privadas de banco ou dados reais de clientes.

## Regras

- Usar `.env.example` apenas com placeholders.
- Nunca commitar `.env`, `.env.local`, `.env.production` ou variações reais.
- Configurar secrets diretamente nas plataformas de deploy.
- Usar chaves sandbox do Pagar.me em desenvolvimento.
- Usar chaves de produção apenas no ambiente de produção.
- Não commitar dumps de banco, prints com dados reais, comprovantes, assinaturas ou anexos de clientes.
- Antes de publicar o repositório, rodar uma verificação de secrets.

## Variáveis sensíveis

Exemplos de valores que não podem ser versionados:

- `DATABASE_URL`
- `PAGARME_API_KEY`
- `PAGARME_WEBHOOK_SECRET`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `AUTH_SECRET`
- chaves S3/R2/Supabase Storage
- DSNs privados com credenciais

## Estratégia

O código deve depender de variáveis de ambiente, mas o repositório deve conter somente nomes e exemplos seguros. Cada ambiente deve ter suas próprias credenciais:

- desenvolvimento;
- staging;
- produção.
