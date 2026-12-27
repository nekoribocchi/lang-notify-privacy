import { documents } from "../src/premium-pages.js";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { localeOrder, translations } from "../src/translations.js";
import { localePath } from "../src/locale-paths.js";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const accountTemplate = await readFile(resolve(projectRoot, "src/templates/account.html"), "utf8");
const privacyTemplate = await readFile(resolve(projectRoot, "src/templates/privacy.html"), "utf8");

for (const locale of localeOrder) {
  const text = translations[locale];
  const route = locale === "en" ? "" : `${localePath(locale)}/`;
  const pages = documents[locale];
  const prefix = "./";
  const links = `<a href="${prefix}terms.html">${pages.terms.title}</a><a href="${prefix}support.html">${pages.support.title}</a>`;
  const withLinks = html => html.replace('<a id="footer-contact"', links + '<a id="footer-contact"');
  const accountPage = withLinks(renderAccountPage(accountTemplate, locale, text));
  const privacyPage = withLinks(renderPrivacyPage(privacyTemplate, locale, text));
  await writePage(resolve(projectRoot, `${route}index.html`), accountPage);
  await writePage(resolve(projectRoot, `${route}privacy.html`), privacyPage);
}

/** 申請フォームの文章を埋め込み、JavaScriptが無効でも説明を読めるHTMLにする。 */
function renderAccountPage(template, locale, text) {
  let html = setDocumentLanguage(template, locale, text.dir);
  html = setMetaDescription(html, text.deleteLead);
  html = setTitle(html, `${text.deleteTitle} | Lang Notify`);
  html = setElement(html, "account-eyebrow", escapeHtml(`${text.account} · ${text.privacy}`));

  const fields = {
    "delete-title": text.deleteTitle,
    "delete-lead": text.deleteLead,
    "before-title": text.before,
    "request-title": text.requestTitle,
    "request-lead": text.requestLead,
    "verify-title": text.confirmTitle,
    "verify-lead": text.confirmLead,
    "verify-button": text.confirmDelete,
    "email-label": text.email,
    "request-button": text.send,
    "verified-label": text.verified,
    "confirm-title": text.confirmTitle,
    "confirm-lead": text.confirmLead,
    "delete-button": text.confirmDelete,
    "cancel-button": text.cancel,
    "what-deleted": text.whatDeleted,
    "contact-question": text.contactQuestion,
    "footer-privacy": text.privacy,
    "footer-contact": text.contact,
    "top-privacy": text.privacy,
    "result-policy": text.readPolicy,
  };
  for (const [id, value] of Object.entries(fields)) html = setElement(html, id, escapeHtml(value));
  html = setAttribute(html, "email", "placeholder", text.emailPlaceholder);
  html = setElement(html, "language-label", escapeHtml(text.languageLabel));
  html = setAttribute(html, "language-switcher", "aria-label", text.languageLabel);
  html = setAttribute(html, "top-privacy", "href", `./privacy.html?lang=${encodeURIComponent(localePath(locale))}`);
  html = setAttribute(html, "footer-privacy", "href", `./privacy.html?lang=${encodeURIComponent(localePath(locale))}`);
  html = setAttribute(html, "result-policy", "href", `./privacy.html?lang=${encodeURIComponent(localePath(locale))}`);
  html = setElement(html, "language-switcher", languageOptions(locale));
  html = setElement(html, "warning-list", text.warnings.map((warning) => `<li>${escapeHtml(warning)}</li>`).join(""));
  html = setElement(html, "deletion-cards", text.cards.map((heading, index) =>
    `<article><span class="detail-icon">0${index + 1}</span><h3>${escapeHtml(heading)}</h3><p>${escapeHtml(text.cardText[index])}</p></article>`
  ).join(""));
  html = replaceNoscript(html, `${text.javascriptRequired} <a href="mailto:nekoribocchi@gmail.com">nekoribocchi@gmail.com</a>.`);
  return html;
}

/** ポリシー本文と見出しを埋め込み、検索・共有時にも言語が分かるページを作る。 */
function renderPrivacyPage(template, locale, text) {
  let html = setDocumentLanguage(template, locale, text.dir);
  html = setMetaDescription(html, text.policyIntro);
  html = setTitle(html, `${text.privacy} | Lang Notify`);
  html = setElement(html, "top-account", escapeHtml(text.account));
  html = setAttribute(html, "top-account", "href", `./?lang=${encodeURIComponent(localePath(locale))}`);
  html = setElement(html, "footer-account", escapeHtml(text.account));
  html = setAttribute(html, "footer-account", "href", `./?lang=${encodeURIComponent(localePath(locale))}`);
  html = setElement(html, "footer-contact", escapeHtml(text.contact));
  html = setElement(html, "policy-title", escapeHtml(text.policyTitle));
  html = setElement(html, "policy-updated", escapeHtml(text.updated));
  html = setElement(html, "policy-intro", escapeHtml(text.policyIntro));
  html = setElement(html, "policy-callout", escapeHtml(text.policyCallout));
  html = setElement(html, "language-label", escapeHtml(text.languageLabel));
  html = setAttribute(html, "language-switcher", "aria-label", text.languageLabel);
  html = setElement(html, "language-switcher", languageOptions(locale));
  const sections = text.sections.map((heading, index) => {
    let paragraph = escapeHtml(text.sectionText[index]);
    if (index === 7) paragraph += ` <a href="mailto:nekoribocchi@gmail.com">nekoribocchi@gmail.com</a>`;
    const details = index === 0 ? `<p>${escapeHtml(text.usageDetails)}</p>` : "";
    return `<section><h2>${index + 1}. ${escapeHtml(heading)}</h2><p>${paragraph}</p>${details}</section>`;
  }).join("\n");
  return setElement(html, "policy-sections", sections);
}

/** ページに言語と右から左への表示方向を設定する。 */
function setDocumentLanguage(html, locale, direction) {
  return html.replace('<html lang="en">', `<html lang="${escapeAttribute(locale)}" dir="${direction}">`);
}

/** ページのtitle要素をローカライズする。 */
function setTitle(html, title) {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
}

/** ページのdescriptionをローカライズする。 */
function setMetaDescription(html, description) {
  return html.replace(/(<meta name="description" content=")[^"]*("\s*\/?>)/, `$1${escapeAttribute(description)}$2`);
}

/** 指定IDの要素内容を置き換える。 */
function setElement(html, id, contents) {
  const expression = new RegExp(`(<([a-z][a-z0-9-]*)\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(<\\/\\2>)`, "i");
  if (!expression.test(html)) throw new Error(`Template element not found: ${id}`);
  return html.replace(expression, (_, opening, _tag, closing) => `${opening}${contents}${closing}`);
}

/** 指定要素の属性値を置き換える。 */
function setAttribute(html, id, name, value) {
  const expression = new RegExp(`(<[a-z][a-z0-9-]*\\b[^>]*\\bid="${id}"[^>]*\\b${name}=")[^"]*(")`, "i");
  if (!expression.test(html)) throw new Error(`Template attribute not found: ${id}.${name}`);
  return html.replace(expression, `$1${escapeAttribute(value)}$2`);
}

/** 言語選択欄をHTMLに含め、JavaScriptなしでも全言語が選べるようにする。 */
function languageOptions(selected) {
  return localeOrder.map((locale) => {
    const optionSelected = locale === selected ? " selected" : "";
    return `<option value="${escapeAttribute(locale)}"${optionSelected}>${escapeHtml(translations[locale].name)}</option>`;
  }).join("");
}

/** noscript要素の案内文を指定言語に置き換える。 */
function replaceNoscript(html, message) {
  return html.replace(/<noscript>[\s\S]*?<\/noscript>/, `<noscript>${message}</noscript>`);
}

/** HTML本文に安全に挿入できる文字列にする。 */
function escapeHtml(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

/** HTML属性に安全に挿入できる文字列にする。 */
function escapeAttribute(value) {
  return escapeHtml(value);
}

/** 生成したHTMLを保存し、親ディレクトリがなければ作成する。 */
async function writePage(path, contents) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, contents);
}


const supportEmail = "nekoribocchi@gmail.com";

for (const [lang, pages] of Object.entries(documents)) {
  const { labels, quota, support, terms } = pages;
  const route = lang === "en" ? "" : localePath(lang);
  const text = translations[lang];
  const actions = {
    subscriptions: ["https://play.google.com/store/account/subscriptions", labels.subscriptions],
    refunds: ["https://support.google.com/googleplay/answer/2479637?hl=" + lang, labels.refunds],
    account: ["./?lang=" + localePath(lang), text.account],
    privacy: ["./privacy.html?lang=" + localePath(lang), text.privacy],
  };
  const actionLink = key => {
    const [url, label] = actions[key];
    return `<a href="${escapeAttribute(url)}">${escapeHtml(label)}</a>`;
  };
  for (const [name, page] of Object.entries({ support, terms })) {
    const languages = localeOrder.map(code => {
      const prefix = lang === "en" ? "./" : "../";
      const target = code === "en" ? "" : localePath(code) + "/";
      const current = code === lang ? ' aria-current="page"' : "";
      return `<a href="${prefix}${target}${name}.html" hreflang="${code}" lang="${code}" dir="${translations[code].dir}"${current}>${escapeHtml(translations[code].name)}</a>`;
    }).join("");
    const help = name === "support";
    const subject = page.title;
    const template = labels.template.join("\r\n\r\n") + "\r\n";
    const mailto = "mailto:" + supportEmail + "?subject=" + encodeURIComponent("Lang Notify — " + subject)
      + (help ? "&body=" + encodeURIComponent(template) : "");
    const content = page.sections.map(([id, title, copy, action], index) => {
      const body = `<p>${escapeHtml(copy)}</p>${id === "translation" ? `<p>${escapeHtml(quota)}</p>` : ""}${action ? actionLink(action) : ""}`;
      return help
        ? `<details id="${id}"><summary>${escapeHtml(title)}</summary><div>${body}</div></details>`
        : `<section id="${id}"><h2><span>${String(index + 1).padStart(2, "0")}</span>${escapeHtml(title)}</h2>${body}</section>`;
    }).join("\n");
    const jump = help
      ? `<a class="jump" href="#contact">${escapeHtml(labels.email)} ↓</a>`
      : `<details class="contents"><summary>${escapeHtml(labels.contents)}</summary><ol>${page.sections.map(([id, title]) =>
          `<li><a href="#${id}">${escapeHtml(title)}</a></li>`).join("")}</ol></details>`;
    const html = `<!doctype html>
<html lang="${lang}" dir="${text.dir}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeAttribute(page.intro)}">
  <title>${escapeHtml(page.title)} | Lang Notify</title>
  <link rel="stylesheet" href="/src/style.css">
</head>
<body>
<div class="page-shell guide" id="top">
  <header class="topbar">
    <a class="brand" href="./support.html">LANG NOTIFY</a>
    <details class="guide-languages">
      <summary aria-label="${escapeAttribute(text.languageLabel)}">${escapeHtml(text.name)}</summary>
      <nav aria-label="${escapeAttribute(text.languageLabel)}">${languages}</nav>
    </details>
  </header>
  <main class="policy">
    <h1>${escapeHtml(page.title)}</h1>
    ${help ? "" : `<p class="updated">${escapeHtml(text.updated)}</p>`}
    <p>${escapeHtml(page.intro)}</p>
    ${jump}
    ${help ? `<h2>${escapeHtml(labels.faq)}</h2>` : ""}
    ${content}
    <section class="policy-box" id="contact">
      <h2>${escapeHtml(text.contact)}</h2>
      <p>${escapeHtml(help ? labels.guidance : labels.questions)}</p>
      <a class="email" dir="ltr" href="${escapeAttribute(mailto)}">${supportEmail} <span aria-hidden="true">↗</span></a>
    </section>
    <a class="jump" href="#top">${escapeHtml(labels.top)} ↑</a>
  </main>
  <footer><nav>
    <a href="./terms.html"${help ? "" : ' aria-current="page"'}>${escapeHtml(pages.terms.title)}</a>
    <a href="./support.html"${help ? ' aria-current="page"' : ""}>${escapeHtml(pages.support.title)}</a>
    ${actionLink("privacy")}
    ${actionLink("account")}
  </nav></footer>
</div>
</body>
</html>`;
    await writePage(resolve(projectRoot, route, name + ".html"), html);
  }
}
