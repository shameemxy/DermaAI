import { IMAGE_MIME_TYPES, MAX_REQUEST_BYTES, type ImageMimeType } from "@/lib/scan";

const MAX_SIDE = 2000;
// Leaves room for the rest of the request around the image.
const MAX_IMAGE_CHARS = MAX_REQUEST_BYTES - 64 * 1024;

// Shrinks a label photo in the browser so phone photos fit the 4 MB request
// limit. Redrawing it also drops hidden metadata such as GPS location.
export async function prepareImage(file: File): Promise<string> {
  if (!IMAGE_MIME_TYPES.includes(file.type as ImageMimeType)) {
    throw new Error("Please choose a JPEG, PNG or WebP image.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("That image could not be opened. Please try another one.");
  }

  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Your browser could not process that image.");
  context.fillStyle = "#fff"; // transparent areas would turn black in a JPEG
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  for (const quality of [0.85, 0.7, 0.5]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length <= MAX_IMAGE_CHARS) return dataUrl;
  }
  throw new Error("That photo is too detailed to send. Please crop it to the ingredient list.");
}
