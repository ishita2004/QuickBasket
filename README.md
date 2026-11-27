# Quick-commerce microservices starter

## Proposed monorepo layout

```text
apps/
  api-gateway/              # Routing, rate limits, JWT validation, /v1 versioning
  catalog-service/          # Product/category/store inventory; PostgreSQL + outbox
  basket-order-service/     # Basket/checkout/order lifecycle; MongoDB + Redis, own orders PostgreSQL
  genai-media-service/      # Image jobs, provider resiliency, S3-compatible media storage
packages/
  contracts/src/events.ts   # Versionable integration-event contracts
infra/                      # Deployment manifests and operational configuration
docker-compose.yml          # Local infrastructure dependencies
```

This starter implements `catalog-service` and `genai-media-service`; the other bounded contexts are deliberate scaffold slots. Services own their schemas and credentials. Do not have one service read another service's database.

## Run a no-infrastructure demo

If you cannot install Docker, databases, RabbitMQ, MinIO, or an AI provider, and Node.js is already available, run this standalone demo from the project folder:

```powershell
npm run dev:demo
```

It uses only Node.js built-ins, listens on `http://127.0.0.1:8080`, and keeps products and image jobs in memory. The storefront includes 20 sample products across all eight listed categories. Data is cleared when the process stops. Grocery product photos are stored locally under `apps/demo-server/public/products`, so they do not depend on third-party image hosting at runtime. Image generation returns a built-in SVG placeholder; this demo does not run the PostgreSQL/RabbitMQ/MongoDB/S3 microservice flow and is not production-secure. Try `GET /health`, `GET /v1/products`, or create a product:

```powershell
Invoke-RestMethod -Method Post -Uri http://127.0.0.1:8080/v1/products -ContentType 'application/json' -Body '{"name":"Fresh apples"}'
```

The demo also includes an optional Gemini-powered recipe suggestion in the basket. Put your Gemini API key in the ignored local `.env` file as `GEMINI_API_KEY=...` and restart the server; the key stays on the server and is not sent to the browser. `GEMINI_MODEL` defaults to `gemini-3-flash-preview`. Recipe generation uses minimal model thinking to leave enough output tokens for a complete recipe. Gemini calls use a 20-second timeout and bounded retries; if the provider is unavailable, times out, rejects the key/model, or no key is configured, the app selects a recipe from its in-memory local recipe collection.

The demo checkout validates a delivery address, offers delivery time and demo payment choices, applies the `HELLO10` discount, and confirms an in-memory order. No real payment is processed or delivery scheduled, and demo orders are cleared when the server restarts.

## Local setup

1. Copy `.env.example` to `.env` and set unique credentials and signing keys. `INTERNAL_JWT_SECRET` and `GATEWAY_JWT_SECRET` must be long random values; they are required and are never committed.
2. Set `CATALOG_DATABASE_URL`, `MEDIA_MONGODB_URL`, `RABBITMQ_URL`, `S3_ENDPOINT`, `S3_ACCESS_KEY`, `S3_SECRET_KEY`, and `PUBLIC_MEDIA_BASE_URL`. For host-run apps, example URL shapes are `postgresql://<catalog-user>:<catalog-password>@localhost:5432/catalog`, `mongodb://<media-user>:<media-password>@localhost:27018/media_jobs?authSource=admin`, `amqp://<rabbit-user>:<rabbit-password>@localhost:5672`, and `http://localhost:9000`. The S3 access key/secret must match the MinIO root credentials. For apps running in containers, use Compose service DNS names and container ports. AI credentials are optional: without them, services still start and image requests use the configured placeholder. To enable generation, configure `OPENAI_API_KEY` (optionally `OPENAI_BASE_URL`) or all Azure OpenAI settings.
3. Start infrastructure using `docker compose up -d`.
4. Run `npm install`, then start each app in its own terminal with `npm run dev:catalog` and `npm run dev:media`. If you do not have an LLM key yet, leave the AI credential fields blank; generated image requests will use the fallback placeholder URL.

The service URLs default to `http://localhost:8081` (catalog) and `http://localhost:8083` (media). Configure a development API gateway to issue short-lived HS256 tokens with issuer `api-gateway` and audience matching the target service. Never expose the signing secrets to untrusted clients.

## Asynchronous product image flow

1. `POST /v1/products` creates a product with the configured placeholder image and, in the same PostgreSQL transaction, an outbox record.
2. The catalog outbox publisher publishes durable `catalog.product-image-requested` events to the `domain.events` topic exchange. Publishing occurs only after commit; the event carries a short-lived service JWT.
3. The media consumer verifies issuer and audience, records a MongoDB job, calls OpenAI or Azure OpenAI with bounded retries and a circuit breaker, stores successful output in MinIO/S3, then publishes `catalog.product-image-generated`.
4. Provider or storage failures produce the placeholder URL and a `degraded` event instead. Catalog verifies the media service JWT and updates its product projection. The product read endpoint serves the placeholder until that update arrives.

The transactional outbox prevents losing the request between the catalog database commit and broker publication. Consumers should be idempotent in production: persist processed `eventId`s and use provider idempotency where available. Add broker dead-letter/retry queues, TLS, per-service broker principals, metrics, and tracing before production.

## Endpoints

- `POST /v1/products` — create product and asynchronously request an image (gateway JWT required).
- `GET /v1/products/:productId` — read the catalog projection.
- `POST /v1/images/generate` — protected direct generation endpoint; returns generated media or placeholder.
- `GET /v1/images/jobs/:jobId` — protected job status lookup.
- `GET /health` — liveness endpoint.

`docker-compose.yml` provisions isolated catalog and orders PostgreSQL instances, basket MongoDB and Redis, media-job MongoDB, RabbitMQ, and MinIO. The application containers are run separately for quick local development.
