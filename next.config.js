/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    BACKEND_URL: process.env.BACKEND_URL,
  },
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

module.exports = nextConfig;
