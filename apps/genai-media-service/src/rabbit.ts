import amqp, { type Channel, type ConfirmChannel, type ConsumeMessage } from "amqplib";
import type { ProductImageGenerated, ProductImageRequested } from "../../../packages/contracts/src/events.js";
import { config } from "./config.js";
import { completeJob, createJob } from "./jobs.js";
import { generateProductImage } from "./image-provider.js";
import { verifyInternalToken, createServiceToken } from "./security.js";
import { saveImage } from "./storage.js";

const exchange = "domain.events";
const requestQueue = "genai-media.product-image-requested";
const generatedRoutingKey = "catalog.product-image-generated";
let publisher: ConfirmChannel;

export async function initializeBroker(): Promise<void> {
  const connection = await amqp.connect(config.rabbitUrl);
  const consumer = await connection.createChannel();
  publisher = await connection.createConfirmChannel();

  await Promise.all([
    consumer.assertExchange(exchange, "topic", { durable: true }),
    publisher.assertExchange(exchange, "topic", { durable: true })
  ]);
  await consumer.assertQueue(requestQueue, { durable: true });
  await consumer.bindQueue(requestQueue, exchange, "catalog.product-image-requested");
  await consumer.prefetch(4);
  await consumer.consume(requestQueue, (message) => {
    if (message) {
      void handleRequest(message, consumer);
    }
  }, { noAck: false });
}

async function publishGenerated(event: ProductImageGenerated): Promise<void> {
  const token = await createServiceToken("genai-media-service", "catalog-service");
  await new Promise<void>((resolve, reject) => {
    publisher.publish(
      exchange,
      generatedRoutingKey,
      Buffer.from(JSON.stringify(event)),
      {
        persistent: true,
        contentType: "application/json",
        messageId: event.eventId,
        headers: { authorization: `Bearer ${token}` }
      },
      (error) => error ? reject(error) : resolve()
    );
    publisher.waitForConfirms().then(resolve, reject);
  });
}

async function handleRequest(message: ConsumeMessage, consumer: Channel): Promise<void> {
  try {
    const auth = message.properties.headers?.authorization;
    if (typeof auth !== "string" || !auth.startsWith("Bearer ")) {
      throw new Error("Missing service JWT on image request event");
    }
    await verifyInternalToken(auth.slice("Bearer ".length), "catalog-service", "genai-media-service");

    const event = JSON.parse(message.content.toString()) as ProductImageRequested;
    if (!event.eventId || !event.productId || !event.productName) {
      throw new Error("Invalid ProductImageRequested event");
    }

    const prompt = [
      "Create a clean, photorealistic grocery product image on a neutral white background.",
      `Product: ${event.productName}.`,
      event.description ? `Description: ${event.description}.` : "",
      "No text, labels, logos, packaging claims, watermark, or additional objects."
    ].filter(Boolean).join(" ");

    const jobId = await createJob(event.productId, prompt);
    let imageUrl = config.placeholderImageUrl;
    let status: ProductImageGenerated["status"] = "degraded";
    let failureMessage: string | undefined;
    try {
      imageUrl = await saveImage(event.productId, await generateProductImage(prompt));
      status = "generated";
    } catch (error) {
      failureMessage = error instanceof Error ? error.message : "Image generation failed";
      console.error("Image generation degraded to placeholder", { productId: event.productId, error: failureMessage });
    }

    await completeJob(jobId, status, imageUrl, failureMessage);
    await publishGenerated({
      eventId: event.eventId,
      occurredAt: new Date().toISOString(),
      productId: event.productId,
      imageUrl,
      status
    });
    consumer.ack(message);
  } catch (error) {
    console.error("Unable to process ProductImageRequested event", error);
    consumer.nack(message, false, false);
  }
}
