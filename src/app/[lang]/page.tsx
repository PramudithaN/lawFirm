import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalBooking } from "@/components/cal-booking";
import {
  ArrowIcon,
  CalendarIcon,
  GlobeIcon,
  IslandIcon,
  LinkIcon,
  MailIcon,
  PlusIcon,
  VideoIcon,
} from "@/components/icons";
import { ReachMap, type RegionKey } from "@/components/reach-map";
import { SiteHeader } from "@/components/site-header";
import { cal, site } from "@/data/site";
import { hasLocale, localeLabels, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

const introIcons = [IslandIcon, GlobeIcon, VideoIcon];
const bookingIcons = [CalendarIcon, MailIcon, LinkIcon];
const regionOrder: RegionKey[] = ["australia", "eastasia", "europe", "gulf"];

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();

  const t = await getDictionary(lang);
  const mailtoHref = `mailto:${site.email}`;
  const bookingFallbackHref = `mailto:${site.email}?subject=${encodeURIComponent("Consultation Request")}`;

  const regionNames: Record<RegionKey, string> = {
    australia: t.reach.regions.australia.name,
    eastasia: t.reach.regions.eastasia.name,
    europe: t.reach.regions.europe.name,
    gulf: t.reach.regions.gulf.name,
  };

  return (
    <div id="top" className="page-shell">
      <SiteHeader lang={lang} nav={t.nav} siteName={site.name} />

      <main>
        {/* Hero */}
        <section className="hero-section">
          <div className="container hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">{t.hero.eyebrow}</p>
              <h1 className="font-display hero-title">{t.hero.title}</h1>
              <p className="hero-lead">{t.hero.lead}</p>
              <div className="cta-row">
                <a className="btn btn-dark" href="#booking">
                  {t.hero.primary}
                  <ArrowIcon />
                </a>
                <a className="btn btn-outline" href="#reach">
                  {t.hero.secondary}
                </a>
              </div>
              <dl className="hero-stats">
                {t.hero.stats.map(([value, label]) => (
                  <div key={value} className="hero-stat">
                    <dt className="font-display">{value}</dt>
                    <dd>{label}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="hero-media">
              <Image
                src="/colombo-sunset.jpg"
                alt={t.hero.imageAlt}
                fill
                priority
                sizes="(max-width: 960px) 100vw, 48vw"
                className="cover-img"
              />
            </div>
          </div>
        </section>

        {/* Intro / About */}
        <section id="about" className="section section-muted">
          <div className="container">
            <p className="eyebrow">{t.intro.eyebrow}</p>
            <h2 className="font-display statement">{t.intro.statement}</h2>
            <div className="cards-3">
              {t.intro.cards.map((card, i) => {
                const Icon = introIcons[i] ?? GlobeIcon;
                return (
                  <article key={card.title} className="info-card">
                    <span className="card-icon">
                      <Icon />
                    </span>
                    <h3 className="card-title">{card.title}</h3>
                    <p className="card-text">{card.text}</p>
                    <a className="card-link" href={card.href}>
                      {card.cta}
                      <ArrowIcon />
                    </a>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Services */}
        <section id="services" className="section">
          <div className="container services-layout">
            <div className="services-intro">
              <p className="eyebrow">{t.services.eyebrow}</p>
              <h2 className="font-display section-title">{t.services.title}</h2>
              <p className="section-text">{t.services.text}</p>
              <a className="btn btn-dark" href="#booking">
                {t.services.cta}
                <ArrowIcon />
              </a>
              <div className="services-media">
                <Image
                  src="/legal-scales.jpg"
                  alt={t.services.imageAlt}
                  fill
                  sizes="(max-width: 960px) 100vw, 38vw"
                  className="cover-img"
                />
              </div>
            </div>

            <div className="services-list">
              {t.services.items.map(([title, description], i) => (
                <article key={title} className="service-item">
                  <span className="service-index">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="service-title">{title}</h3>
                    <p className="service-desc">{description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Rooted in Colombo */}
        <section className="section section-dark">
          <div className="container colombo-grid">
            <div className="colombo-copy">
              <p className="eyebrow eyebrow-light">{t.colombo.eyebrow}</p>
              <h2 className="font-display section-title section-title-light">{t.colombo.title}</h2>
              <p className="section-text section-text-light">{t.colombo.text}</p>
              <div className="cta-row">
                <a className="btn btn-light" href="#booking">
                  {t.colombo.primary}
                  <ArrowIcon />
                </a>
                <a className="btn btn-outline-light" href="#process">
                  {t.colombo.secondary}
                </a>
              </div>
              <div className="colombo-meta">
                <span className="chip">{t.colombo.chip}</span>
                <span className="coords">{site.coordinates}</span>
              </div>
            </div>

            <div className="colombo-media">
              <Image
                src="/colombo-skyline.jpg"
                alt={t.colombo.imageAlt}
                fill
                sizes="(max-width: 960px) 100vw, 48vw"
                className="cover-img"
              />
            </div>
          </div>
        </section>

        {/* Global Reach */}
        <section id="reach" className="section section-muted">
          <div className="container">
            <div className="section-header">
              <p className="eyebrow">{t.reach.eyebrow}</p>
              <h2 className="font-display section-title">{t.reach.title}</h2>
              <p className="section-text">{t.reach.text}</p>
            </div>

            <ReachMap
              label={t.reach.mapLabel}
              colomboLabel={t.reach.colombo}
              regionNames={regionNames}
            />

            <div className="reach-grid">
              <article className="region-card region-card-home">
                <p className="region-kicker">{t.reach.colombo}</p>
                <h3 className="region-name">{t.reach.homeTitle}</h3>
                <p className="region-desc">{t.reach.homeText}</p>
              </article>

              {regionOrder.map((key) => {
                const region = t.reach.regions[key];
                return (
                  <article key={key} className="region-card">
                    <div className="region-head">
                      <h3 className="region-name">{region.name}</h3>
                      <span className="region-count">
                        {region.countries.length} {t.reach.countLabel}
                      </span>
                    </div>
                    <ul className="country-list">
                      {region.countries.map((country) => (
                        <li key={country}>{country}</li>
                      ))}
                    </ul>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Process */}
        <section id="process" className="section">
          <div className="container">
            <div className="section-header">
              <p className="eyebrow">{t.process.eyebrow}</p>
              <h2 className="font-display section-title">{t.process.title}</h2>
              <p className="section-text">{t.process.text}</p>
            </div>

            <ol className="process-grid">
              {t.process.steps.map(([title, text], i) => (
                <li key={title} className="process-step">
                  <span className="step-num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="step-title">{title}</h3>
                  <p className="step-text">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Booking */}
        <section id="booking" className="section section-muted">
          <div className="container booking-grid">
            <div className="booking-copy">
              <p className="eyebrow">{t.booking.eyebrow}</p>
              <h2 className="font-display section-title">{t.booking.title}</h2>
              <p className="section-text">{t.booking.text}</p>

              <ul className="booking-points">
                {t.booking.points.map((point, i) => {
                  const Icon = bookingIcons[i] ?? CalendarIcon;
                  return (
                    <li key={point}>
                      <span className="point-icon">
                        <Icon />
                      </span>
                      <span>{point}</span>
                    </li>
                  );
                })}
              </ul>

              <p className="booking-note">{t.booking.note}</p>
            </div>

            <div className="booking-widget">
              <CalBooking
                calLink={cal.link}
                calOrigin={cal.origin}
                fallbackHref={bookingFallbackHref}
                t={t.booking}
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="section">
          <div className="container faq-layout">
            <div className="faq-intro">
              <p className="eyebrow">{t.faq.eyebrow}</p>
              <h2 className="font-display section-title">{t.faq.title}</h2>
            </div>

            <div className="faq-list">
              {t.faq.items.map(([question, answer]) => (
                <details key={question} className="faq-item">
                  <summary className="faq-summary">
                    <span>{question}</span>
                    <span className="faq-icon">
                      <PlusIcon />
                    </span>
                  </summary>
                  <p className="faq-answer">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Contact CTA */}
        <section className="section section-dark contact-section">
          <div className="container contact-inner">
            <p className="eyebrow eyebrow-light">{t.contact.eyebrow}</p>
            <h2 className="font-display section-title section-title-light">{t.contact.title}</h2>
            <p className="section-text section-text-light">{t.contact.text}</p>
            <div className="cta-row cta-row-center">
              <a className="btn btn-light" href={mailtoHref}>
                <MailIcon />
                {t.contact.email}
              </a>
              <a className="btn btn-outline-light" href="#booking">
                {t.contact.book}
                <ArrowIcon />
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="footer-brand">
              <a className="brand" href="#top">
                {site.name}
                <span className="brand-dot">.</span>
              </a>
              <p className="footer-tagline">{t.footer.tagline}</p>
            </div>

            <div>
              <h3 className="footer-heading">{t.footer.explore}</h3>
              <ul className="footer-links">
                <li>
                  <a href="#about">{t.nav.about}</a>
                </li>
                <li>
                  <a href="#services">{t.nav.services}</a>
                </li>
                <li>
                  <a href="#reach">{t.nav.reach}</a>
                </li>
                <li>
                  <a href="#process">{t.nav.process}</a>
                </li>
                <li>
                  <a href="#faq">{t.nav.faq}</a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">{t.footer.languages}</h3>
              <ul className="footer-links">
                {locales.map((l) => (
                  <li key={l}>
                    <Link href={`/${l}`} hrefLang={l} lang={l}>
                      {localeLabels[l].name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">{t.footer.contact}</h3>
              <ul className="footer-links">
                <li>
                  <a href={mailtoHref}>{site.email}</a>
                </li>
                <li className="footer-coords">{site.coordinates}</li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-disclaimer">{t.footer.disclaimer}</p>
            <div className="footer-legal">
              <span>
                © 2026 {site.name}. {t.footer.rights}
              </span>
              <span>{t.footer.credit}</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
