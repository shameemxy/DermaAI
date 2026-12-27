// Scan types and limits shared by the browser and the server.

export const DAILY_SCAN_LIMIT = 5;
export const MAX_REQUEST_BYTES = 4 * 1024 * 1024;
export const MAX_PRODUCT_NAME_CHARS = 200;
export const MAX_INGREDIENTS_CHARS = 5000;
export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

export type ImageMimeType = (typeof IMAGE_MIME_TYPES)[number];

export interface ScanIngredient {
  name: string;
  category: string;
}

export interface ScanResult {
  product_name: string;
  compatibility_status: "Compatible" | "Not Compatible";
  reasoning: string;
  scanned_at: string;
  ingredients?: ScanIngredient[];
}

export interface ScanRecord extends ScanResult {
  id: string;
  ingredients: ScanIngredient[];
}
