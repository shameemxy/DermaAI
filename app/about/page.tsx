import type { Metadata } from "next";
import TextPage from "@/components/TextPage";

export const metadata: Metadata = { title: "About | DermaAI" };

export default function AboutPage() {
  return (
    <TextPage title="About DermaAI" intro="The same product can calm one person's skin and irritate another's. DermaAI reads the ingredient list with your skin in mind.">
      <section>
        <h2>Where the answer comes from</h2>
        <p>
          Our server sends each scan to Google Gemini, which reads the ingredients and compares them with your skin persona. API keys stay on
          the server and never reach your browser.
        </p>
      </section>
      <section id="compatibility">
        <h2>How the compatibility score works</h2>
        <p>
          The score out of 100 is worked out by fixed rules in the app. Every ingredient earns points: 100 if it is often used for one of
          your goals, 90 if nothing speaks against it, 70 if we have no notes on it, 40 if it is worth watching, and 0 if it is on your avoid
          list. The average of those points is the score.
        </p>
        <p>
          The verdict comes first. A product that is not a match keeps 40% of its points, so it can never score well. It is a guide for
          comparing products, not a medical measurement.
        </p>
      </section>
      <section id="scores">
        <h2>How the ingredient grades work</h2>
        <p>
          The pore-clogging and irritation grades run from 0 to 5. They come from one published lab study: J. E. Fulton Jr.,
          &ldquo;Comedogenicity and irritancy of commonly used ingredients in skin care products&rdquo;, Journal of the Society of Cosmetic
          Chemists, volume 40, pages 321 to 333, 1989.
        </p>
        <p>
          The study tested single ingredients on rabbit ears. Human skin can react differently, and so can a finished product, because the
          amount and the rest of the formula matter. Use a grade as a hint, not a verdict.
        </p>
        <p>
          Where the study found a range, we show the range. Where it did not test an ingredient, the card says &ldquo;Not scored&rdquo;. We
          do not estimate missing grades.
        </p>
      </section>
      <section>
        <h2>Notes, avoid list and routine checks</h2>
        <p>
          The short notes, avoid list matches and routine conflicts come from fixed rules inside the app, not from Gemini. The list of
          products in your routine is kept in this browser.
        </p>
      </section>
      <section>
        <h2>Private to your account</h2>
        <p>
          Your skin persona and scans are stored in a Neon Postgres database. Our server checks your sign-in on every request and only reads
          or changes records that belong to your account. Label photos are never stored.
        </p>
      </section>
    </TextPage>
  );
}
