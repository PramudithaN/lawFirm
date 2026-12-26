"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { CalBooking } from "@/features/site/components/cal-booking";
import { CredentialsModal } from "@/features/site/components/credentials-modal";
import { FaqAccordion } from "@/features/site/components/faq-accordion";
import { HeroSection } from "@/features/site/components/hero-section";
import { MatterExplorer } from "@/features/site/components/matter-explorer";
import { ProcessSteps } from "@/features/site/components/process-steps";
import { ReachMap } from "@/features/site/components/reach-map";
import { site } from "@/data/site";
import type { Dictionary } from "@/i18n/dictionaries/en";

type Props = {
  t: Dictionary;
};

export function HomeExperience({ t }: Props) {
  const [activeServiceIdx, setActiveServiceIdx] = useState(0);
  const [selectedTopic, setSelectedTopic] = useState<string>(
    t.services.items[0]?.[0] ?? "Property & Land",
  );

  const handleBookTopic = (topicTitle: string) => {
    const idx = t.services.items.findIndex(([title]) => title === topicTitle);
    if (idx !== -1) setActiveServiceIdx(idx);
    setSelectedTopic(topicTitle);
    const target = document.getElementById("booking");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <main>
      {/* 1. Sleek Uncluttered Split Hero */}
      <HeroSection hero={t.hero} ui={t.ui} />

      {/* 2. 01 · Practice Areas */}
      <MatterExplorer
        services={t.services}
        ui={t.ui}
        activeIdx={activeServiceIdx}
        onChangeActive={(idx) => {
          setActiveServiceIdx(idx);
          const chosen = t.services.items[idx]?.[0];
          if (chosen) setSelectedTopic(chosen);
        }}
        onBookTopic={handleBookTopic}
      />

      {/* 3. 02 · Global Reach */}
      <ReachMap reach={t.reach} ui={t.ui} />

      {/* 4. 03 · The Firm */}
      <section id="about" className="py-12 sm:py-20 bg-[#0B1220] text-white overflow-x-clip">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.28 }}
              className="lg:col-span-7"
            >
              <p className="text-[12px] font-semibold uppercase tracking-wider tabular-nums text-[#60A5FA] mb-3">
                {t.colombo.eyebrow}
              </p>

              <h2 className="font-heading text-[1.75rem] sm:text-[2.25rem] font-semibold leading-[1.15] tracking-[-0.028em] text-white mb-4">
                {t.colombo.title}
              </h2>

              <p className="text-[15.5px] leading-[1.65] text-white/75 max-w-[50ch] mb-9">
                {t.intro.statement}
              </p>

              {/* 3 Clean Typographic Pillars (No Heavy Boxes) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10">
                {t.colombo.highlights.map(([title, body]) => (
                  <div key={title}>
                    <h3 className="text-[14.5px] font-semibold text-white mb-1">
                      {title}
                    </h3>
                    <p className="text-[13.5px] leading-[1.55] text-white/65 m-0">
                      {body}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.28, delay: 0.05 }}
              className="lg:col-span-5"
            >
              <CredentialsModal
                ctaLabel={t.colombo.credentialsCta}
                modalTitle={t.colombo.credentialsTitle}
                modalNote={t.colombo.credentialsNote}
                verifiedTag={t.ui.credentialsVerifiedTag}
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 5. 04 · How It Works */}
      <section id="process" className="py-12 sm:py-16 bg-white overflow-x-clip">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.28 }}
            className="max-w-xl"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wider tabular-nums text-[#2563EB] mb-2.5">
              {t.process.eyebrow}
            </p>
            <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
              {t.process.title}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4B5565] m-0">
              {t.process.text}
            </p>
          </motion.div>

          <ProcessSteps
            steps={t.process.steps.map(([title, body]) => ({ title, body }))}
          />
        </div>
      </section>

      {/* 6. 05 · Consultations */}
      <section id="booking" className="py-12 sm:py-16 bg-[#F8F9FB] border-t border-[#E6E8EE] overflow-x-clip">
        <div className="mx-auto max-w-[1140px] px-4 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.28 }}
            className="max-w-xl"
          >
            <p className="text-[12px] font-semibold uppercase tracking-wider tabular-nums text-[#2563EB] mb-2.5">
              {t.booking.eyebrow}
            </p>
            <h2 className="font-heading text-[1.75rem] sm:text-[2.2rem] font-semibold leading-[1.15] tracking-[-0.028em] text-[#0B1220] mb-2.5">
              {t.booking.title}
            </h2>
            <p className="text-[15px] leading-[1.6] text-[#4B5565] m-0">
              {t.booking.text}
            </p>
          </motion.div>

          <CalBooking
            firmName={site.name}
            email={site.email}
            practiceAreas={t.services.items.map(([title]) => title)}
            selectedTopic={selectedTopic}
            t={t.booking}
            ui={t.ui}
          />
        </div>
      </section>

      {/* 7. 06 · FAQ & Direct Contact */}
      <FaqAccordion faq={t.faq} contact={t.contact} ui={t.ui} />
    </main>
  );
}
