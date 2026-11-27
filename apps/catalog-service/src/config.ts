import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const config = {
  port: Number(process.env.CATALOG_PORT ?? 8081),
  databaseUrl: required("CATALOG_DATABASE_URL"),
  rabbitUrl: required("RABBITMQ_URL"),
  internalJwtSecret: required("INTERNAL_JWT_SECRET"),
  gatewayJwtSecret: required("GATEWAY_JWT_SECRET"),
  placeholderImageUrl: process.env.PLACEHOLDER_IMAGE_URL ?? "https://placehold.co/800x800?text=Image+Unavailable"
};
