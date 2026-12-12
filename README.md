
- [日本語](https://nekoribocchi.github.io/lang-notify-privacy/ja/)
- [英語](https://nekoribocchi.github.io/lang-notify-privacy/)
- [スペイン語](https://nekoribocchi.github.io/lang-notify-privacy/es/)
- [ポルトガル語](https://nekoribocchi.github.io/lang-notify-privacy/pt/)
- [インドネシア語](https://nekoribocchi.github.io/lang-notify-privacy/id/)
- [ヒンディー語](https://nekoribocchi.github.io/lang-notify-privacy/hi/)
- [アラビア語](https://nekoribocchi.github.io/lang-notify-privacy/ar/)
- [トルコ語](https://nekoribocchi.github.io/lang-notify-privacy/tr/)
- [ベトナム語](https://nekoribocchi.github.io/lang-notify-privacy/vi/)
- [韓国語](https://nekoribocchi.github.io/lang-notify-privacy/ko/)
- [タイ語](https://nekoribocchi.github.io/lang-notify-privacy/th/)
- [フランス語](https://nekoribocchi.github.io/lang-notify-privacy/fr/)
- [ドイツ語](https://nekoribocchi.github.io/lang-notify-privacy/de/)

## Premium の公開前確認

- 日本語の 利用規約（`ja/terms.html`）とお問い合わせ（`ja/support.html`）、英語の Terms（`terms.html`）と Support（`support.html`） は `src/premium-pages.js` から生成します。全13言語の規約・サポート本文は `src/guides/` にあります。各言語の `quota` は2ページで共有します。
- `npm ci`、`npm test`、`npm run build` を実行し、`dist` の出力を確認します。本番の削除機能には既存の Supabase の公開設定が必要です。ローカルのビルド成功だけでは削除機能の動作確認になりません。
- 日本の販売者表示、実際の課金条件、AI上限、データの保持期間を確認してから、承認済みの文章だけを公開します。Google Play の管理画面で登録した価格・請求周期と整合することを確認してください。
- 公開後、ログインしていないブラウザで各リンクを検証し、その後 Android 版を配布します。

### 日本向け販売者情報の下書き

公開前に [消費者庁の案内](https://www.no-trouble.caa.go.jp/what/mailorder/index.html) と販売契約を確認します。販売者に該当する場合の基本項目を `src/japan-disclosure.js` に用意しました。下記項目は未確定です。

| 公開用の項目 | 確認内容 |
| --- | --- |
| name | 販売者の正式な氏名または法人名 |
| representative | 法人の場合は代表者または通信販売業務責任者の氏名 |
| address | 公開する適法な所在地 |
| phone | 連絡可能な電話番号 |
| price | 日本の Google Play で確認した月額・年額の税込総額 |
| requirements | ストアで確認した対応端末・OS、ネット接続等の条件 |

すべての値を公開できると確認した場合だけ、上記をキーとする JSON オブジェクトを GitHub Actions の `APPROVED_JAPAN_DISCLOSURE` に設定します。**設定すると次のデプロイ時に内容がインターネットに公開されます。** 個人情報を Git やログに残さないでください。値が空の場合は表記ページもリンクも生成しません。必要な表示がない状態で販売を開始しないでください。出力先は `dist/ja/disclosure.html` です。日本語・英語の規約とサポートからリンクします。

### 規約・ヘルプの端末表示を確認する

`npm run preview:guides` で、公開用と同じ原稿からローカル確認用 HTML を作成できます。
`.generated-pages/system/` は OS 設定に合わせて表示し、`light/` と `dark/` はテーマを固定します。
各フォルダの `support.html` と `terms.html` が英語版です。他の12言語は `ja/`、`es/`、`pt/` などの配下にあります。
メールは下書きのみ開きます。アカウント削除とプライバシーポリシーのリンクは公開サイトへ移動します。
