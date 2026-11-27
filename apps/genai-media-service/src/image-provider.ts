import OpenAI, { AzureOpenAI } from "openai";
import { config } from "./config.js";
import { CircuitBreaker } from "./circuit-breaker.js";

const client = config.azureEndpoint
  ? new AzureOpenAI({
      endpoint: config.azureEndpoint,
      apiKey: config.azureApiKey,
      apiVersion: config.azureApiVersion,
      deployment: config.azureImageDeployment,
      timeout: config.imageTimeoutMs,
      maxRetries: 0
    })
  : config.openAiApiKey
    ? new OpenAI({
      apiKey: config.openAiApiKey,
      baseURL: config.openAiBaseUrl,
      timeout: config.imageTimeoutMs,
      maxRetries: 0
    })
    : undefined;

const breaker = new CircuitBreaker(config.breakerFailureThreshold, config.breakerResetMs);

function isRetryable(error: unknown): boolean {
  if (!(error instanceof OpenAI.APIError)) {
    return true;
  }
  return error.status === 408 || error.status === 429 || (error.status !== undefined && error.status >= 500);
}

async function generateOnce(prompt: string): Promise<Buffer> {
  if (!client) {
    throw new Error("Image generation is disabled: configure OPENAI_API_KEY or Azure OpenAI credentials");
  }
  const result = await client.images.generate({
    model: config.azureEndpoint ? config.azureImageDeployment! : config.openAiImageModel,
    prompt,
    size: "1024x1024",
    n: 1
  });
  const image = result.data?.[0];
  if (image?.b64_json) {
    return Buffer.from(image.b64_json, "base64");
  }
  if (image?.url) {
    const response = await fetch(image.url, { signal: AbortSignal.timeout(config.imageTimeoutMs) });
    if (!response.ok) {
      throw new Error(`Image download failed with HTTP ${response.status}`);
    }
    return Buffer.from(await response.arrayBuffer());
  }
  throw new Error("Image provider returned neither image data nor a URL");
}

async function generateWithRetry(prompt: string): Promise<Buffer> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= config.imageRetryCount; attempt += 1) {
    try {
      return await generateOnce(prompt);
    } catch (error) {
      lastError = error;
      if (attempt === config.imageRetryCount || !isRetryable(error)) {
        break;
      }
      const backoffMs = Math.min(8000, 250 * 2 ** attempt) + Math.floor(Math.random() * 150);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Image generation failed");
}

export function generateProductImage(prompt: string): Promise<Buffer> {
  return breaker.execute(() => generateWithRetry(prompt));
}
