// next.config.js
const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  // active uniquement en production
  //disable: process.env.NODE_ENV === 'development',
  disable: false,
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  images: {
    domains: ['img.freepik.com'],
  },
  env: {
    BACKEND_URL: process.env.BACKEND_URL,
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  },
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('mysql2');
    }
    return config;
  },
  experimental: {
    serverComponentsExternalPackages: ['mysql2'],
    appDir: true,
    serverActions: false,
  },
  // Configuration pour les fichiers statiques
  async rewrites() {
    return [
      {
        source: '/manifest.json',
        destination: '/api/manifest',
      },
    ];
  },
};

module.exports = withPWA(nextConfig);
