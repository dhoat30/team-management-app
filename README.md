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
