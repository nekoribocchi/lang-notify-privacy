// File previews use the real page generator. Keep account actions on the hosted site.
import "./generate-locales.mjs";
import { localeOrder } from "../src/translations.js";
import { localePath } from "../src/locale-paths.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = "https://nekoribocchi.github.io/lang-notify-privacy/";
const css = await readFile(resolve(root, "src/style.css"), "utf8");
for (const theme of ["system", "light", "dark"]) {
  const style = theme === "system" ? css : css.replace(
    "@media (prefers-color-scheme: dark)", theme === "dark" ? "@media all" : "@media not all",
  );
  for (const language of localeOrder) {
    const locale = language === "en" ? "" : localePath(language) + "/";
    const output = resolve(root, ".generated-pages", theme, locale);
    await mkdir(output, { recursive: true });
    for (const file of ["support.html", "terms.html"]) {
      const page = await readFile(resolve(root, locale, file), "utf8");
      const html = page.replace('<link rel="stylesheet" href="/src/style.css">', () => `<style>${style}</style>`)
        .replaceAll('href="./?lang=', `href="${base}${locale}?lang=`)
        .replaceAll('href="./privacy.html?lang=', `href="${base}${locale}privacy.html?lang=`);
      await writeFile(resolve(output, file), html);
    }
  }
}
