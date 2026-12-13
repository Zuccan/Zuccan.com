/**
 * Centralized product configuration for Zuccano's product showcase.
 * Structured so future digital products can be added without modifying
 * the scroll or portal animation engine.
 */
export const FEATURED_PRODUCT = {
  productName: 'Zuccano Today',
  displayTitle: {
    line1: 'Our first',
    line2: 'app.',
  },
  eyebrowNumber: '03',
  eyebrowLabel: 'OUR PRODUCTS',
  description: 'A closer look at our first release.',
  ctaLabel: 'Explore app',
  applicationUrl: '/products',
  playStoreUrl: null,
  appStoreUrl: null,
  productTheme: {
    background: '#FAFAFA',
    foreground: '#0A0A0A',
    accent: '#FF0000',
    muted: '#6B7280',
  },
  applicationScreens: [
    {
      id: 'today-overview',
      time: '9:41',
      heading: 'Today',
      dateLabel: 'MON, MAR 24',
      tasks: [
        { id: 't1', label: 'Morning walk', done: false },
        { id: 't2', label: 'Read a chapter', done: false },
        { id: 't3', label: 'Plan tomorrow', done: false },
      ],
    },
  ],
};

export default FEATURED_PRODUCT;
