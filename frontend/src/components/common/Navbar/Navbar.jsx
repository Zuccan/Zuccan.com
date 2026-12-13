import React, { useState, useEffect, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowUpRight } from 'lucide-react';
import { useNavigation } from '../../../context/NavigationContext';
import { ThemeToggle } from './ThemeToggle';
import zuccanoLogo from '../../../assets/Zucaano logo.png';
import './Navbar.css';

const NAV_ITEMS = [
  { id: 'company', label: 'Company', to: '/#about', hash: '#about', type: 'hash' },
  { id: 'products', label: 'Products', to: '/#products-showcase', hash: '#products-showcase', type: 'hash' },
  { id: 'contact', label: 'Contact', to: '/#contact', hash: '#contact', type: 'hash' },
];

export const Navbar = () => {
  const [localMenuOpen, setLocalMenuOpen] = useState(false);
  const [clickedHash, setClickedHash] = useState('');
  const [scrollActiveSection, setScrollActiveSection] = useState('hero');
  const { mobileMenuOpen, setMobileMenuOpen } = useNavigation();
  const location = useLocation();
  const navigate = useNavigate();

  const activeHash = location.hash || clickedHash;

  useEffect(() => {
    const onActiveSection = (e) => {
      setScrollActiveSection(e.detail || 'hero');
    };
    window.addEventListener('zuccano:active-section', onActiveSection);
    return () => window.removeEventListener('zuccano:active-section', onActiveSection);
  }, []);

  const menuOpen = localMenuOpen || mobileMenuOpen;

  const toggleMenu = useCallback(() => {
    if (menuOpen) {
      setLocalMenuOpen(false);
      setMobileMenuOpen(false);
    } else {
      setLocalMenuOpen(true);
      setMobileMenuOpen(true);
    }
  }, [menuOpen, setMobileMenuOpen]);

  const closeMenu = useCallback(() => {
    setLocalMenuOpen(false);
    setMobileMenuOpen(false);
  }, [setMobileMenuOpen]);

  const isCustomLayout =
    location.pathname.startsWith('/customers') ||
    location.pathname.startsWith('/b2c') ||
    location.pathname.startsWith('/products');

  // Close menu on Escape key for keyboard accessibility
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeMenu();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen, closeMenu]);

  // Lock background scroll when mobile menu is active
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [menuOpen]);

  const handleBrandClick = (e) => {
    closeMenu();
    const isHome =
      location.pathname === '/' ||
      location.pathname === '/home' ||
      location.pathname === '/corporate-home';
    if (isHome) {
      e.preventDefault();
      if (window.innerWidth >= 960) {
        window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: 'hero' }));
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handleHashNav = (e, item) => {
    if (item.type !== 'hash') return;
    e.preventDefault();
    closeMenu();
    setClickedHash(item.hash);
    if (location.pathname === '/' || location.pathname === '/home' || location.pathname === '/corporate-home') {
      if (window.innerWidth >= 960) {
        window.dispatchEvent(new CustomEvent('zuccano:scroll-to-section', { detail: item.id }));
        return;
      }
      const target = document.getElementById(item.hash.replace('#', ''));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      navigate(item.to);
    }
  };

  const isItemActive = (item) => {
    const isHome =
      location.pathname === '/' ||
      location.pathname === '/home' ||
      location.pathname === '/corporate-home';
    if (isHome) {
      return scrollActiveSection === item.id;
    }
    if (item.id === 'products') {
      return (
        location.pathname.startsWith('/products') ||
        location.pathname.startsWith('/customers') ||
        location.pathname.startsWith('/b2c')
      );
    }
    return activeHash === item.hash;
  };

  return (
    <>
      {!isCustomLayout && (
        <header className="zuccano-header" data-hero-nav>
          <div className="header-inner">
            <div className="header-container">
              {/* Official Logo & Brand Name */}
              <Link to="/" onClick={handleBrandClick} className="header-brand" aria-label="Zuccano Home">
                <img
                  src={zuccanoLogo}
                  alt="Zuccano Logo"
                  className="header-logo-img"
                />
                <span className="header-brand-name">Zuccano</span>
              </Link>

              {/* Desktop Navigation + Pixel Theme Toggle */}
              <div className="header-right-group">
                <nav className="header-desktop-nav" aria-label="Primary Navigation">
                  {NAV_ITEMS.map((item) => {
                    const active = isItemActive(item);
                    if (item.type === 'hash') {
                      return (
                        <a
                          key={item.id}
                          href={item.to}
                          onClick={(e) => handleHashNav(e, item)}
                          className={`header-nav-link ${active ? 'is-active' : ''}`}
                          aria-current={active ? 'page' : undefined}
                        >
                          <span className="nav-indicator-square" aria-hidden="true" />
                          <span>{item.label}</span>
                        </a>
                      );
                    }
                    return (
                      <Link
                        key={item.id}
                        to={item.to}
                        className={`header-nav-link ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'page' : undefined}
                      >
                        <span className="nav-indicator-square" aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                <ThemeToggle />

                {/* Mobile Navigation Trigger */}
                <button
                  type="button"
                  className={`header-menu-btn ${menuOpen ? 'menu-active' : ''}`}
                  onClick={toggleMenu}
                  aria-label={menuOpen ? 'Close Navigation Menu' : 'Open Navigation Menu'}
                  aria-expanded={menuOpen}
                  aria-controls="zuccano-mobile-drawer"
                >
                  <div className="hamburger-lines" aria-hidden="true">
                    <span className="line line-top" />
                    <span className="line line-mid" />
                    <span className="line line-bot" />
                  </div>
                </button>
              </div>
            </div>
            <div className="header-divider" aria-hidden="true" />
          </div>
        </header>
      )}

      {/* Full-Screen Accessible Mobile Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="zuccano-mobile-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site Navigation"
            className="menu-overlay"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="menu-overlay-header">
              <Link to="/" className="header-brand" onClick={closeMenu}>
                <img src={zuccanoLogo} alt="Zuccano" className="header-logo-img" />
                <span className="header-brand-name">Zuccano</span>
              </Link>
              <button
                type="button"
                className="header-menu-btn close-btn"
                onClick={closeMenu}
                aria-label="Close navigation menu"
              >
                <X size={20} color="#ffffff" />
              </button>
            </div>

            <div className="menu-overlay-content">
              <nav className="menu-nav-links" aria-label="Mobile Navigation">
                <Link to="/" className="menu-nav-item" onClick={closeMenu}>
                  <span>Home</span>
                  <ArrowUpRight size={24} className="menu-nav-arrow" />
                </Link>
                <Link to="/products" className="menu-nav-item" onClick={closeMenu}>
                  <span>Products</span>
                  <ArrowUpRight size={24} className="menu-nav-arrow" />
                </Link>
                <a
                  href="/#about"
                  className="menu-nav-item"
                  onClick={(e) => handleHashNav(e, NAV_ITEMS[1])}
                >
                  <span>Company</span>
                  <ArrowUpRight size={24} className="menu-nav-arrow" />
                </a>
                <Link to="/business" className="menu-nav-item" onClick={closeMenu}>
                  <span>Contact</span>
                  <ArrowUpRight size={24} className="menu-nav-arrow" />
                </Link>
              </nav>

              <div className="menu-overlay-footer">
                <div className="menu-footer-contact">
                  <span className="footer-label">Zuccano</span>
                  <p>Independent digital product company.</p>
                  <p>contact@zuccano.com</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
