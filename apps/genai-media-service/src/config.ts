import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.MEDIA_PORT ?? 8083),
  internalJwtSecret: required("INTERNAL_JWT_SECRET"),
  gatewayJwtSecret: required("GATEWAY_JWT_SECRET"),
  rabbitUrl: required("RABBITMQ_URL"),
  mongoUrl: required("MEDIA_MONGODB_URL"),
  mongoDatabase: process.env.MEDIA_MONGO_DATABASE ?? "media_jobs",
  s3Endpoint: required("S3_ENDPOINT"),
  s3Region: process.env.S3_REGION ?? "us-east-1",
  s3Bucket: process.env.S3_BUCKET ?? "generated-media",
  s3AccessKey: required("S3_ACCESS_KEY"),
  s3SecretKey: required("S3_SECRET_KEY"),
  publicMediaBaseUrl: required("PUBLIC_MEDIA_BASE_URL"),
  placeholderImageUrl: process.env.PLACEHOLDER_IMAGE_URL ?? "https://placehold.co/800x800?text=Image+Unavailable",
  openAiApiKey: process.env.OPENAI_API_KEY,
  openAiBaseUrl: process.env.OPENAI_BASE_URL,
  openAiImageModel: process.env.OPENAI_IMAGE_MODEL ?? "gpt-image-1",
  azureEndpoint: process.env.AZURE_OPENAI_ENDPOINT,
  azureApiKey: process.env.AZURE_OPENAI_API_KEY,
  azureApiVersion: process.env.AZURE_OPENAI_API_VERSION ?? "2024-10-21",
  azureImageDeployment: process.env.AZURE_OPENAI_IMAGE_DEPLOYMENT,
  imageTimeoutMs: Number(process.env.IMAGE_API_TIMEOUT_MS ?? 30000),
  imageRetryCount: Number(process.env.IMAGE_API_RETRY_COUNT ?? 3),
  breakerFailureThreshold: Number(process.env.CIRCUIT_BREAKER_FAILURE_THRESHOLD ?? 5),
  breakerResetMs: Number(process.env.CIRCUIT_BREAKER_RESET_MS ?? 30000)
};

if (config.azureEndpoint && (!config.azureApiKey || !config.azureImageDeployment)) {
  throw new Error("Azure OpenAI requires AZURE_OPENAI_API_KEY and AZURE_OPENAI_IMAGE_DEPLOYMENT");
}
