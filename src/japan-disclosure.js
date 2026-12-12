// The template is outside the public directory. No page is generated without approved details.
export function japanDisclosure(details) {
  const fields = ["name", "address", "phone", "price", "requirements"];
  if (!details || fields.some(key => typeof details[key] !== "string" || !details[key].trim())) {
    throw new Error("販売者名・所在地・電話番号・税込料金・動作環境を確認してください。");
  }
  const rows = [
    ["販売事業者", details.name],
    ...(details.representative ? [["代表者または通信販売業務責任者", details.representative]] : []),
    ["所在地", details.address],
    ["電話番号", details.phone],
    ["お問い合わせ", "nekoribocchi@gmail.com"],
    ["サービス名", "Lang Notify Premium（Android 版）"],
    ["販売価格（税込）", details.price],
    ["料金以外の費用", "ダウンロードや利用時の通信料はお客様の負担です。"],
    ["お支払い方法・時期", "Google Play で利用できるお支払い方法で、購入確定時と各更新時に月額または年額の全額が請求されます。"],
    ["提供時期・契約期間", "購入の確認後、選択した1か月または1年の期間、利用できます。次回更新前に解約しない限り同じ期間で自動更新されます。"],
    ["解約・返金", "Google Play の定期購入画面で次回更新前に解約してください。通常は支払済み期間の終了まで利用でき、途中解約による日割り返金はありません。法令や Google Play の払い戻し条件が適用される場合はそれに従います。アカウントの削除やアンインストールだけでは解約されません。"],
    ["動作環境", details.requirements],
  ];
  const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>特定商取引法に基づく表記 | Lang Notify</title>
<link rel="stylesheet" href="/lang-notify-privacy/assets/disclosure.css"></head>
<body><div class="page-shell"><main class="policy">
<div class="eyebrow">LANG NOTIFY</div><h1>特定商取引法に基づく表記</h1>
${rows.map(([label, value]) => `<section><h2>${label}</h2><p>${escape(value)}</p></section>`).join("\n")}
<p><a href="https://play.google.com/store/account/subscriptions">定期購入の管理・解約</a></p>
<p><a href="./terms.html">利用規約</a> · <a href="./support.html">お問い合わせ</a></p>
</main></div></body></html>`;
}
