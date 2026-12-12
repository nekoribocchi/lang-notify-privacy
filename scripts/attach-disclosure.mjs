import { copyFile, readFile, writeFile } from "node:fs/promises";
import { japanDisclosure } from "../src/japan-disclosure.js";

// Run only after a successful build. Never write personal data to versioned source files.
const config = process.env.APPROVED_JAPAN_DISCLOSURE;
if (config) {
  const html = japanDisclosure(JSON.parse(config));
  await copyFile("src/style.css", "dist/assets/disclosure.css");
  await writeFile("dist/ja/disclosure.html", html);
  for (const file of ["ja/terms.html", "ja/support.html", "terms.html", "support.html"]) {
    const path = "dist/" + file;
    const source = await readFile(path, "utf8");
    if (!source.includes("</h1>")) throw new Error("Missing heading in " + file);
    const target = file.startsWith("ja/") ? "./disclosure.html" : "./ja/disclosure.html";
    const link = `<p><a href="${target}" lang="ja">特定商取引法に基づく表記</a></p>`;
    await writeFile(path, source.replace("</h1>", "</h1>" + link));
  }
}
