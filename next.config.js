/* eslint-disable @typescript-eslint/no-require-imports */
// /** @type {import('next').NextConfig} */
// const nextConfig = {
//   reactStrictMode: true,
//   env: {
//     BACKEND_URL: process.env.BACKEND_URL,
//   },
//   webpack: (config, { isServer }) => {
//     if (isServer) {
//       // Évite à Webpack de tenter de packager dynamiquement les modules SQL
//       //config.externals.push('pg-hstore'); // si tu utilises PostgreSQL
//       config.externals.push("mysql2"); // si tu utilises MySQL
//       //config.externals.push('tedious');   // pour MSSQL (si applicable)
//     }

//     return config;
//   },
// };

// module.exports = nextConfig;


// types/next-pwa.d.ts (ou dans next-env.d.ts)

// next.config.js ou next.config.ts
/** @type {import('next').NextConfig} */

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
//  disable: process.env.NODE_ENV === "development", // pas de PWA en dev
disable: true, // désactiver temporairement
});


const nextConfig = {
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



module.exports = withPWA(nextConfig);