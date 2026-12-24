import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookingSystem } from "@/components/booking-system";
import { PlusIcon } from "@/components/icons";
import { ProcessSteps } from "@/components/process-steps";
import { ReachMap, type RegionKey } from "@/components/reach-map";
import { SiteHeader } from "@/components/site-header";
import { cal, site } from "@/data/site";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/get-dictionary";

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

  const processSteps = t.process.steps.map(([title, body], idx) => ({
    step: String(idx + 1).padStart(2, "0"),
    title,
    body,
  }));

  return (
    <div id="top" className="page-shell">
      <SiteHeader lang={lang} nav={t.nav} siteName={site.name} />

      <main>
        {/* 1. Finovate Full-Bleed Hero + 3-Card Showcase */}
        <section className="fv-hero-wrap">
          <div className="hm-container">
            <div className="fv-hero">
              <Image
                src="/about-consultation.jpg"
                alt={t.hero.imageAlt}
                fill
                priority
                sizes="(max-width: 960px) 100vw, 1200px"
                style={{ objectFit: "cover", objectPosition: "center 30%" }}
              />
              <div className="fv-hero-overlay" />

              <div className="fv-hero-content">
                <h1 className="ed-hero-title fv-hero-title">{t.hero.title}</h1>
                <div className="fv-hero-actions">
                  <a className="fv-btn-lime" href="#booking">
                    {t.hero.primary}
                  </a>
                  <a className="fv-btn-circle" href="#booking" aria-label={t.hero.primary}>
                    &#8599;
                  </a>
                </div>
              </div>

              <div className="fv-hero-tabs">
                {t.hero.stats.map(([val, label], idx) => (
                  <div
                    key={val}
                    className={`fv-hero-tab${idx === 0 ? " is-active" : ""}`}
                  >
                    <span>{val}</span>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="fv-cards">
              <div className="fv-card">
                <div className="fv-card-top">
                  <span className="fv-card-pill">{t.intro.eyebrow}</span>
                  <a href="#overview" className="fv-card-arrow" aria-label={t.nav.about}>
                    &#8599;
                  </a>
                </div>
                <h2 className="fv-card-title">{t.intro.statement}</h2>
                <div className="fv-card-img">
                  <Image
                    src="/colombo-hero.jpg"
                    alt={t.hero.imageAlt}
                    fill
                    sizes="(max-width: 900px) 100vw, 380px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              </div>

              <div className="fv-card fv-card-lime">
                <div className="fv-card-img" style={{ height: "210px", marginBottom: "1rem" }}>
                  <Image
                    src="/lawyer-portrait.jpg"
                    alt={site.name}
                    fill
                    sizes="(max-width: 900px) 100vw, 380px"
                    style={{ objectFit: "cover", objectPosition: "center 20%" }}
                  />
                </div>
                <div className="fv-card-top" style={{ marginTop: "auto" }}>
                  <div>
                    <span className="fv-card-pill" style={{ background: "rgba(20,20,20,0.1)" }}>
                      {t.reach.eyebrow}
                    </span>
                    <h2 className="fv-card-title" style={{ margin: "0.5rem 0 0" }}>
                      {t.reach.title}
                    </h2>
                  </div>
                  <a href="#reach" className="fv-card-arrow" aria-label={t.nav.reach}>
                    &#8599;
                  </a>
                </div>
              </div>

              <div className="fv-card">
                <div className="fv-card-top">
                  <span className="fv-card-pill">{t.services.eyebrow}</span>
                  <a href="#services" className="fv-card-arrow" aria-label={t.nav.services}>
                    &#8599;
                  </a>
                </div>
                <h2 className="fv-card-title">{t.services.title}</h2>
                <div className="fv-card-img">
                  <Image
                    src="/justice-statue.jpg"
                    alt={t.services.title}
                    fill
                    sizes="(max-width: 900px) 100vw, 380px"
                    style={{ objectFit: "cover" }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. Overview & Metrics (Editorial Split with Attorney Profile) */}
        <section id="overview" className="ed-section">
          <div className="hm-container ed-overview-grid">
            <div className="ed-overview-left">
              <div>
                <h2 className="ed-heading">{t.services.title}</h2>
                <p className="ed-overview-sub">{site.coordinates}</p>
              </div>

              <div className="ed-author-row">
                <Image
                  src="/lawyer-portrait.jpg"
                  alt={site.name}
                  width={42}
                  height={42}
                  className="ed-author-avatar"
                />
                <div>
                  <div className="ed-author-name">{site.name}</div>
                  <div className="ed-author-role">Colombo Chambers &middot; Sri Lanka</div>
                </div>
              </div>
            </div>

            <div>
              <p className="ed-eyebrow" style={{ color: "#141414" }}>{t.intro.eyebrow}</p>
              <p className="ed-overview-lead">{t.intro.statement}</p>
              <p className="ed-overview-body">{t.hero.lead}</p>
            </div>
          </div>
        </section>

        {/* 3. Practice Areas (Clean Numbered 2-Column Split) */}
        <section id="services" className="ed-section">
          <div className="hm-container sv-split">
            <div className="sv-left">
              <div className="sv-eyebrow">
                <span className="sv-dot" aria-hidden="true" />
                {t.services.eyebrow}
              </div>
              <h2 className="ed-heading">{t.services.title}</h2>
              <p className="sv-lead">{t.services.text}</p>
            </div>

            <div className="sv-list">
              {t.services.items.map(([title, body], idx) => (
                <div key={title} className="sv-row">
                  <span className="sv-num">{String(idx + 1).padStart(2, "0")}.</span>
                  <div>
                    <h3 className="sv-title">{title}</h3>
                    <p className="sv-desc">{body}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Cross-Border Reach (Light Global Network Split) */}
        <section id="reach" className="ed-section gn-section">
          <div className="hm-container gn-grid">
            <div className="gn-left">
              <span className="fq-badge">{t.reach.eyebrow}</span>
              <h2 className="ed-heading" style={{ marginTop: "0.5rem" }}>
                {t.reach.title}
              </h2>
              <p className="gn-lead">{t.intro.statement}</p>

              <div className="gn-actions">
                <a className="fv-btn-lime" href="#booking">
                  {t.hero.primary} &rarr;
                </a>
                <a className="bn-btn-dark" href="#services">
                  {t.nav.services}
                </a>
              </div>

              <div className="gn-stats">
                {t.hero.stats.map(([val, label]) => (
                  <div key={val} className="gn-stat-card">
                    <div className="gn-stat-val">{val}</div>
                    <div className="gn-stat-lbl">{label}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="gn-right">
              <div className="gn-float-pill is-top">{t.reach.colombo} &middot; Hub</div>
              <ReachMap
                label={t.reach.title}
                colomboLabel={t.reach.colombo}
                regionNames={regionNames}
              />
              <div className="gn-float-pill is-bottom">
                {regionOrder.map((k) => t.reach.regions[k].name).join(" · ")}
              </div>
            </div>
          </div>
        </section>

        {/* 5. Process (Homecraft Interactive Horizontal Accordion) */}
        <section id="process" className="ed-section">
          <div className="hm-container">
            <p className="ed-eyebrow">{t.process.eyebrow}</p>
            <h2 className="ed-heading">{t.process.title}</h2>

            <ProcessSteps steps={processSteps} />
          </div>
        </section>

        {/* 6. FAQ (Centered Pill Accordion Cards) */}
        <section id="faq" className="ed-section">
          <div className="hm-container">
            <div className="fq-head">
              <span className="fq-badge">{t.faq.eyebrow}</span>
              <h2 className="ed-heading">{t.faq.title}</h2>
            </div>

            <div className="fq-list">
              {t.faq.items.map(([q, a], idx) => (
                <details key={q} className="fq-item" open={idx === 1}>
                  <summary className="fq-summary">
                    <span className="fq-num">{idx + 1}</span>
                    <span className="fq-q">{q}</span>
                    <span className="fq-toggle" aria-hidden="true">
                      <PlusIcon />
                    </span>
                  </summary>
                  <div className="fq-answer">{a}</div>
                </details>
              ))}
            </div>

            <div className="fq-footer">
              <span>Have any other questions?</span>{" "}
              <a href="#booking">Contact Us &rarr;</a>
            </div>
          </div>
        </section>

        {/* 7. Consultation / Booking (Full-Width 3-Column Booking System) */}
        <section id="booking" className="ed-section">
          <div className="hm-container">
            <p className="ed-eyebrow">{t.booking.eyebrow}</p>
            <h2 className="ed-heading">{t.booking.title}</h2>

            <BookingSystem
              firmName={site.name}
              email={site.email}
              title={t.booking.title}
            />
          </div>
        </section>
      </main>

      {/* 8. Footer (Homecraft + Retail Law Group Style) */}
      <footer className="ed-footer">
        <div className="hm-container">
          <div className="ed-footer-grid">
            <div>
              <div
                className="font-display"
                style={{ fontSize: "1.5rem", marginBottom: "0.75rem" }}
              >
                {site.name}
              </div>
              <p style={{ fontSize: "0.85rem", opacity: 0.82, maxWidth: "32ch", lineHeight: 1.6 }}>
                {t.footer.tagline}
              </p>
            </div>

            <div>
              <h3 className="ed-footer-col-title">{t.nav.services}</h3>
              <ul className="ed-footer-links">
                <li>
                  <a href="#overview">{t.nav.about}</a>
                </li>
                <li>
                  <a href="#services">{t.nav.services}</a>
                </li>
                <li>
                  <a href="#process">{t.nav.process}</a>
                </li>
                <li>
                  <a href="#reach">{t.nav.reach}</a>
                </li>
                <li>
                  <a href="#faq">{t.nav.faq}</a>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="ed-footer-col-title">Contact</h3>
              <ul className="ed-footer-links">
                <li>
                  <a href={mailtoHref}>{site.email}</a>
                </li>
                <li>
                  <a href="#booking">{t.nav.book}</a>
                </li>
                <li style={{ fontSize: "0.82rem", opacity: 0.78 }}>{site.coordinates}</li>
              </ul>
            </div>

            <div>
              <h3 className="ed-footer-col-title">{t.nav.language}</h3>
              <ul className="ed-footer-links">
                <li>
                  <Link href="/en">English</Link>
                </li>
                <li>
                  <Link href="/si">සිංහල</Link>
                </li>
                <li>
                  <Link href="/ta">தமிழ்</Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="ed-footer-wordmark" aria-hidden="true">
            {site.name}
          </div>

          <div className="ed-footer-bottom">
            <span>{t.footer.rights}</span>
            <span>Colombo &middot; Sri Lanka</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
