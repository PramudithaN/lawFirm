import Link from "next/link";
import { site } from "@/data/site";
import { localeLabels, locales } from "@/i18n/config";

export default function LanguageLandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#0B1220] px-6 text-white">
      <div className="w-full max-w-lg">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-blue-300">
          Colombo · Sri Lankan Law
        </p>
        <h1 className="mb-3 font-heading text-4xl font-semibold">{site.name}</h1>
        <p className="mb-8 text-white/70">Choose your language to continue.</p>
        <nav aria-label="Choose a language">
          <ul className="grid gap-3 sm:grid-cols-3">
            {locales.map((locale) => (
              <li key={locale}>
                <Link
                  href={`/${locale}/`}
                  lang={locale}
                  hrefLang={locale}
                  className="flex min-h-12 items-center justify-center rounded-xl border border-white/20 bg-white/5 px-4 text-sm font-medium text-white no-underline transition-colors hover:border-white/50 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-300"
                >
                  {localeLabels[locale].name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </main>
  );
}
