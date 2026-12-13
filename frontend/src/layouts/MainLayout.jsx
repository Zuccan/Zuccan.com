import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '../components/common/Navbar/Navbar';
import { Footer } from '../components/common/Footer/Footer';
import { MobileRestrictionOverlay } from '../components/common/MobileRestrictionOverlay/MobileRestrictionOverlay';
import { useLocomotive } from '../hooks/useLocomotive';
import { useAutoFullscreen } from '../hooks/useAutoFullscreen';

export const MainLayout = () => {
  // Initialize smooth scroll engine (Locomotive / Lenis) & auto-fullscreen
  useLocomotive();
  useAutoFullscreen();
  const location = useLocation();
  const isHomeRoute =
    location.pathname === '/' ||
    location.pathname === '/home' ||
    location.pathname === '/corporate-home';
  const isCustomLayout =
    location.pathname.startsWith('/customers') ||
    location.pathname.startsWith('/b2c') ||
    location.pathname.startsWith('/products');

  return (
    <div className="zuccano-app-root">
      {/* Mobile-Only Phone Access Restricted Screen (Hidden on Desktop) */}
      <MobileRestrictionOverlay />

      {/* Global Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="zuccano-main-content">
        <Outlet />
      </main>

      {/* Corporate Group Footer (hidden on homepage where Section 4 Contact acts as the editorial footer, and on standalone B2C/Products pages) */}
      {!isCustomLayout && !isHomeRoute && <Footer />}
    </div>
  );
};

export default MainLayout;
