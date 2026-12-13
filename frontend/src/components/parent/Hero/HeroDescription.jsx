import React from 'react';

const DESCRIPTION_COPY = 'We build digital products.';
const DESCRIPTION_CHARS = Array.from(DESCRIPTION_COPY);

export const HeroDescription = () => {
  return (
    <p className="hero-description" data-hero-description>
      <span className="sr-only">{DESCRIPTION_COPY}</span>
      <span className="hero-desc-chevron" aria-hidden="true">&gt;</span>
      <span className="hero-desc-text" aria-hidden="true">
        {DESCRIPTION_CHARS.map((ch, idx) => (
          <span key={idx} className="hero-desc-char" data-desc-char>
            {ch === ' ' ? '\u00A0' : ch}
          </span>
        ))}
      </span>
      <span className="hero-desc-cursor" aria-hidden="true">|</span>
    </p>
  );
};

export default HeroDescription;
