import Fastify from "fastify";
import { config } from "./config.js";
import { createJob, completeJob, findJob, initializeJobs } from "./jobs.js";
import { generateProductImage } from "./image-provider.js";
import { initializeBroker } from "./rabbit.js";
import { verifyGatewayToken } from "./security.js";
import { initializeStorage, saveImage } from "./storage.js";

const app = Fastify({ logger: true });

app.get("/health", async () => ({ status: "ok", service: "genai-media-service" }));

app.post<{ Body: { productId?: string; prompt: string } }>("/v1/images/generate", async (request, reply) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "Bearer token required" });
  }
  try {
    await verifyGatewayToken(authorization.slice("Bearer ".length));
  } catch {
    return reply.code(401).send({ error: "Invalid service token" });
  }
  if (typeof request.body?.prompt !== "string" || request.body.prompt.trim().length < 3) {
    return reply.code(400).send({ error: "prompt must contain at least 3 characters" });
  }

  const productId = request.body.productId;
  const prompt = request.body.prompt.trim();
  const jobId = await createJob(productId, prompt);
  let imageUrl = config.placeholderImageUrl;
  let status: "generated" | "degraded" = "degraded";
  try {
    imageUrl = await saveImage(productId ?? jobId, await generateProductImage(prompt));
    status = "generated";
  } catch (error) {
    request.log.error({ err: error, jobId }, "Image generation failed; returning placeholder");
  }
  await completeJob(jobId, status, imageUrl, status === "degraded" ? "Provider/storage unavailable" : undefined);
  return reply.code(status === "generated" ? 201 : 202).send({ jobId, status, imageUrl });
});

app.get<{ Params: { jobId: string } }>("/v1/images/jobs/:jobId", async (request, reply) => {
  const authorization = request.headers.authorization;
  if (!authorization?.startsWith("Bearer ")) {
    return reply.code(401).send({ error: "Bearer token required" });
  }
  try {
    await verifyGatewayToken(authorization.slice("Bearer ".length));
  } catch {
    return reply.code(401).send({ error: "Invalid service token" });
  }
  const job = await findJob(request.params.jobId);
  if (!job) {
    return reply.code(404).send({ error: "Image job not found" });
  }
  return {
    jobId: job._id?.toHexString(),
    productId: job.productId,
    status: job.status,
    imageUrl: job.imageUrl,
    createdAt: job.createdAt
  };
});

async function start(): Promise<void> {
  await Promise.all([initializeJobs(), initializeStorage()]);
  await initializeBroker();
  await app.listen({ host: "0.0.0.0", port: config.port });
}

start().catch((error: unknown) => {
  app.log.error(error, "Unable to start genai-media-service");
  process.exitCode = 1;
});
