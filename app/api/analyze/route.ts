import { z } from "zod";
import { AI_UNAVAILABLE, analyzeIngredients } from "@/lib/ai/analyze";
import { requireUser } from "@/lib/auth/server";
import { getProfile, releaseScan, reserveScan, saveScan } from "@/lib/db";
import { HttpError, json, readJson, route } from "@/lib/http";
import { parseImageDataUrl } from "@/lib/image";
import { DAILY_SCAN_LIMIT, MAX_INGREDIENTS_CHARS, MAX_PRODUCT_NAME_CHARS, MAX_REQUEST_BYTES } from "@/lib/scan";

export const maxDuration = 60;

const bodySchema = z
  .strictObject({
    productName: z.string().trim().max(MAX_PRODUCT_NAME_CHARS).optional(),
    ingredientsText: z.string().trim().min(1).max(MAX_INGREDIENTS_CHARS).optional(),
    imageBase64: z.string().min(1).optional(),
  })
  .refine((body) => Boolean(body.ingredientsText) !== Boolean(body.imageBase64), {
    message: "Send either an ingredient list or a label photo.",
  });

// The order matters: identity, input and profile are all checked before a scan
// is counted, and a scan is counted before any provider is called.
export const POST = route(async (req) => {
  const user = await requireUser();
  const { productName, ingredientsText, imageBase64 } = await readJson(req, bodySchema, MAX_REQUEST_BYTES);
  const image = imageBase64 ? parseImageDataUrl(imageBase64) : undefined;

  const profile = await getProfile(user.id);
  if (!profile) throw new HttpError(409, "Please complete your skin profile first.", "PROFILE_REQUIRED");

  const reserved = await reserveScan(user.id);
  if (!reserved) {
    throw new HttpError(
      429,
      `You've used all ${DAILY_SCAN_LIMIT} scans for today. Your scans reset at midnight UTC.`,
      "DAILY_LIMIT_REACHED"
    );
  }

  let analysis;
  try {
    analysis = await analyzeIngredients({ profile, productName, ingredientsText, image });
  } catch (error) {
    if (error instanceof HttpError && error.code === AI_UNAVAILABLE) {
      await releaseScan(user.id, reserved.usageDate).catch((e) => console.error("Returning the scan failed:", e));
    }
    throw error;
  }

  const result = { product_name: productName || "Unknown Product", ...analysis };
  try {
    return json({ scan: await saveScan(user.id, result), saved: true, remaining: reserved.remaining });
  } catch (error) {
    // The analysis is already paid for, so show it even if it could not be stored.
    console.error("Saving the scan failed:", error);
    return json({
      scan: { ...result, scanned_at: new Date().toISOString() },
      saved: false,
      remaining: reserved.remaining,
    });
  }
});
