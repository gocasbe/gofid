const withPWA = require('next-pwa')({
  dest: "public",
  register: true,
  skipWaiting: true,
  // disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  // useFileSystemPublicRoutes: false,
  reactStrictMode: true,
 images: {
    domains: ["img.freepik.com"], // Add the hostname here
  },
  env: {
    BACKEND_URL: process.env.BACKEND_URL,
    NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL,
  },
  // ok
  
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Évite à Webpack de tenter de packager dynamiquement les modules SQL
      //config.externals.push('pg-hstore'); // si tu utilises PostgreSQL
      config.externals.push("mysql2"); // si tu utilises MySQL
      //config.externals.push('tedious');   // pour MSSQL (si applicable)
    }

    return config;
  },
  // Add experimental features to handle build issues
  experimental: {
    // This helps with SSR/SSG issues
    // serverActions: true,
    // Improved error handling during build
    serverComponentsExternalPackages: ['mysql2'],
    // Désactiver temporairement le prérendu statique pour résoudre les erreurs
    appDir: true,
    serverActions: false
  }
};

module.exports = withPWA(nextConfig);