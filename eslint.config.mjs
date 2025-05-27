/* eslint-disable @typescript-eslint/no-unused-vars */
import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

const eslintConfig = [
  {
    rules: {
      // Désactive toutes les règles
      "react/no-unescaped-entities": "off",
      // Désactive les règles Next.js
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-img-element": "off",
      "@next/next/no-sync-scripts": "off",
      // Désactive toutes les autres règles
      "prettier/prettier": "off",
      "react/react-in-jsx-scope": "off",
      "react/prop-types": "off"
    },
    // Désactive tous les plugins
    plugins: [],
  },
];

export default eslintConfig;
