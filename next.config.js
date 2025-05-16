import nextPWA from 'next-pwa';

const withPWA = nextPWA({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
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
};

// module.exports = nextConfig;

export default withPWA(nextConfig);