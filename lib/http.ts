import "server-only";
import { NextResponse } from "next/server";
import type { z } from "zod";

// Throw this anywhere inside route() to send a clean JSON error.
export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly code?: string
  ) {
    super(message);
  }
}

const NO_STORE = { "Cache-Control": "no-store" };

export function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: NO_STORE });
}

export function route(handler: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      return await handler(req);
    } catch (error) {
      if (error instanceof HttpError) {
        return json({ error: error.message, code: error.code }, error.status);
      }
      console.error(`${req.method} ${new URL(req.url).pathname} failed:`, error);
      return json({ error: "Something went wrong on our side. Please try again." }, 500);
    }
  };
}

// Reads at most maxBytes, so an oversized upload is refused without buffering it all.
async function readText(req: Request, maxBytes: number) {
  const tooLarge = () =>
    new HttpError(413, `That request is too large. The limit is ${Math.floor(maxBytes / 1024)} KB.`, "TOO_LARGE");

  if (Number(req.headers.get("content-length")) > maxBytes) throw tooLarge();
  if (!req.body) return "";

  const reader = req.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      throw tooLarge();
    }
    chunks.push(value);
  }
  return Buffer.concat(chunks).toString("utf8");
}

// Requiring application/json also stops cross-site HTML forms from posting here.
export async function readJson<T extends z.ZodType>(
  req: Request,
  schema: T,
  maxBytes = 16 * 1024
): Promise<z.output<T>> {
  const contentType = req.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") {
    throw new HttpError(415, "Send this request as JSON.", "UNSUPPORTED_TYPE");
  }

  let body: unknown;
  try {
    body = JSON.parse(await readText(req, maxBytes));
  } catch (error) {
    if (error instanceof HttpError) throw error;
    throw new HttpError(400, "The request is not valid JSON.", "INVALID_REQUEST");
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    // Only messages written in our own schemas are meant for people to read.
    const message = issue.code === "custom" ? issue.message : `Please check the ${issue.path.join(".") || "request"} field.`;
    throw new HttpError(400, message, "INVALID_REQUEST");
  }
  return parsed.data;
}
