import type { Metadata } from "next";
import TextPage from "@/components/TextPage";

export const metadata: Metadata = { title: "Privacy | DermaAI" };

export default function PrivacyPage() {
  return (
    <TextPage title="Privacy policy" intro="Last updated December 2026.">
      <section>
        <h2>1. What we store</h2>
        <p>
          We store your account (name and email), your skin profile, your scan history (product name, extracted ingredients and result) and
          how many scans you ran each day, in a Postgres database hosted by Neon. Our server checks your sign-in on every request and only
          reads or changes your own records. Label photos are never stored. Deleting your account removes all of this data.
        </p>
        <p>
          The list of products you mark as in your routine is kept in your browser, as scan reference numbers only. It is not sent to us.
        </p>
      </section>
      <section>
        <h2>2. Who processes your scans</h2>
        <p>
          To analyze a scan, our server sends the ingredients or label photo, the product name and your skin profile (without your name or
          email) to Google Gemini. We use its free tier, so Google may keep what it receives and use it to improve its products. Please
          photograph only the product label, and leave out anything personal. The sign-up page may also use Cloudflare Turnstile to block
          bots.
        </p>
      </section>
      <section>
        <h2>3. No data selling</h2>
        <p>
          DermaAI does not sell, rent, or commercialize your personal health or skin sensitivity data to advertising brokers or cosmetic
          manufacturers. Your data is used exclusively to generate compatibility analyses for your personal account.
        </p>
      </section>
    </TextPage>
  );
}
