import React, { useState, useRef, useEffect } from 'react';
import { CONTACT_CONFIG } from '../../../data/contactConfig';
import { ContactWordmarkSvg } from './ContactWordmarkSvg';
import './ContactSection.css';

export const ContactSection = ({ interactive = true, onRestart }) => {
  const [copied, setCopied] = useState(false);
  const [emailHovered, setEmailHovered] = useState(false);
  const [cursorRatio, setCursorRatio] = useState(0.5);
  const copyTimerRef = useRef(null);
  const emailWrapRef = useRef(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(CONTACT_CONFIG.email);
      } else {
        const ta = document.createElement('textarea');
        ta.value = CONTACT_CONFIG.email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (!ok) return;
      }
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Do not show confirmation if clipboard operation fails
    }
  };

  const handleEmailPointerMove = (e) => {
    if (!emailWrapRef.current) return;
    const rect = emailWrapRef.current.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    setCursorRatio(ratio);
  };

  const handleRestartClick = () => {
    if (typeof onRestart === 'function') {
      onRestart();
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  return (
    <section
      id="contact"
      className="zuccano-contact-section"
      aria-label="Contact Zuccano"
    >
      {/* Continuous subtle plus-sign background grid */}
      <div className="contact-plus-grid" aria-hidden="true" />

      <div className="contact-stage">
        {/* Center Heroic Composition: Oversized ZUCCANO Background + Foreground Email */}
        <div className="contact-center-block">
          {/* Oversized Edge-to-Edge Uppercase ZUCCANO Pixel Wordmark */}
          <div className="contact-wordmark-layer" data-contact-wordmark>
            <ContactWordmarkSvg interactive={interactive} />
          </div>

          {/* Main Foreground Email + Copy Control */}
          <div
            className="contact-email-foreground"
            data-contact-email-wrap
          >
            <div
              ref={emailWrapRef}
              className={`contact-email-interactive ${emailHovered ? 'is-hovered' : ''}`}
              onPointerEnter={() => setEmailHovered(true)}
              onPointerLeave={() => setEmailHovered(false)}
              onPointerMove={handleEmailPointerMove}
              style={{ '--cursor-ratio': cursorRatio.toFixed(3) }}
            >
              <a
                href={CONTACT_CONFIG.mailto}
                className="contact-email-link"
                aria-label={`Email Zuccano at ${CONTACT_CONFIG.email}`}
              >
                <span className="contact-email-text">{CONTACT_CONFIG.email}</span>
                <svg
                  className="contact-email-arrow"
                  viewBox="0 0 32 32"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M8 24L24 8M24 8H10.5M24 8V21.5"
                    stroke="currentColor"
                    strokeWidth="3.2"
                    strokeLinecap="square"
                    strokeLinejoin="miter"
                  />
                </svg>
              </a>

              {/* Precision Underline with Red Pixel Leading Edge & Cursor Response */}
              <div className="contact-email-underline-track" data-contact-underline aria-hidden="true">
                <div className="contact-email-underline-base" />
                <div className="contact-email-underline-red" />
                <div className="contact-email-underline-pixel" />
              </div>
            </div>

            {/* Minimalist Copy-Email Button */}
            <button
              type="button"
              className={`contact-copy-btn ${copied ? 'is-copied' : ''}`}
              onClick={handleCopyEmail}
              aria-label={copied ? 'Email address copied' : `Copy ${CONTACT_CONFIG.email}`}
              title={copied ? 'Copied' : 'Copy email'}
            >
              {copied ? (
                <>
                  <svg
                    className="contact-copy-icon"
                    width="14"
                    height="14"
                    viewBox="0 0 14 14"
                    fill="none"
                    shapeRendering="crispEdges"
                    aria-hidden="true"
                  >
                    <rect x="2" y="7" width="2" height="2" fill="currentColor" />
                    <rect x="4" y="9" width="2" height="2" fill="currentColor" />
                    <rect x="6" y="7" width="2" height="2" fill="currentColor" />
                    <rect x="8" y="5" width="2" height="2" fill="currentColor" />
                    <rect x="10" y="3" width="2" height="2" fill="currentColor" />
                  </svg>
                  <span className="contact-copy-status" role="status" aria-live="polite">
                    Copied
                  </span>
                </>
              ) : (
                <svg
                  className="contact-copy-icon"
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
                  shapeRendering="crispEdges"
                  aria-hidden="true"
                >
                  <rect x="1" y="4" width="8" height="9" stroke="currentColor" strokeWidth="1.4" />
                  <path d="M5 4V1H13V9H9" stroke="currentColor" strokeWidth="1.4" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* Social Links (~78% vh): LinkedIn ↗   Instagram ↗ */}
        <nav className="contact-socials" data-contact-socials aria-label="Zuccano social links">
          {CONTACT_CONFIG.socials.map((social) => (
            <a
              key={social.id}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="contact-social-link"
              aria-label={social.ariaLabel}
            >
              <span className="contact-social-dot" aria-hidden="true" />
              <span className="contact-social-label">{social.label}</span>
              <span className="contact-social-arrow" aria-hidden="true">↗</span>
              <span className="contact-social-line" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </div>

      {/* Bottom Bar / Minimal Editorial Footer: © Zuccano 2026 | SCROLL TO RESTART ↩ */}
      <footer className="contact-bottom-bar" data-contact-bottom-bar>
        <div aria-hidden="true" />

        <p className="contact-copyright">
          © {CONTACT_CONFIG.brandCopyright} {currentYear}
        </p>

        <button
          type="button"
          className="contact-restart-btn"
          data-contact-restart-btn
          onClick={handleRestartClick}
          aria-label="Scroll to restart from Hero"
        >
          <span>{CONTACT_CONFIG.restartLabel}</span>
          <svg
            className="contact-restart-arrow"
            data-contact-restart-arrow
            width="16"
            height="14"
            viewBox="0 0 16 14"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 3.5H11C12.933 3.5 14.5 5.067 14.5 7C14.5 8.933 12.933 10.5 11 10.5H3"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="square"
            />
            <path
              d="M7 1L4.2 3.5L7 6"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="square"
            />
          </svg>
        </button>
      </footer>
    </section>
  );
};

export default ContactSection;
