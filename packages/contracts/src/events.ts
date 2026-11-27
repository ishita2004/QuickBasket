export interface ProductImageRequested {
  eventId: string;
  occurredAt: string;
  productId: string;
  productName: string;
  description?: string;
}

export interface ProductImageGenerated {
  eventId: string;
  occurredAt: string;
  productId: string;
  imageUrl: string;
  status: "generated" | "degraded";
}
