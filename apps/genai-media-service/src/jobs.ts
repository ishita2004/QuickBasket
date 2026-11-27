import { MongoClient, ObjectId, type Collection } from "mongodb";
import { config } from "./config.js";

export type JobStatus = "processing" | "generated" | "degraded";

export interface MediaJob {
  _id?: ObjectId;
  productId?: string;
  prompt: string;
  status: JobStatus;
  imageUrl?: string;
  error?: string;
  createdAt: Date;
  updatedAt: Date;
}

const mongo = new MongoClient(config.mongoUrl);
let jobs: Collection<MediaJob>;

export async function initializeJobs(): Promise<void> {
  await mongo.connect();
  jobs = mongo.db(config.mongoDatabase).collection<MediaJob>("image_jobs");
  await jobs.createIndex({ productId: 1, createdAt: -1 });
}

export async function createJob(productId: string | undefined, prompt: string): Promise<string> {
  const now = new Date();
  const result = await jobs.insertOne({ productId, prompt, status: "processing", createdAt: now, updatedAt: now });
  return result.insertedId.toHexString();
}

export async function completeJob(
  jobId: string,
  status: Exclude<JobStatus, "processing">,
  imageUrl: string,
  error?: string
): Promise<void> {
  await jobs.updateOne(
    { _id: new ObjectId(jobId) },
    { $set: { status, imageUrl, error, updatedAt: new Date() } }
  );
}

export async function findJob(jobId: string): Promise<MediaJob | null> {
  if (!ObjectId.isValid(jobId)) {
    return null;
  }
  return jobs.findOne({ _id: new ObjectId(jobId) });
}
