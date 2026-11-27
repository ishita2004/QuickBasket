import { CreateBucketCommand, HeadBucketCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { config } from "./config.js";

const s3 = new S3Client({
  endpoint: config.s3Endpoint,
  region: config.s3Region,
  forcePathStyle: true,
  credentials: {
    accessKeyId: config.s3AccessKey,
    secretAccessKey: config.s3SecretKey
  }
});

export async function initializeStorage(): Promise<void> {
  try {
    await s3.send(new HeadBucketCommand({ Bucket: config.s3Bucket }));
  } catch {
    await s3.send(new CreateBucketCommand({ Bucket: config.s3Bucket }));
  }
}

export async function saveImage(productId: string, image: Buffer): Promise<string> {
  const key = `products/${encodeURIComponent(productId)}/${randomUUID()}.png`;
  await s3.send(new PutObjectCommand({
    Bucket: config.s3Bucket,
    Key: key,
    Body: image,
    ContentType: "image/png",
    CacheControl: "public, max-age=31536000, immutable"
  }));
  return `${config.publicMediaBaseUrl.replace(/\/$/, "")}/${key}`;
}
