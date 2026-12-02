/**
 * Routes are locale-independent. Every route exists in every locale; whether a
 * given locale × route pair is indexable is decided in src/seo/indexability.mjs.
 *
 * `path` is the locale-neutral path: '/' or '/about'.
 * Text falls back to `en` when a locale has no translation yet.
 */
export const ROUTES = [
  {
    key: 'home',
    path: '/',
    nav: true,
    title: {
      en: 'Example Studio — static sites that stay indexable',
      'zh-tw': 'Example Studio — 可被索引的靜態網站',
      ja: 'Example Studio — インデックスされる静的サイト',
    },
    description: {
      en: 'A zero-dependency static site generator for Cloudflare Pages, with route-level indexability and self-referencing hreflang.',
      'zh-tw': '零依賴靜態網站產生器，部署於 Cloudflare Pages，支援路由層級可索引判定與自我指向 hreflang。',
      ja: 'Cloudflare Pages 向けの依存ゼロ静的サイト生成器。ルート単位のインデックス判定と自己参照 hreflang を備えます。',
    },
    heading: {
      en: 'Static, and honest about what is indexable',
      'zh-tw': '靜態，而且對「哪些頁可被索引」誠實',
      ja: '静的で、インデックス可否に正直',
    },
    body: {
      en: [
        'Most static site starters generate a sitemap and a pile of hreflang tags from the same list of pages. The moment one locale is half-translated, they start advertising pages they also mark noindex — and search engines get two contradictory instructions for the same URL.',
        'This starter makes indexability a function of (locale, route), then derives the sitemap, the robots meta tag and the hreflang set from that single function. Change one line, all three stay consistent.',
        'There are no dependencies. `node build.mjs` writes plain HTML into `dist/`, and Cloudflare Pages serves it.',
      ],
      'zh-tw': [
        '多數靜態網站樣板用同一份頁面清單同時產生 sitemap 與 hreflang。一旦某個語系只翻了一半，就會出現「一邊宣告備鏈、一邊標 noindex」的矛盾，搜尋引擎對同一個網址收到兩種指令。',
        '這個樣板把「可索引」定義成（語系 × 路由）的函式，sitemap、robots meta 與 hreflang 全部由它推導。改一行，三處同步。',
        '零依賴。`node build.mjs` 產出純 HTML 到 `dist/`，交給 Cloudflare Pages。',
      ],
      ja: [
        '多くのスターターは、サイトマップと hreflang を同じページ一覧から生成します。ある言語の翻訳が半分しか終わっていないと、同じ URL に対して「代替リンクを宣言しつつ noindex を付ける」という矛盾が生まれます。',
        'このスターターはインデックス可否を（ロケール × ルート）の関数として定義し、サイトマップ・robots meta・hreflang をすべてそこから導出します。',
        '依存パッケージはありません。`node build.mjs` が `dist/` に素の HTML を書き出します。',
      ],
    },
  },
  {
    key: 'about',
    path: '/about',
    nav: true,
    title: { en: 'About — Example Studio', 'zh-tw': '關於 — Example Studio', ja: '概要 — Example Studio' },
    description: {
      en: 'What this starter is for, and the one rule it enforces: indexability is decided per locale and route.',
      'zh-tw': '這個樣板的用途，以及它唯一強制執行的規則：可索引性按語系與路由判定。',
      ja: 'このスターターの目的と、唯一強制するルール：インデックス可否はロケールとルート単位で決まります。',
    },
    heading: { en: 'About this starter', 'zh-tw': '關於這個樣板', ja: 'このスターターについて' },
    body: {
      en: [
        'This is a teaching-sized codebase: one build script, one renderer, one SEO module, one test file. Read it in an afternoon, then replace the content and the styles.',
        'It deliberately has no bundler, no CMS, no image pipeline and no client-side router. Those are decisions you should make per project, not inherit from a starter.',
      ],
      'zh-tw': [
        '這是一份適合閱讀的程式碼：一個建置腳本、一個渲染器、一個 SEO 模組、一個測試檔。一個下午讀完，然後換掉內容與樣式。',
        '它刻意不含打包器、CMS、圖片處理與前端路由。這些應該按專案決定，而不是從樣板繼承。',
      ],
      ja: [
        '読むための規模に抑えたコードベースです。ビルドスクリプト、レンダラー、SEO モジュール、テストが各 1 つ。',
        'バンドラ、CMS、画像処理、クライアントサイドルーターは意図的に入れていません。プロジェクトごとに決めるべきことです。',
      ],
    },
  },
  {
    key: 'notes',
    path: '/notes',
    nav: true,
    title: { en: 'Notes — Example Studio', 'zh-tw': '筆記 — Example Studio', ja: 'ノート — Example Studio' },
    description: {
      en: 'Short notes on technical SEO for static sites: sitemaps, hreflang and the noindex contradiction.',
      'zh-tw': '靜態網站的技術 SEO 筆記：sitemap、hreflang 與 noindex 矛盾。',
      ja: '静的サイトのテクニカル SEO に関する短いノート。',
    },
    heading: { en: 'Notes', 'zh-tw': '筆記', ja: 'ノート' },
    body: {
      en: [
        'A page that is noindex must not appear in the sitemap, and must not be advertised as an hreflang alternate. Both are machine-readable promises; breaking either one costs crawl budget and trust.',
        'Blocking a noindex page in robots.txt does not help: the crawler never fetches it, so it never sees the noindex, and the URL can still be indexed from external links.',
        'The only durable fix is to derive every one of those outputs from the same indexability function — which is what this repository does.',
      ],
      'zh-tw': [
        '標了 noindex 的頁面不該出現在 sitemap，也不該被當成 hreflang 備鏈宣告。這兩者都是機器可讀的承諾，破壞任一個都會浪費檢索預算與信任。',
        '用 robots.txt 封鎖 noindex 頁面沒有用：檢索器不會抓取，也就看不到 noindex，該網址仍可能因為外部連結被索引。',
        '唯一可持續的做法，是讓這些輸出全部由同一個可索引函式推導——這就是這個倉庫在做的事。',
      ],
      ja: [
        'noindex のページはサイトマップに載せず、hreflang の代替としても宣言しません。どちらも機械可読な約束です。',
        'robots.txt で塞ぐのは逆効果です。クローラが取得しないため noindex を読めず、外部リンクから索引され得ます。',
        '唯一持続する解決策は、すべての出力を同じインデックス判定関数から導出することです。',
      ],
    },
  },
];
