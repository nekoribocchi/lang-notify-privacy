import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { localeOrder, translations } from "../src/translations.js";
import { localePath } from "../src/locale-paths.js";
import { documents } from "../src/premium-pages.js";

test("all privacy and account pages describe the current local word limit", () => {
  assert.equal(localeOrder.length, 13);
  for (const locale of localeOrder) {
    const t = translations[locale];
    for (const copy of [t.cardText[1], t.sectionText[0]]) {
      assert.match(copy, /50/, locale);
      assert.doesNotMatch(copy, /60/, locale);
    }
    assert.match(t.sectionText[2], /OpenAI/, locale);
  }
});

test("terms and help explain renewal, support and cancellation without a login", async () => {
  await import("../scripts/generate-locales.mjs");
  for (const lang of localeOrder) {
    const root = lang === "en" ? "" : localePath(lang);
    const names = ["index", "privacy", "terms", "support"];
    for (const name of names) {
      const file = resolve(root, name + ".html");
      const page = await readFile(file, "utf8");
      for (const link of page.matchAll(/href="(\.[^"?]*)/g)) {
        const path = resolve(dirname(file), link[1]);
        await access(link[1].endsWith("/") ? resolve(path, "index.html") : path);
      }
      assert.match(page, /href="[^"]*terms\.html"/);
      assert.match(page, /href="[^"]*support\.html"/);
      if (name === "terms" || name === "support") {
        assert.match(page, /mailto:nekoribocchi@gmail\.com/);
        assert.match(page, /https:\/\/play.google.com\/store\/account\/subscriptions/);
        assert.match(page, /answer\/2479637/);
        if (name === "terms") {
          assert.match(page, /400/);
          assert.match(page, /30/);
          if (lang === "ja" || lang === "en") assert.match(page, /自動更新|renews automatically/);
        }
      }
    }
  }
});

test("seller disclosure requires complete input and escapes display values", async () => {
  const { japanDisclosure } = await import("../src/japan-disclosure.js");
  assert.throws(() => japanDisclosure({ name: "example" }));
  const html = japanDisclosure({
    name: "<test>", address: "test address", phone: "test phone",
    price: "test price", requirements: "test OS",
  });
  assert.ok(html.includes("&lt;test&gt;"));
  assert.ok(!html.includes("<test>"));
  assert.match(html, /定期購入の管理・解約/);
});

test("Android guide links resolve in all 13 languages and email opens a draft", async () => {
  await import("../scripts/generate-locales.mjs");
  assert.deepEqual(Object.keys(documents), localeOrder);
  for (const [lang, pages] of Object.entries(documents)) {
    const { terms, support, quota, labels } = pages;
    assert.match(quota, /50/);
    assert.equal(quota.replace("50", "").match(/5/g)?.length, 2);
    assert.match(quota, /JST/);
    for (const [key, doc] of Object.entries({ terms, support })) {
      const file = resolve(lang === "en" ? "." : localePath(lang), key + ".html");
      const page = await readFile(file, "utf8");
      assert.ok(page.includes(`<html lang="${lang}" dir="${translations[lang].dir}">`));
      assert.ok(page.includes(quota));
      assert.ok(page.includes(`<h1>${doc.title}</h1>`));
      assert.deepEqual(doc.sections.map(row => row[0]), documents.en[key].sections.map(row => row[0]));
      assert.deepEqual([...page.matchAll(/hreflang="([^"]+)"/g)].map(m => m[1]), localeOrder);
      assert.doesNotMatch(page, /24時間|24 hours/);
      assert.doesNotMatch(page, /<script|<form|undefined/);
      const ids = [...page.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
      assert.equal(new Set(ids).size, ids.length);
      for (const [, id] of page.matchAll(/href="#([^"]+)"/g)) assert.ok(ids.includes(id), id);
      for (const [id] of doc.sections) assert.ok(ids.includes(id), id);
      const email = new URL(page.match(/href="(mailto:[^"]+)"/)[1].replaceAll("&amp;", "&"));
      assert.equal(email.pathname, "nekoribocchi@gmail.com");
      assert.match(email.searchParams.get("subject"), /Lang Notify/);
      if (key === "support") {
        assert.match(email.searchParams.get("body"), /Android/);
        assert.equal(page.match(/<summary>/g).length, 8);
        assert.ok(page.includes(labels.guidance));
        assert.ok(email.searchParams.get("body").includes(labels.template[0]));
        if (lang === "ja" || lang === "en") {
          assert.match(page, /認証コード|verification codes/);
          assert.match(page, /購入を復元|Restore purchase/);
        }
      } else {
        assert.equal(page.match(/<section id=/g).length, 10);
        assert.match(page, /OpenAI/);
        assert.match(page, /Supabase/);
      }
    }
  }
});
