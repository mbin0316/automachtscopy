const path = require('path');

// CRA 5 natively enables Tailwind when a tailwind.config.js exists at the project
// root (see react-scripts webpack config `useTailwind`). So we only use CRACO to
// add the "@/..." path alias — Tailwind/PostCSS is left to CRA's own pipeline.
module.exports = {
  webpack: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
};
