import { defineConfig } from "@neon/config/v1";

// Services this app uses: Postgres (always on) and Managed Better Auth.
// Object Storage is left out on purpose: uploaded label photos are never stored.
export default defineConfig({
  auth: true,
});
