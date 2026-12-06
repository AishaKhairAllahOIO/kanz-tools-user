import { useState } from "react";
import { FAQ_CONTENT } from "@features/landing/utils/landing.content";
import chevron from "@assets/icons/landing-faq/chevron.svg";

export function FaqSection() {
  const { title, items } = FAQ_CONTENT;
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set());

  const toggle = (id: string) =>
    setOpenIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <section id="landing-faq" className="kt-faq" aria-labelledby="landing-faq-title">
      <div className="kt-faq__title-slot" data-reveal>
        <h2 id="landing-faq-title" className="kt-faq__title" dir="auto">
          {title}
        </h2>
      </div>

      <div className="kt-faq__list" data-reveal-group>
        {items.map((item, index) => {
          const open = openIds.has(item.id);
          return (
            <div
              key={item.id}
              className={`kt-faq__item kt-faq__item--${index + 1}${open ? " kt-faq__item--open" : ""}`}
            >
              <button
                type="button"
                className="kt-faq__trigger"
                id={`faq-trigger-${item.id}`}
                aria-expanded={open}
                aria-controls={`faq-panel-${item.id}`}
                onClick={() => toggle(item.id)}
              >
                <span className="kt-faq__chevron-slot">
                  <span className="kt-faq__chevron-box">
                    <span className="kt-faq__chevron-turn">
                      <img loading="lazy" decoding="async" src={chevron} width={32} height={32} alt="" />
                    </span>
                  </span>
                </span>
                <span className="kt-faq__question-slot">
                  <span className="kt-faq__question" dir="auto">
                    {item.question}
                  </span>
                </span>
              </button>
              <div
                className="kt-faq__panel"
                id={`faq-panel-${item.id}`}
                role="region"
                aria-labelledby={`faq-trigger-${item.id}`}
                aria-hidden={!open}
              >
                <div className="kt-faq__panel-inner">
                  <p className="kt-faq__answer" dir="auto">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
