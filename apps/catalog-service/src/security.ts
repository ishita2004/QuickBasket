import { jwtVerify, SignJWT } from "jose";
import { config } from "./config.js";

const internalKey = new TextEncoder().encode(config.internalJwtSecret);
const gatewayKey = new TextEncoder().encode(config.gatewayJwtSecret);

export async function createCatalogEventToken(): Promise<string> {
  return new SignJWT({ scope: "events:publish" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer("catalog-service")
    .setAudience("genai-media-service")
    .setIssuedAt()
    .setExpirationTime("2m")
    .sign(internalKey);
}

export async function verifyMediaEventToken(token: string): Promise<void> {
  await jwtVerify(token, internalKey, {
    issuer: "genai-media-service",
    audience: "catalog-service",
    algorithms: ["HS256"]
  });
}

export async function verifyGatewayToken(token: string): Promise<void> {
  await jwtVerify(token, gatewayKey, {
    issuer: "api-gateway",
    audience: "catalog-service",
    algorithms: ["HS256"]
  });
}
