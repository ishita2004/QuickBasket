import Fastify from "fastify";
import { config } from "./config.js";
import { createProduct, findProduct, initializeCatalog } from "./outbox.js";
import { verifyGatewayToken } from "./security.js";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ status: "ok", service: "catalog-service" }));

app.post<{ Body: { name: string; description?: string; imageUrl?: string } }>("/v1/products", async (request, reply) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "Bearer token required" });
  }
  try {
    await verifyGatewayToken(authorization.slice("Bearer ".length));
  } catch {
    return reply.code(401).send({ error: "Invalid service token" });
  }
  const { name, description, imageUrl } = request.body ?? {};
  if (typeof name !== "string" || name.trim().length < 2) {
    return reply.code(400).send({ error: "name must contain at least 2 characters" });
  }
  if (imageUrl) {
    return reply.code(400).send({ error: "Provide images through the approved media workflow" });
  }
  const product = await createProduct(name.trim(), description?.trim());
  return reply.code(201).send(product);
});

app.get<{ Params: { productId: string } }>("/v1/products/:productId", async (request, reply) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "Bearer token required" });
  }
  try {
    await verifyGatewayToken(authorization.slice("Bearer ".length));
  } catch {
    return reply.code(401).send({ error: "Invalid service token" });
  }
  const product = await findProduct(request.params.productId);
  if (!product) {
    return reply.code(404).send({ error: "Product not found" });
  }
  return product;
});

async function start(): Promise<void> {
  await initializeCatalog();
  await app.listen({ host: "0.0.0.0", port: config.port });
}

start().catch((error: unknown) => {
  app.log.error(error, "Unable to start catalog-service");
  process.exitCode = 1;
});
