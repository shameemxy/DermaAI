import Link from "next/link";

export default function SiteFooter({ dark = false }: { dark?: boolean }) {
  return (
    <footer className={`mx-6 py-8 text-[15px] md:mx-10 ${dark ? "text-taupe" : "border-t border-taupe text-chocolate"}`}>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <p className="max-w-prose">DermaAI is a guide to ingredients. It does not replace a dermatologist.</p>
        <nav aria-label="Footer" className="flex gap-6">
          <Link href="/about" className="link">About</Link>
          <Link href="/privacy" className="link">Privacy</Link>
          <Link href="/terms" className="link">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
