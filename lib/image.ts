import "server-only";
import { HttpError } from "@/lib/http";
import { IMAGE_MIME_TYPES, type ImageMimeType } from "@/lib/scan";

const startsWith = (bytes: Buffer, signature: number[], offset = 0) =>
  signature.every((byte, i) => bytes[offset + i] === byte);

const SIGNATURES: Record<ImageMimeType, (bytes: Buffer) => boolean> = {
  "image/jpeg": (b) => startsWith(b, [0xff, 0xd8, 0xff]),
  "image/png": (b) => startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  "image/webp": (b) => startsWith(b, [0x52, 0x49, 0x46, 0x46]) && startsWith(b, [0x57, 0x45, 0x42, 0x50], 8),
};

// Accepts a base64 data URL and checks the file's real signature, because the
// declared type is only whatever the sender wrote.
export function parseImageDataUrl(dataUrl: string): { mimeType: ImageMimeType; base64: string } {
  const comma = dataUrl.indexOf(",");
  const declared = /^data:([a-z]+\/[a-z0-9.+-]+);base64$/i.exec(dataUrl.slice(0, Math.max(comma, 0)).slice(0, 100))?.[1];
  const mimeType = IMAGE_MIME_TYPES.find((type) => type === declared?.toLowerCase());
  if (mimeType) {
    const bytes = Buffer.from(dataUrl.slice(comma + 1), "base64");
    if (SIGNATURES[mimeType](bytes)) return { mimeType, base64: bytes.toString("base64") };
  }
  throw new HttpError(415, "Please use a JPEG, PNG or WebP image.", "UNSUPPORTED_IMAGE");
}
