import Link from "next/link";
import { notFound } from "next/navigation";
import { HomeExperience } from "@/features/site/components/home-experience";
import { PrivacyNotice } from "@/features/site/components/privacy-notice";
import { ScrollToTop } from "@/features/site/components/scroll-to-top";
import { SiteHeader } from "@/features/site/components/site-header";
import { site } from "@/data/site";
import { hasLocale, localeLabels, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const mailtoHref = `mailto:${site.email}`;

  return (
    <div id="top" className="min-h-screen bg-white text-[#0B1220]">
      <SiteHeader lang={lang} nav={t.nav} ui={t.ui} siteName={site.name} />

      <HomeExperience t={t} />

      {/* Sleek Modern Obsidian Footer */}
      <footer className="bg-[#0B1220] text-white py-12 border-t border-white/10">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-8 border-b border-white/10">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-2 mb-2.5">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white text-[11px] font-bold text-[#0B1220]">
                  FL
                </span>
                <span className="font-heading text-[16px] font-semibold tracking-tight text-white">
                  {site.name}
                </span>
              </div>
              <p className="text-[13.5px] leading-[1.6] text-white/65 max-w-[32ch] m-0 mb-2">
                {t.footer.tagline}
              </p>
              <p className="text-[12.5px] text-white/50 m-0">{site.address}</p>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-white/50 mb-3">
                {t.footer.explore}
              </h3>
              <ul className="flex flex-col gap-2 list-none m-0 p-0 text-[13.5px]">
                <li>
                  <a href="#services" className="text-white/75 hover:text-white no-underline">
                    {t.nav.services}
                  </a>
                </li>
                <li>
                  <a href="#reach" className="text-white/75 hover:text-white no-underline">
                    {t.nav.reach}
                  </a>
                </li>
                <li>
                  <a href="#about" className="text-white/75 hover:text-white no-underline">
                    {t.nav.about}
                  </a>
                </li>
                <li>
                  <a href="#process" className="text-white/75 hover:text-white no-underline">
                    {t.nav.process}
                  </a>
                </li>
                <li>
                  <a href="#faq" className="text-white/75 hover:text-white no-underline">
                    {t.nav.faq}
                  </a>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-white/50 mb-3">
                {t.footer.contact}
              </h3>
              <ul className="flex flex-col gap-2 list-none m-0 p-0 text-[13.5px]">
                <li>
                  <a href={mailtoHref} className="text-white/75 hover:text-white no-underline">
                    {site.email}
                  </a>
                </li>
                <li>
                  <a href="#booking" className="text-white/75 hover:text-white no-underline">
                    {t.nav.book}
                  </a>
                </li>
                <li>
                  <PrivacyNotice label={t.footer.privacyLink} />
                </li>
              </ul>
            </div>

            <div className="lg:col-span-2">
              <h3 className="text-[11.5px] font-semibold uppercase tracking-wider text-white/50 mb-3">
                {t.footer.languages}
              </h3>
              <ul className="flex flex-col gap-2 list-none m-0 p-0 text-[13.5px]">
                {locales.map((l) => (
                  <li key={l}>
                    <Link
                      href={`/${l}`}
                      className={`no-underline transition-colors ${
                        l === lang ? "font-medium text-white" : "text-white/65 hover:text-white"
                      }`}
                    >
                      {localeLabels[l].name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-6 mb-4 text-[12px] leading-[1.6] text-white/50 max-w-[78ch]">
            {t.footer.disclaimer}
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-white/55">
            <span>
              &copy; 2026 {site.name}. {t.footer.rights}
            </span>
            <div className="flex items-center gap-4 md:pr-12">
              <Link href={`/${lang}/admin`} className="text-white/40 hover:text-white/75 no-underline text-[12px]">
                {t.footer.adminLink}
              </Link>
              <span aria-hidden="true" className="text-white/20">·</span>
              <span>{t.footer.location}</span>
            </div>
          </div>
        </div>
      </footer>

      <ScrollToTop label={t.ui.scrollTop} />
    </div>
  );
}
