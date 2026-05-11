# Orchard OS

Project foundation for a field service management app tailored to New Zealand kiwifruit orchard contractors.

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Copy environment variables:

```bash
cp .env.example .env.local
```

3. Run the first Prisma migration:

```bash
pnpm prisma:migrate
```

4. Seed demo data:

```bash
pnpm seed
```

5. Start the dev server:

```bash
pnpm dev
```

Auth magic links are printed to the development console instead of being sent by email.

## Vercel + Supabase

For Vercel, use Supabase's transaction pooler connection string, not the
session pooler. Add Prisma's PgBouncer and connection limit parameters:

```env
DATABASE_URL="postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1&sslmode=require"
```

The session pooler on port `5432` is useful locally when direct IPv6 access is
not available, but serverless deployments can exhaust its session client cap.
