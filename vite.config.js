import { defineConfig } from "vite";
import { resolve } from "node:path";
import { localeOrder } from "./src/translations.js";
import { localePath } from "./src/locale-paths.js";

const localePages = Object.fromEntries(localeOrder.filter((locale) => locale !== "en").flatMap((locale) => [
  [`support-${locale}`, resolve(import.meta.dirname, localePath(locale), "support.html")],
  [`terms-${locale}`, resolve(import.meta.dirname, localePath(locale), "terms.html")],
  [`account-${locale}`, resolve(import.meta.dirname, localePath(locale), "index.html")],
  [`privacy-${locale}`, resolve(import.meta.dirname, localePath(locale), "privacy.html")],
]));

export default defineConfig({
  base: "/lang-notify-privacy/",
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, "index.html"),
        privacy: resolve(import.meta.dirname, "privacy.html"),
        terms: resolve(import.meta.dirname, "terms.html"),
        support: resolve(import.meta.dirname, "support.html"),
        ...localePages,
      },
    },
  },
});
