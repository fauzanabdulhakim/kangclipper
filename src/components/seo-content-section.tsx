"use client";

import type { getAppCopy } from "@/lib/i18n/copy";

type AppCopy = ReturnType<typeof getAppCopy>;

interface SeoContentSectionProps {
  copy: AppCopy;
}

/**
 * Seksi ringkasan fitur, langkah pemakaian, dan FAQ di bawah editor
 * untuk memperkuat keterbacaan pengguna serta relevansi konten SEO di HTML statis.
 */
export function SeoContentSection({ copy }: SeoContentSectionProps) {
  return (
    <div className="seo-content">
      <section className="seo-card" aria-labelledby="seo-features-heading">
        <span className="group-label" suppressHydrationWarning>
          {copy.seoFeaturesEyebrow}
        </span>
        <h2 id="seo-features-heading" suppressHydrationWarning>
          {copy.seoFeaturesTitle}
        </h2>
        <div className="seo-feature-grid">
          {copy.seoFeatures.map((item) => (
            <article className="seo-feature-item" key={item.title}>
              <h3 suppressHydrationWarning>{item.title}</h3>
              <p suppressHydrationWarning>{item.desc}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="seo-card" aria-labelledby="seo-howto-heading">
        <span className="group-label" suppressHydrationWarning>
          {copy.seoHowToEyebrow}
        </span>
        <h2 id="seo-howto-heading" suppressHydrationWarning>
          {copy.seoHowToTitle}
        </h2>
        <ol className="seo-steps-grid">
          {copy.seoSteps.map((item) => (
            <li className="seo-step-item" key={item.step}>
              <span className="seo-step-number" aria-hidden="true">
                {item.step}
              </span>
              <h3 suppressHydrationWarning>{item.title}</h3>
              <p suppressHydrationWarning>{item.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="seo-card" aria-labelledby="seo-faq-heading">
        <span className="group-label" suppressHydrationWarning>
          {copy.seoFaqEyebrow}
        </span>
        <h2 id="seo-faq-heading" suppressHydrationWarning>
          {copy.seoFaqTitle}
        </h2>
        <div className="seo-faq-list">
          {copy.seoFaqs.map((item) => (
            <details className="seo-faq-item" key={item.q}>
              <summary suppressHydrationWarning>{item.q}</summary>
              <p suppressHydrationWarning>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
