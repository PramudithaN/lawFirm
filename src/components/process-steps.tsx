"use client";

import { useState } from "react";

export type ProcessStepItem = {
  step: string;
  title: string;
  body: string;
};

export function ProcessSteps({ steps }: { steps: ProcessStepItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  return (
    <div className="hc-process-wrap" role="tablist" aria-label="Legal process steps">
      {steps.map((item, index) => {
        const isActive = index === activeIndex;
        return (
          <button
            key={item.step}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => setActiveIndex(index)}
            className={`hc-step${isActive ? " is-active" : ""}`}
          >
            <span className="hc-step-num">{item.step}</span>

            <div className="hc-step-body">
              <h3 className="hc-step-title">{item.title}</h3>
              <p className="hc-step-desc">{item.body}</p>
            </div>

            <span className="hc-step-vertical">{item.title}</span>
          </button>
        );
      })}
    </div>
  );
}
