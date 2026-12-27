import type { Metadata } from "next";
import TextPage from "@/components/TextPage";

export const metadata: Metadata = { title: "Terms | DermaAI" };

export default function TermsPage() {
  return (
    <TextPage title="Terms and conditions" intro="Effective August 2026.">
      <section>
        <h2>1. Not medical advice</h2>
        <p>
          DermaAI provides artificial intelligence-assisted ingredient safety and compatibility evaluations. DermaAI is{" "}
          <strong>not a licensed medical provider or dermatologist</strong>, and analysis results do not constitute formal medical diagnosis or
          treatment advice. Always perform a 24-hour patch test before introducing new skincare products.
        </p>
      </section>
      <section>
        <h2>2. Acceptable use</h2>
        <p>
          You agree to use DermaAI strictly for personal, non-commercial skincare scanning. Reverse engineering, automated web scraping of the
          scanning engine, or submitting malicious prompts intended to manipulate the Gemini API persona is strictly prohibited.
        </p>
      </section>
    </TextPage>
  );
}
