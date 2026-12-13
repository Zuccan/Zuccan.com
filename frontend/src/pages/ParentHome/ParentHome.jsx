import React from 'react';
import { HeroToAboutStage } from '../../components/parent/HeroToAboutStage/HeroToAboutStage';

import './ParentHome.css';

export const ParentHome = () => {
  return (
    <div className="parent-home-page">
      {/* Unified 4-Section Infinite-Loop Stage:
          01 Hero -> 02 About -> 03 Product Showcase -> 04 Contact & Footer -> Seamless Loop -> 01 Hero */}
      <HeroToAboutStage />
    </div>
  );
};

export default ParentHome;
