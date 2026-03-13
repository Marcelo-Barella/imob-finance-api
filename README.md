# imob-finance-api

Backend API for imob-finance with third-party integration.

## Setup

```bash
npm install
cp .env.example .env
npx prisma generate
npx prisma migrate dev --name init
npm run build
```

## Run

```bash
npm run dev
```

## API

- `POST /api/api-keys` - Create API key (returns key once; store securely)
- `GET /api/entradas` - List income entries (requires `Authorization: Bearer <key>`)
- `POST /api/entradas` - Create income entry
- `GET /api/saidas` - List expense entries
- `POST /api/saidas` - Create expense entry
- `GET /api/financial/summary` - Balance summary
- `POST /api/import/csv` - Import CSV (multipart, `file`, `type`: entradas|saidas)
- `POST /api/import/excel` - Import Excel
- `POST /api/import/api` - Import via JSON `{ type, items }`
- `GET/POST /api/webhooks` - Webhook management

## Tests

```bash
npm test
```
