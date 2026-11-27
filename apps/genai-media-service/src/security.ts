import { jwtVerify, SignJWT } from "jose";
import { config } from "./config.js";

const internalKey = new TextEncoder().encode(config.internalJwtSecret);
const gatewayKey = new TextEncoder().encode(config.gatewayJwtSecret);

export async function createServiceToken(issuer: string, audience: string): Promise<string> {
  return new SignJWT({ scope: "events:publish" })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setIssuedAt()
    .setExpirationTime("2m")
    .sign(internalKey);
}

export async function verifyInternalToken(token: string, issuer: string, audience: string): Promise<void> {
  await jwtVerify(token, internalKey, { issuer, audience, algorithms: ["HS256"] });
}

export async function verifyGatewayToken(token: string): Promise<void> {
  await jwtVerify(token, gatewayKey, {
    issuer: "api-gateway",
    audience: "genai-media-service",
    algorithms: ["HS256"]
  });
}
