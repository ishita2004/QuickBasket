import amqp, { type ConfirmChannel } from "amqplib";
import { randomUUID } from "node:crypto";
import { Pool } from "pg";
import type { ProductImageGenerated, ProductImageRequested } from "../../../packages/contracts/src/events.js";
import { config } from "./config.js";
import { createCatalogEventToken, verifyMediaEventToken } from "./security.js";

const exchange = "domain.events";
const pool = new Pool({ connectionString: config.databaseUrl });
let publisher: ConfirmChannel;

export async function initializeCatalog(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id UUID PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      image_url TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS outbox (
      id UUID PRIMARY KEY,
      routing_key TEXT NOT NULL,
      payload JSONB NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      published_at TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS outbox_unpublished_idx ON outbox (created_at) WHERE published_at IS NULL;
  `);

  const connection = await amqp.connect(config.rabbitUrl);
  const consumer = await connection.createChannel();
  publisher = await connection.createConfirmChannel();
  await consumer.assertExchange(exchange, "topic", { durable: true });
  await publisher.assertExchange(exchange, "topic", { durable: true });
  await consumer.assertQueue("catalog.product-image-generated", { durable: true });
  await consumer.bindQueue("catalog.product-image-generated", exchange, "catalog.product-image-generated");
  await consumer.prefetch(8);
  await consumer.consume("catalog.product-image-generated", (message) => {
    if (message) {
      void consumeGenerated(message, consumer);
    }
  });

  setInterval(() => {
    void publishOutbox().catch((error: unknown) => console.error("Catalog outbox publish failed", error));
  }, 1000).unref();
}

export async function createProduct(name: string, description?: string): Promise<{ id: string; name: string; imageUrl: string }> {
  const id = randomUUID();
  const imageUrl = config.placeholderImageUrl;
  const event: ProductImageRequested = {
    eventId: randomUUID(),
    occurredAt: new Date().toISOString(),
    productId: id,
    productName: name,
    description
  };
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      "INSERT INTO products (id, name, description, image_url) VALUES ($1, $2, $3, $4)",
      [id, name, description ?? null, imageUrl]
    );
    await client.query(
      "INSERT INTO outbox (id, routing_key, payload) VALUES ($1, $2, $3)",
      [event.eventId, "catalog.product-image-requested", JSON.stringify(event)]
    );
    await client.query("COMMIT");
    return { id, name, imageUrl };
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function publishOutbox(): Promise<void> {
  const result = await pool.query(
    "SELECT id, routing_key, payload FROM outbox WHERE published_at IS NULL ORDER BY created_at LIMIT 50"
  );
  for (const row of result.rows as Array<{ id: string; routing_key: string; payload: ProductImageRequested }>) {
    const token = await createCatalogEventToken();
    await new Promise<void>((resolve, reject) => {
      publisher.publish(
        exchange,
        row.routing_key,
        Buffer.from(JSON.stringify(row.payload)),
        {
          persistent: true,
          contentType: "application/json",
          messageId: row.id,
          headers: { authorization: `Bearer ${token}` }
        },
        (error) => error ? reject(error) : resolve()
      );
      publisher.waitForConfirms().then(resolve, reject);
    });
    await pool.query("UPDATE outbox SET published_at = now() WHERE id = $1 AND published_at IS NULL", [row.id]);
  }
}

async function consumeGenerated(message: amqp.ConsumeMessage, channel: amqp.Channel): Promise<void> {
  try {
    const auth = message.properties.headers?.authorization;
    if (typeof auth !== "string" || !auth.startsWith("Bearer ")) {
      throw new Error("Missing service JWT on ProductImageGenerated event");
    }
    await verifyMediaEventToken(auth.slice("Bearer ".length));
    const event = JSON.parse(message.content.toString()) as ProductImageGenerated;
    if (!event.productId || !event.imageUrl || !["generated", "degraded"].includes(event.status)) {
      throw new Error("Invalid ProductImageGenerated event");
    }
    await pool.query(
      "UPDATE products SET image_url = $1, updated_at = now() WHERE id = $2",
      [event.imageUrl, event.productId]
    );
    channel.ack(message);
  } catch (error) {
    console.error("Unable to process ProductImageGenerated event", error);
    channel.nack(message, false, false);
  }
}

export async function findProduct(id: string): Promise<{ id: string; name: string; description: string | null; imageUrl: string } | null> {
  const result = await pool.query(
    "SELECT id, name, description, image_url AS \"imageUrl\" FROM products WHERE id = $1",
    [id]
  );
  return result.rows[0] ?? null;
}
