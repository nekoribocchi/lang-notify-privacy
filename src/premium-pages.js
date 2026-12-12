import { localeOrder } from "./translations.js";

// Load a complete guide for every supported language. Missing translations fail the build.
const guides = await Promise.all(localeOrder.map(async locale => {
  const { default: guide } = await import(`./guides/${locale}.js`);
  return [locale, guide];
}));

export const documents = Object.fromEntries(guides);
