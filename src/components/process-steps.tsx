"use client";

import { motion } from "motion/react";

type Step = {
  title: string;
  body: string;
};

export function ProcessSteps({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 list-none m-0 p-0">
      {steps.map((step, idx) => (
        <motion.li
          key={step.title}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.05 }}
          transition={{ duration: 0.3, delay: idx * 0.05 }}
          className="relative pt-5 border-t border-[#E6E8EE]"
        >
          <span className="inline-block text-[12px] font-semibold tabular-nums text-[#2563EB] mb-2.5">
            0{idx + 1}
          </span>
          <h3 className="font-heading text-[16px] font-semibold text-[#0B1220] leading-snug mb-1.5">
            {step.title}
          </h3>
          <p className="text-[14px] leading-[1.6] text-[#4B5565] m-0">
            {step.body}
          </p>
        </motion.li>
      ))}
    </ol>
  );
}
